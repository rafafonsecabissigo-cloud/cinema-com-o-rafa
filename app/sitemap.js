import { getLists, getReviews } from "../lib/data";
import { SITE_URL } from "../lib/site";

// Mapa do site para o Google e outros buscadores: /sitemap.xml
export default function sitemap() {
  const pages = ["", "/criticas", "/listas", "/sobre"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.8
  }));

  const reviews = getReviews().map((review) => ({
    url: `${SITE_URL}/criticas/${review.slug}`,
    lastModified: review.watchedDate,
    changeFrequency: "monthly",
    priority: 0.7
  }));

  const lists = getLists().map((list) => ({
    url: `${SITE_URL}/listas/${list.slug}`,
    changeFrequency: "weekly",
    priority: 0.6
  }));

  return [...pages, ...reviews, ...lists];
}
