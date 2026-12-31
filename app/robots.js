import { SITE_URL } from "../lib/site";

// /robots.txt: libera o site todo para buscadores e aponta o mapa do site.
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL
  };
}
