import reviews from "../data/reviews.json";
import lists from "../data/lists.json";

// Mais recentes primeiro, pela data em que o filme foi assistido (diário do Letterboxd).
const sortedReviews = [...reviews].sort((a, b) =>
  (b.watchedDate || "").localeCompare(a.watchedDate || "")
);

export function getReviews() {
  return sortedReviews;
}

// Só o que os cartões precisam: sem o texto completo, para não pesar nas páginas
// que rodam no navegador (como o filtro de críticas).
export function getReviewSummaries() {
  return sortedReviews.map(({ textPT, textEN, ...rest }) => rest);
}

export function getReviewBySlug(slug) {
  return reviews.find((review) => review.slug === slug);
}

// Crítica anterior (mais antiga) e próxima (mais recente), na ordem em que foram vistas.
export function getAdjacentReviews(slug) {
  const i = sortedReviews.findIndex((r) => r.slug === slug);
  return {
    newer: i > 0 ? sortedReviews[i - 1] : null,
    older: i >= 0 && i < sortedReviews.length - 1 ? sortedReviews[i + 1] : null
  };
}

// Filmes de uma lista que têm crítica no site: { "título|ano": "/criticas/..." }.
export function getReviewLinks(items) {
  const links = {};
  for (const { title, year } of items) {
    const review = reviews.find((r) => r.title === title && String(r.year) === String(year));
    if (review) links[`${title}|${year}`] = `/criticas/${review.slug}`;
  }
  return links;
}

export const CATEGORY_ORDER = ["Temporada 2027", "Temporada 2026", "Rankings de Diretores", "Impacto Pessoal"];

function categoryRank(category) {
  const i = CATEGORY_ORDER.indexOf(category);
  return i === -1 ? CATEGORY_ORDER.length : i;
}

export function getLists() {
  return [...lists];
}

// Listas sem os filmes, com a contagem; ordenadas pelas categorias do site.
export function getListSummaries() {
  return lists
    .map(({ items, ...rest }) => ({ ...rest, count: (items || []).length }))
    .sort((a, b) => categoryRank(a.category) - categoryRank(b.category));
}

export function getListBySlug(slug) {
  return lists.find((list) => list.slug === slug);
}

export { normalizeImagePath, formatDate, formatMonth, ratingToStars, starsToNumber, starsLabel } from "./format";
