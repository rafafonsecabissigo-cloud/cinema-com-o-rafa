// Funções puras de formatação. Sem importar os JSON, para poderem rodar no navegador
// sem levar junto o texto das críticas.

export function normalizeImagePath(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return path.startsWith("/") ? path : `/${path}`;
}

// Pôster em tamanho cheio do TMDB, para quando ele aparece grande (nas listas basta o w342).
export function largePoster(path) {
  return normalizeImagePath(path).replace(/(image\.tmdb\.org\/t\/p\/)w\d+\//, "$1original/");
}

const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// Divide a crítica em duas partes, para a foto e a frase entrarem no meio.
// O corte fica perto do primeiro terço do texto, sempre entre dois parágrafos corridos:
// assim não separa um diálogo, uma pergunta em destaque ou a letra de uma música.
// Também evita ficar colado no parágrafo de onde a frase em destaque saiu.
export function splitReview(html, quote = "") {
  const parts = html.split("</p>").filter((p) => plain(p)).map((p) => `${p}</p>`);
  const texts = parts.map(plain);
  const isBody = (i) => texts[i].length >= 160 && !texts[i].endsWith(":") && !/<br/.test(parts[i]);
  const hasQuote = (i) => Boolean(quote) && texts[i].includes(quote.slice(1));
  const total = texts.join(" ").length;

  let cut = 0;
  let best = Infinity;
  let read = 0;
  for (let i = 1; i < parts.length; i++) {
    read += texts[i - 1].length;
    const nearQuote = hasQuote(i - 1) || hasQuote(i);
    const distance = Math.abs(read - total / 3) + (nearQuote ? total * 0.3 : 0);
    if (isBody(i - 1) && isBody(i) && distance < best) {
      best = distance;
      cut = i;
    }
  }
  if (!cut) cut = parts.length;

  return {
    first: parts.slice(0, cut).join(""),
    rest: parts.slice(cut).join(""),
    // A letra grande precisa de um parágrafo com pelo menos três linhas ao lado.
    dropCap: texts[0].length >= 160
  };
}

const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
];

// "2026-03-08" -> "8 de março de 2026"
export function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}

// "2026-03-08" -> "Março de 2026"
export function formatMonth(iso) {
  if (!iso) return "";
  const [y, m] = iso.split("-").map(Number);
  const name = MONTHS[m - 1];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} de ${y}`;
}

// 4.5 -> "★★★★½"
export function ratingToStars(value) {
  const n = Number(value);
  if (!n) return "";
  return "★".repeat(Math.floor(n)) + (n % 1 ? "½" : "");
}

// "★★★★½" -> 4.5
export function starsToNumber(rating) {
  const count = ((rating || "").match(/★/g) || []).length;
  return count + ((rating || "").includes("½") ? 0.5 : 0);
}

// Texto acessível para leitores de tela: "4,5 de 5 estrelas".
export function starsLabel(rating) {
  const n = starsToNumber(rating);
  return `${String(n).replace(".", ",")} de 5 estrelas`;
}
