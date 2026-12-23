"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDate, normalizeImagePath, starsLabel, starsToNumber } from "../lib/format";

const SORTS = [
  { value: "recent", label: "Vistos mais recentemente" },
  { value: "year-desc", label: "Lançamento: mais novos" },
  { value: "year-asc", label: "Lançamento: mais antigos" },
  { value: "title", label: "Título (A–Z)" },
  { value: "rating-desc", label: "Maior nota" }
];

const RATINGS = [
  { value: "all", label: "Todas" },
  { value: "5", label: "★★★★★", aria: "5 estrelas" },
  { value: "4", label: "★★★★ ou mais", aria: "4 estrelas ou mais" },
  { value: "2", label: "Até ★★", aria: "Até 2 estrelas" }
];

// Busca sem acento e sem diferença de maiúsculas: "kieslowski" encontra "Kieślowski".
const fold = (s) =>
  (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .toLowerCase();

const matchesRating = (filter, stars) =>
  filter === "all" ||
  (filter === "5" && stars === 5) ||
  (filter === "4" && stars >= 4) ||
  (filter === "2" && stars <= 2);

export default function ReviewBrowser({ reviews }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [rating, setRating] = useState("all");

  const items = useMemo(() => {
    const q = fold(query.trim());
    const result = reviews.filter(
      (r) =>
        (!q || fold(r.title).includes(q) || fold(r.director).includes(q)) &&
        matchesRating(rating, starsToNumber(r.rating))
    );

    if (sort === "year-desc") result.sort((a, b) => b.year - a.year);
    else if (sort === "year-asc") result.sort((a, b) => a.year - b.year);
    else if (sort === "title") result.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    else if (sort === "rating-desc") result.sort((a, b) => starsToNumber(b.rating) - starsToNumber(a.rating));

    return result;
  }, [reviews, query, sort, rating]);

  const filtering = query.trim() !== "" || rating !== "all";
  const clear = () => {
    setQuery("");
    setRating("all");
  };

  return (
    <>
      <div className="filters" role="search">
        <label className="search">
          <span className="visually-hidden">Buscar por título ou diretor</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            className="field"
            type="search"
            placeholder="Buscar por título ou diretor"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <label>
          <span className="visually-hidden">Ordenar críticas</span>
          <select className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <div className="chips" role="group" aria-label="Filtrar por nota">
          <span className="chips__label" aria-hidden="true">
            Nota
          </span>
          {RATINGS.map((o) => (
            <button
              key={o.value}
              type="button"
              className="chip"
              aria-pressed={rating === o.value}
              aria-label={o.aria}
              onClick={() => setRating(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="results-bar">
        <p aria-live="polite">
          {filtering ? `${items.length} de ${reviews.length} críticas` : `${reviews.length} críticas`}
        </p>
        {filtering ? (
          <button type="button" className="text-button" onClick={clear}>
            Limpar filtros
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <p>Nenhuma crítica encontrada com esses filtros.</p>
          <button type="button" className="btn btn--ghost" onClick={clear}>
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="review-grid">
          {items.map((review) => (
            <Link key={review.slug} href={`/criticas/${review.slug}`} className="review-row">
              <div className="poster">
                <Image
                  src={normalizeImagePath(review.posterImage)}
                  alt=""
                  fill
                  sizes="108px"
                />
              </div>
              <article className="review-row__body">
                <h2 className="review-row__title">{review.title}</h2>
                <p className="review-row__meta">
                  {review.year} · {review.director}
                </p>
                <span className="stars" aria-label={starsLabel(review.rating)}>
                  {review.rating}
                </span>
                <p className="review-row__summary">{review.summary}</p>
                <span className="review-row__meta">Vista em {formatDate(review.watchedDate)}</span>
                <span className="link-arrow" aria-hidden="true">
                  Ler crítica <span>→</span>
                </span>
              </article>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
