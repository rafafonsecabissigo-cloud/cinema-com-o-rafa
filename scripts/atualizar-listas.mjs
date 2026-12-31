// Atualiza data/lists.json a partir das exportações do Letterboxd na pasta letterboxd/.
//
// Roda sozinho antes de cada build (npm run build / deploy na Vercel) e também à mão:
//   npm run listas
//   npm run posteres-pt   (também troca os pôsteres do site pelos brasileiros do TMDB)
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
      byTitleYear.set(k, { title: r.title, posterImage: /^https?:/.test(r.posterImage) ? r.posterImage : "/" + r.posterImage.replace(/^\//, "") });
    }
  }
  return { byLink, byTitleYear };
}

// ── Montagem dos filmes ────────────────────────────────────────────────────
function makeItem({ name, year, link, extraLinks = [] }, ctx) {
  // "Nome (ano)" separa filmes com o mesmo nome, como os dois Whiplash.
  const override = ctx.titulos[`${name} (${year})`] ?? ctx.titulos[name];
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

// Guarda o nome original do Letterboxd, usado só para buscar o pôster (não vai para o JSON).
function withName(item, name) {
  Object.defineProperty(item, "lbName", { value: name, enumerable: false });
  return item;
}

// ── Pôsteres pelo TMDB ─────────────────────────────────────────────────────
// Com TMDB_TOKEN (token de leitura da API v4) ou TMDB_API_KEY (chave v3) definido,
// procura no TMDB o pôster de cada filme que ainda não tem um. Sem a chave, ou se a
// API falhar, o filme continua sem pôster e o build segue normalmente.
const TMDB_TOKEN = process.env.TMDB_TOKEN || "";
const TMDB_API_KEY = process.env.TMDB_API_KEY || "";
const posterCache = new Map();

async function tmdbGet(endpoint, params) {
  const url = new URL(`https://api.themoviedb.org/3/${endpoint}`);
  for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
  if (!TMDB_TOKEN && TMDB_API_KEY) url.searchParams.set("api_key", TMDB_API_KEY);
  const headers = { Accept: "application/json" };
  if (TMDB_TOKEN) headers.Authorization = `Bearer ${TMDB_TOKEN}`;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
  return res.json();
}

// Pôster em português do Brasil, se o TMDB tiver. O de Portugal fica de fora, porque lá o
// título costuma ser outro. Pôster em português sem país marcado serve como segunda opção.
function brazilianPoster(posters) {
  const pt = (posters || []).filter((p) => p.iso_639_1 === "pt");
  const best = pt.find((p) => p.iso_3166_1 === "BR") || pt.find((p) => !p.iso_3166_1);
  return best ? best.file_path : "";
}

const imagesCache = new Map();
async function allPosters(type, id) {
  const k = `${type}/${id}`;
  if (!imagesCache.has(k)) imagesCache.set(k, (await tmdbGet(`${k}/images`, {})).posters || []);
  return imagesCache.get(k);
}

const releaseYear = (r) => Number((r.release_date || r.first_air_date || "").slice(0, 4)) || 0;

// Escolhe o resultado certo. Com ano: primeiro o ano exato (filme, depois série), depois
// 1 ano de diferença (datas de festival e de estreia variam). Sem ano (ainda não lançado):
// só aceita lançamentos deste ano em diante, para não pegar um filme antigo de mesmo nome.
function pick(results, year, tolerance) {
  const withPoster = (results || []).filter((r) => r.poster_path);
  const y = Number(year);
  if (y) return withPoster.find((r) => Math.abs(releaseYear(r) - y) <= tolerance);
  const thisYear = new Date().getFullYear();
  return withPoster.find((r) => !releaseYear(r) || releaseYear(r) >= thisYear);
}

async function findPoster(name, year) {
  const k = key(name, year);
  if (posterCache.has(k)) return posterCache.get(k);
  const movies = (await tmdbGet("search/movie", { query: name, include_adult: "false" })).results;
  const shows = (await tmdbGet("search/tv", { query: name, include_adult: "false" })).results;
  const hit =
    pick(movies, year, 0) || pick(shows, year, 0) || pick(movies, year, 1) || pick(shows, year, 1);
  let file = hit?.poster_path || "";
  if (hit) {
    try {
      file = brazilianPoster(await allPosters(movies.includes(hit) ? "movie" : "tv", hit.id)) || file;
    } catch {
      // Sem a lista de pôsteres, fica o principal.
    }
  }
  const poster = file ? `https://image.tmdb.org/t/p/w342${file}` : "";
  posterCache.set(k, poster);
  return poster;
}

async function fillPosters(items, label) {
  if (!TMDB_TOKEN && !TMDB_API_KEY) return;
  const missing = items.filter((i) => !i.posterImage && i.lbName);
  let found = 0;
  let failed = 0;
  const queue = [...missing];
  async function worker() {
    while (queue.length) {
      const item = queue.shift();
      try {
        const poster = await findPoster(item.lbName, item.year);
        if (poster) { item.posterImage = poster; found++; }
      } catch {
        failed++;
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  if (missing.length) {
    console.log(`[listas] ${label}: ${found} pôster(es) encontrados no TMDB` +
      (failed ? `, ${failed} busca(s) com erro` : "") + ".");
  }
}

// ── Troca pelos pôsteres brasileiros (npm run posteres-pt) ─────────────────
// Procura o filme de cada pôster do site e, se o TMDB tiver um pôster brasileiro, usa ele.
// O filme é confirmado pelo pôster atual: ele precisa estar entre os pôsteres do resultado.
// Quando isso não dá (pôster de outro site), só vale um resultado com o mesmo ano e o mesmo
// título. Pôster escolhido à mão em titulos.json não muda.
const tmdbFile = (url) => (String(url).match(/image\.tmdb\.org\/t\/p\/[^/]+(\/[^/?]+)$/) || [])[1] || "";
const sameTitle = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

async function findBrazilianPoster({ names, year, current, tmdb }) {
  if (tmdb) return { file: brazilianPoster(await allPosters("movie", tmdb)), found: true };
  const y = Number(year);
  const file = tmdbFile(current);
  const seen = new Set();
  let exact = null;
  for (const name of names) {
    for (const type of ["movie", "tv"]) {
      const params = { query: name, include_adult: "false", language: "pt-BR" };
      const results = (await tmdbGet(`search/${type}`, params)).results || [];
      const near = results.filter((r) => !y || !releaseYear(r) || Math.abs(releaseYear(r) - y) <= 1);
      for (const r of near.slice(0, 6)) {
        const id = `${type}/${r.id}`;
        if (seen.has(id)) continue;
        seen.add(id);
        if (file) {
          const posters = await allPosters(type, r.id);
          if (posters.some((p) => p.file_path === file)) return { file: brazilianPoster(posters), found: true };
        }
        const titles = [r.title, r.name, r.original_title, r.original_name];
        const match = names.some((n) => titles.some((t) => sameTitle(t, n)));
        if (!exact && match && y && releaseYear(r) === y) exact = { type, id: r.id };
      }
    }
  }
  if (!exact) return { file: "", found: false };
  return { file: brazilianPoster(await allPosters(exact.type, exact.id)), found: true };
}

async function useBrazilianPosters(lists, reviews, titulos) {
  if (!TMDB_TOKEN && !TMDB_API_KEY) {
    console.warn("[pôsteres] sem TMDB_TOKEN ou TMDB_API_KEY; nada mudou.");
    return { changed: false, reviewPosters: new Map() };
  }
  const originals = new Map();
  for (const [name, v] of Object.entries(titulos)) {
    originals.set(typeof v === "string" ? v : v.titulo || name, { name, custom: typeof v === "object" ? v : {} });
  }
  // Um pedido por filme, mesmo que ele apareça em várias listas.
  const films = new Map();
  const add = (title, year, lbName, target) => {
    const k = key(title, year);
    if (!films.has(k)) films.set(k, { title, year, names: new Set(), targets: [] });
    const film = films.get(k);
    for (const n of [lbName, originals.get(title)?.name, title]) if (n) film.names.add(n);
    film.targets.push(target);
  };
  const reviewPosters = new Map();
  for (const list of lists) {
    for (const item of list.items || []) {
      if (!item.posterImage) continue; // Lista que usa fotos no lugar de pôsteres.
      add(item.title, item.year, item.lbName, { get: () => item.posterImage, set: (u) => { item.posterImage = u; } });
    }
  }
  for (const r of reviews) {
    add(r.title, r.year, "", { get: () => r.posterImage, set: (u) => reviewPosters.set(r.slug, u.replace("/w342/", "/w780/")) });
  }

  const report = { trocados: [], jaEram: [], semVersao: [], naoAchados: [], fixos: [], erros: [] };
  const queue = [...films.values()];
  async function worker() {
    while (queue.length) {
      const film = queue.shift();
      const label = `${film.title} (${film.year || "sem ano"})`;
      const custom = originals.get(film.title)?.custom || {};
      if (custom.poster) { report.fixos.push(label); continue; }
      const current = film.targets.map((t) => t.get()).find(tmdbFile) || film.targets[0].get();
      try {
        const { file, found } = await findBrazilianPoster({
          names: [...film.names], year: film.year, current, tmdb: custom.tmdb
        });
        if (!found) report.naoAchados.push(label);
        else if (!file) report.semVersao.push(label);
        else {
          const url = `https://image.tmdb.org/t/p/w342${file}`;
          const old = film.targets.filter((t) => tmdbFile(t.get()) !== file);
          old.forEach((t) => t.set(url));
          (old.length ? report.trocados : report.jaEram).push(label);
        }
      } catch (err) {
        report.erros.push(`${label}: ${err.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  const names = {
    trocados: "trocados pelo brasileiro", jaEram: "já eram brasileiros", semVersao: "sem versão brasileira no TMDB",
    naoAchados: "não encontrados com certeza", fixos: "escolhidos à mão, mantidos", erros: "com erro"
  };
  for (const [k, items] of Object.entries(report)) {
    console.log(`[pôsteres] ${names[k]}: ${items.length}${items.length ? `\n  ${items.sort().join("\n  ")}` : ""}`);
  }
  return { changed: report.trocados.length > 0, reviewPosters };
}

// Troca só o campo posterImage de cada crítica, sem mexer no resto do arquivo.
function writeReviewPosters(posters) {
  if (!posters.size) return;
  let raw = fs.readFileSync(REVIEWS_JSON, "utf8");
  for (const [slug, url] of posters) {
    const start = raw.search(new RegExp(`"slug":\\s*${JSON.stringify(slug)}`));
    const field = /("posterImage":\s*)"[^"]*"/;
    if (start === -1) continue;
    raw = raw.slice(0, start) + raw.slice(start).replace(field, (_, f) => f + JSON.stringify(url));
  }
  fs.writeFileSync(REVIEWS_JSON, raw, "utf8");
}

// ── Capa das listas ────────────────────────────────────────────────────────
// A capa de cada lista é uma cena (backdrop do TMDB) do 1º filme da lista. Na lista do
// diário, que segue a ordem em que os filmes foram vistos, usa o filme visto mais
// recentemente. Se o filme não tiver cena no TMDB, tenta os próximos da lista.
// A capa só é buscada de novo quando o filme da capa muda (heroFilm guarda qual é).
const backdropCache = new Map();

async function findBackdrop(name, year) {
  const k = key(name, year);
  if (backdropCache.has(k)) return backdropCache.get(k);
  const y = Number(year);
  const near = (r, tol) => (y ? Math.abs(releaseYear(r) - y) <= tol : true);
  let hit;
  for (const type of ["movie", "tv"]) {
    const res = (await tmdbGet(`search/${type}`, { query: name, include_adult: "false" })).results || [];
    const ok = res.filter((r) => r.backdrop_path);
    hit = ok.find((r) => near(r, 0)) || ok.find((r) => near(r, 1));
    if (hit) break;
  }
  const url = hit ? `https://image.tmdb.org/t/p/w1280${hit.backdrop_path}` : "";
  backdropCache.set(k, url);
  return url;
}

// Busca a imagem de um filme pelo id do TMDB: a cena, ou o pôster se ainda não houver cena.
async function imageById(id) {
  const d = await tmdbGet(`movie/${id}`, {});
  if (d.backdrop_path) return { url: `https://image.tmdb.org/t/p/w1280${d.backdrop_path}`, poster: false };
  if (d.poster_path) return { url: `https://image.tmdb.org/t/p/w780${d.poster_path}`, poster: true };
  return { url: "", poster: false };
}

async function fillHeroes(lists, titulos) {
  if (!TMDB_TOKEN && !TMDB_API_KEY) return false;
  let changed = false;
  for (const list of lists) {
    const items = [...(list.items || [])];
    if (list.groupByMonth) items.reverse();
    const first = items[0];
    if (!first) continue;
    const isTmdb = (list.heroImage || "").includes("image.tmdb.org");
    // Capa com o pôster (filme ainda sem cena no TMDB): confere de novo a cada build.
    if ((isTmdb || list.heroLabel) && list.heroCaption && !list.heroIsPoster && list.heroFilm === (first.link || first.title)) continue;
    for (const item of items.slice(0, 5)) {
      try {
        const custom = titulos[item.lbName];
        const id = custom && typeof custom === "object" ? custom.tmdb : null;
        let url = "";
        let poster = false;
        let label = "Cena";
        if (custom && typeof custom === "object" && custom.capa) {
          // Capa escolhida à mão em titulos.json (ex.: foto de bastidores).
          url = custom.capa;
          label = custom.capaLegenda || "Foto";
        } else if (id) {
          ({ url, poster } = await imageById(id));
          if (poster) label = "Pôster";
        }
        else {
          url =
            (item.lbName && (await findBackdrop(item.lbName, item.year))) ||
            (await findBackdrop(item.title, item.year));
        }
        if (url) {
          if (list.heroImage !== url) changed = true;
          list.heroImage = url;
          list.heroFilm = first.link || first.title;
          list.heroCaption = item.year ? `${item.title} (${item.year})` : item.title;
          if (custom?.capa && custom.capaCredito) list.heroCaption += ` · Foto: ${custom.capaCredito}`;
          list.heroLabel = label;
          if (poster) list.heroIsPoster = true;
          else delete list.heroIsPoster;
          console.log(`[listas] ${list.slug}: capa (${label}) de "${item.title}".`);
          break;
        }
        // Filme com id do TMDB mas sem imagem nenhuma: não troca por outro filme.
        if (id) break;
      } catch (err) {
        console.warn(`[listas] ${list.slug}: capa não atualizada (${err.message}).`);
        break;
      }
    }
  }
  return changed;
}

function fromList(entries, ctx, { notas }) {
  return entries.map((x, i) => {
    const item = { rank: i + 1, ...makeItem({ name: x.Name, year: x.Year, link: x.URL }, ctx) };
    if (notas) {
      const rating = ctx.ratings.get(x.URL);
      if (rating) item.rating = rating;
    }
    return withName(item, x.Name);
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
      return withName(item, d.Name);
    });
}

// ── Principal ──────────────────────────────────────────────────────────────
async function main() {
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
          heroImage: "",
          items: []
        };
        lists.push(list);
        console.log(`[listas] ${cfg.slug}: lista nova criada.`);
      }

      // Mesmo filme mais de uma vez (revisão): fica com a entrada que já tem pôster.
      ctx.own = new Map();
      for (const i of list.items || []) {
        if (i.link && !ctx.own.get(i.link)?.posterImage) ctx.own.set(i.link, i);
      }
      const items = cfg.diario
        ? fromDiary(cfg.diario, entries, ctx)
        : fromList(entries, ctx, { notas: Boolean(cfg.notas) });

      if (!items.length) {
        console.warn(`[listas] ${cfg.slug}: nenhum filme encontrado, lista mantida.`);
        continue;
      }

      await fillPosters(items, cfg.slug);
      list.items = items;
      if (cfg.diario) list.groupByMonth = true;
      changed = true;
      const semPoster = items.filter((i) => !i.posterImage).length;
      console.log(`[listas] ${cfg.slug}: ${items.length} filmes (${semPoster} sem pôster).`);
    } catch (err) {
      console.warn(`[listas] ${cfg.slug}: erro (${err.message}), lista mantida.`);
    }
  }

  if (process.argv.includes("--posteres-pt")) {
    const pt = await useBrazilianPosters(lists, reviews, ctx.titulos);
    if (pt.changed) changed = true;
    writeReviewPosters(pt.reviewPosters);
  }

  if (await fillHeroes(lists, ctx.titulos)) changed = true;

  if (changed) {
    fs.writeFileSync(LISTS_JSON, JSON.stringify(lists, null, 2) + "\n", "utf8");
  }
}

main().catch((err) => {
  // Nunca derruba o build: no pior caso as listas ficam como estavam.
  console.warn(`[listas] erro inesperado (${err.message}); listas mantidas.`);
});
