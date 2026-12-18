import reviews from "../data/reviews.json";
import lists from "../data/lists.json";

// Mais recentes primeiro, pela data em que o filme foi assistido (diário do Letterboxd).
export function getReviews() {
  return [...reviews].sort((a, b) => (b.watchedDate || "").localeCompare(a.watchedDate || ""));
}

export function getReviewBySlug(slug) {
  return reviews.find((review) => review.slug === slug);
}

export function getLists() {
  return [...lists];
}

export function getListBySlug(slug) {
  return lists.find((list) => list.slug === slug);
}

export function normalizeImagePath(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return path.startsWith("/") ? path : `/${path}`;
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
