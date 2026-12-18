// Atualiza data/lists.json a partir das exportações do Letterboxd na pasta letterboxd/.
//
// Roda sozinho antes de cada build (npm run build / deploy na Vercel) e também à mão:
//   npm run listas
//
// O que ele preserva: título, categoria, citação, descrição e capa de cada lista, e o
// título em português e o pôster de cada filme que já estava no site.
// O que ele atualiza: quais filmes estão em cada lista, a ordem, as notas e as datas.
// Se algum arquivo faltar ou der erro, a lista correspondente fica como estava.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LB = path.join(ROOT, "letterboxd");
const LISTS_JSON = path.join(ROOT, "data", "lists.json");
const REVIEWS_JSON = path.join(ROOT, "data", "reviews.json");

// ── CSV ────────────────────────────────────────────────────────────────────
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function toObjects(rows) {
  const [header, ...rest] = rows;
  return rest
    .filter((r) => r.some((v) => v !== ""))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

function readText(file) {
  return fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
}

function readJSON(file) {
  return JSON.parse(readText(file));
}

// Arquivo simples (diary.csv, ratings.csv)
function readTable(file) {
  return toObjects(parseCSV(readText(file)));
}

// Exportação de lista: um bloco com os dados da lista e outro com os filmes
function readLetterboxdList(file) {
  const rows = parseCSV(readText(file));
  const metaHeader = rows.findIndex((r) => r[0] === "Date" && r[1] === "Name");
  const itemsHeader = rows.findIndex((r) => r[0] === "Position" && r[1] === "Name");
  if (itemsHeader === -1) throw new Error("não parece uma exportação de lista do Letterboxd");
  const meta = metaHeader === -1 ? {} : toObjects(rows.slice(metaHeader, metaHeader + 2))[0] || {};
  const items = toObjects(rows.slice(itemsHeader)).filter((x) => x.Name);
  return { meta, items };
}

// ── Índices do que já está no site ─────────────────────────────────────────
const key = (title, year) => `${String(title).trim().toLowerCase()}|${year ?? ""}`;

function buildIndex(lists, reviews) {
  const byLink = new Map();
  const byTitleYear = new Map();
  for (const list of lists) {
    for (const item of list.items || []) {
      if (item.link && !byLink.has(item.link)) byLink.set(item.link, item);
      const k = key(item.title, item.year);
      if (item.posterImage && !byTitleYear.has(k)) byTitleYear.set(k, item);
    }
  }
  for (const r of reviews) {
    const k = key(r.title, r.year);
    if (r.posterImage && !byTitleYear.has(k)) {
      byTitleYear.set(k, { title: r.title, posterImage: "/" + r.posterImage.replace(/^\//, "") });
    }
  }
  return { byLink, byTitleYear };
}

// ── Montagem dos filmes ────────────────────────────────────────────────────
function makeItem({ name, year, link, extraLinks = [] }, ctx) {
  const override = ctx.titulos[name];
  const custom = typeof override === "string" ? { titulo: override } : override || {};
  // Primeiro o que já está nesta mesma lista, depois o resto do site.
  const links = [link, ...extraLinks].filter(Boolean);
  const known =
    links.map((l) => ctx.own.get(l)).find(Boolean) ||
    links.map((l) => ctx.index.byLink.get(l)).find(Boolean) ||
    {};
  const title = custom.titulo || known.title || name;
  const poster =
    custom.poster ||
    known.posterImage ||
    ctx.index.byTitleYear.get(key(title, year))?.posterImage ||
    ctx.index.byTitleYear.get(key(name, year))?.posterImage ||
    "";
  return { title, year: year || "", posterImage: poster, link: link || known.link || "" };
}

function fromList(entries, ctx, { notas }) {
  return entries.map((x, i) => {
    const item = { rank: i + 1, ...makeItem({ name: x.Name, year: x.Year, link: x.URL }, ctx) };
    if (notas) {
      const rating = ctx.ratings.get(x.URL);
      if (rating) item.rating = rating;
    }
    return item;
  });
}

function fromDiary(year, listEntries, ctx) {
  const filmLink = new Map(listEntries.map((x) => [key(x.Name, x.Year), x.URL]));
  return ctx.diary
    .filter((d) => (d["Watched Date"] || "").startsWith(String(year)))
    .sort((a, b) => a["Watched Date"].localeCompare(b["Watched Date"]))
    .map((d, i) => {
      const link = filmLink.get(key(d.Name, d.Year)) || d["Letterboxd URI"];
      const item = {
        rank: i + 1,
        ...makeItem({ name: d.Name, year: d.Year, link, extraLinks: [d["Letterboxd URI"]] }, ctx),
        watchedDate: d["Watched Date"]
      };
      if (d.Rating) item.rating = Number(d.Rating);
      if (d.Rewatch === "Yes") item.rewatch = true;
      return item;
    });
}

// ── Principal ──────────────────────────────────────────────────────────────
function main() {
  const configFile = path.join(LB, "config.json");
  if (!fs.existsSync(configFile)) {
    console.log("[listas] letterboxd/config.json não encontrado; nada a fazer.");
    return;
  }
  const config = readJSON(configFile);
  const lists = readJSON(LISTS_JSON);
  const reviews = fs.existsSync(REVIEWS_JSON) ? readJSON(REVIEWS_JSON) : [];
  const titulosFile = path.join(LB, "titulos.json");
  const titulos = fs.existsSync(titulosFile) ? readJSON(titulosFile) : {};
  delete titulos._comentario;

  const diaryFile = path.join(LB, "diary.csv");
  const ratingsFile = path.join(LB, "ratings.csv");
  const ctx = {
    titulos,
    own: new Map(),
    index: buildIndex(lists, reviews),
    diary: fs.existsSync(diaryFile) ? readTable(diaryFile) : [],
    ratings: new Map(
      (fs.existsSync(ratingsFile) ? readTable(ratingsFile) : [])
        .filter((r) => r.Rating)
        .map((r) => [r["Letterboxd URI"], Number(r.Rating)])
    )
  };

  let changed = false;
  for (const cfg of config.listas || []) {
    const file = path.join(LB, cfg.arquivo);
    try {
      if (!fs.existsSync(file)) {
        console.warn(`[listas] ${cfg.slug}: arquivo ${cfg.arquivo} não encontrado, lista mantida.`);
        continue;
      }
      const { meta, items: entries } = readLetterboxdList(file);

      let list = lists.find((l) => l.slug === cfg.slug);
      if (!list) {
        // Lista nova: cria com os dados do Letterboxd; dá para editar depois em data/lists.json.
        list = {
          slug: cfg.slug,
          title: meta.Name || cfg.slug,
          cardTitle: meta.Name || cfg.slug,
          category: cfg.categoria || "Outras Listas",
          quote: meta.Description ? `"${meta.Description.replace(/\s*\n\s*/g, " / ")}"` : "",
          description: meta.Description || "",
          heroImage: lists[0]?.heroImage || "",
          items: []
        };
        lists.push(list);
        console.log(`[listas] ${cfg.slug}: lista nova criada.`);
      }

      ctx.own = new Map((list.items || []).filter((i) => i.link).map((i) => [i.link, i]));
      const items = cfg.diario
        ? fromDiary(cfg.diario, entries, ctx)
        : fromList(entries, ctx, { notas: Boolean(cfg.notas) });

      if (!items.length) {
        console.warn(`[listas] ${cfg.slug}: nenhum filme encontrado, lista mantida.`);
        continue;
      }

      list.items = items;
      if (cfg.diario) list.groupByMonth = true;
      changed = true;
      const semPoster = items.filter((i) => !i.posterImage).length;
      console.log(`[listas] ${cfg.slug}: ${items.length} filmes (${semPoster} sem pôster).`);
    } catch (err) {
      console.warn(`[listas] ${cfg.slug}: erro (${err.message}), lista mantida.`);
    }
  }

  if (changed) {
    fs.writeFileSync(LISTS_JSON, JSON.stringify(lists, null, 2) + "\n", "utf8");
  }
}

main();
