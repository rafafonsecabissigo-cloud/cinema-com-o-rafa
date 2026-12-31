import { getLists, getReviews } from "../lib/data";

const SITE_URL = "https://cinemacomorafa.com.br";

export default function sitemap() {
  const pages = ["", "/criticas", "/listas", "/sobre"].map((path) => ({ url: `${SITE_URL}${path}` }));
  const reviews = getReviews().map((r) => ({ url: `${SITE_URL}/criticas/${r.slug}`, lastModified: r.watchedDate }));
  const lists = getLists().map((l) => ({ url: `${SITE_URL}/listas/${l.slug}` }));
  return [...pages, ...reviews, ...lists];
}
