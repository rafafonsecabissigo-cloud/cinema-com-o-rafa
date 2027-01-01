// Traz do Letterboxd os filmes que você registrou no diário, sem precisar exportar nada.
//
// Lê o feed público do perfil (https://letterboxd.com/<usuario>/rss/), que mostra as
// atividades mais recentes, e acrescenta em letterboxd/diary.csv os filmes que ainda não
// estão lá. Para cada filme novo, grava em letterboxd/titulos.json o título em português
// e o pôster (pelo TMDB, se houver chave; senão, o pôster do próprio Letterboxd).
//
// Roda sozinho pela tarefa .github/workflows/letterboxd.yml e também à mão:
//   npm run letterboxd
// Depois é só rodar o importador das listas (npm run listas), que a tarefa já roda junto.
// Se o feed falhar, nada muda e o site continua como estava.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LB = path.join(ROOT, "letterboxd");
const DIARY = path.join(LB, "diary.csv");
const TITULOS = path.join(LB, "titulos.json");
const CONFIG = path.join(LB, "config.json");

const TMDB_TOKEN = process.env.TMDB_TOKEN || "";
const TMDB_API_KEY = process.env.TMDB_API_KEY || "";

// ── Feed ───────────────────────────────────────────────────────────────────
const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#0*39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
    .trim();

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : "";
}

function parseFeed(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, it]) => ({
      guid: tag(it, "guid"),
      link: tag(it, "link"),
      watchedDate: tag(it, "letterboxd:watchedDate"),
      rewatch: tag(it, "letterboxd:rewatch") === "Yes",
      title: tag(it, "letterboxd:filmTitle"),
      year: tag(it, "letterboxd:filmYear"),
      rating: tag(it, "letterboxd:memberRating"),
      tmdb: tag(it, "tmdb:movieId"),
      poster: (it.match(/<img src="([^"]+)"/) || [])[1] || ""
    }))
    // Só registros do diário (assistido ou crítica) com data; listas ficam de fora.
    .filter((x) => /^letterboxd-(watch|review)-/.test(x.guid) && x.watchedDate && x.title);
}

// Link do filme (igual para todo mundo), a partir do link do registro no seu perfil.
const filmLink = (link) => {
  const m = link.match(/letterboxd\.com\/[^/]+\/film\/([^/]+)/);
  return m ? `https://letterboxd.com/film/${m[1]}/` : link;
};

// ── CSV ────────────────────────────────────────────────────────────────────
const csvField = (v) => (/[",\r\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

function parseRow(line) {
  const out = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { out.push(field); field = ""; }
    else field += c;
  }
  out.push(field);
  return out;
}

// ── TMDB ───────────────────────────────────────────────────────────────────
async function tmdbMovie(id, language) {
  const url = new URL(`https://api.themoviedb.org/3/movie/${id}`);
  if (language) url.searchParams.set("language", language);
  if (!TMDB_TOKEN && TMDB_API_KEY) url.searchParams.set("api_key", TMDB_API_KEY);
  const headers = { Accept: "application/json" };
  if (TMDB_TOKEN) headers.Authorization = `Bearer ${TMDB_TOKEN}`;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
  return res.json();
}

async function titleAndPoster(entry) {
  const info = {};
  if (entry.tmdb && (TMDB_TOKEN || TMDB_API_KEY)) {
    try {
      const pt = await tmdbMovie(entry.tmdb, "pt-BR");
      const orig = await tmdbMovie(entry.tmdb);
      if (pt.title && pt.title !== entry.title) info.titulo = pt.title;
      const posterPath = orig.poster_path || pt.poster_path;
      if (posterPath) info.poster = `https://image.tmdb.org/t/p/w342${posterPath}`;
      info.tmdb = Number(entry.tmdb);
    } catch (err) {
      console.warn(`[letterboxd] ${entry.title}: TMDB falhou (${err.message}).`);
    }
  }
  if (!info.poster && entry.poster) info.poster = entry.poster;
  return info;
}

// ── Principal ──────────────────────────────────────────────────────────────
async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG, "utf8"));
  const user = config.usuario;
  if (!user) {
    console.log('[letterboxd] falta "usuario" em letterboxd/config.json; nada a fazer.');
    return;
  }

  const res = await fetch(`https://letterboxd.com/${user}/rss/`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; cinema-com-o-rafa)" },
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error(`feed HTTP ${res.status}`);
  const entries = parseFeed(await res.text());

  const raw = fs.readFileSync(DIARY, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const header = parseRow(lines[0]);
  const col = (name) => header.indexOf(name);
  const seen = new Set(
    lines.slice(1).map((l) => {
      const r = parseRow(l);
      return `${r[col("Watched Date")]}|${r[col("Name")]}|${r[col("Year")]}`.toLowerCase();
    })
  );

  const fresh = entries
    .filter((e) => !seen.has(`${e.watchedDate}|${e.title}|${e.year}`.toLowerCase()))
    .sort((a, b) => a.watchedDate.localeCompare(b.watchedDate));

  if (!fresh.length) {
    console.log("[letterboxd] nenhum filme novo no diário.");
    return;
  }

  const titulosRaw = fs.readFileSync(TITULOS, "utf8");
  const titulos = JSON.parse(titulosRaw);
  let titulosChanged = false;

  const newLines = [];
  for (const e of fresh) {
    const values = {
      Date: e.watchedDate,
      Name: e.title,
      Year: e.year,
      "Letterboxd URI": filmLink(e.link),
      Rating: e.rating ? String(Number(e.rating)) : "",
      Rewatch: e.rewatch ? "Yes" : "",
      "Watched Date": e.watchedDate
    };
    newLines.push(header.map((h) => csvField(values[h] ?? "")).join(","));
    seen.add(`${e.watchedDate}|${e.title}|${e.year}`.toLowerCase());

    if (!(e.title in titulos)) {
      const info = await titleAndPoster(e);
      if (Object.keys(info).length) {
        titulos[e.title] = info;
        titulosChanged = true;
      }
    }
    console.log(`[letterboxd] novo: ${e.title} (${e.year}), visto em ${e.watchedDate}.`);
  }

  const sep = raw.endsWith("\n") ? "" : eol;
  fs.writeFileSync(DIARY, raw + sep + newLines.join(eol) + eol, "utf8");
  if (titulosChanged) {
    fs.writeFileSync(TITULOS, JSON.stringify(titulos, null, 2) + "\n", "utf8");
  }
  console.log(`[letterboxd] ${fresh.length} filme(s) acrescentado(s) ao diário.`);
}

main().catch((err) => {
  // Falha no feed não quebra nada: o diário fica como estava.
  console.warn(`[letterboxd] feed não lido (${err.message}); diário mantido.`);
});
