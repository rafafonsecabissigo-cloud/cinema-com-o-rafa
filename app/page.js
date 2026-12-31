import Image from "next/image";
import Link from "next/link";
import Footer from "../components/Footer";
import ListCard from "../components/ListCard";
import Navbar from "../components/Navbar";
import { getListSummaries, getReviews, normalizeImagePath, starsLabel } from "../lib/data";

export const metadata = {
  title: { absolute: "Cinema com o Rafa | Críticas de cinema" },
  alternates: { canonical: "/" }
};

// Listas mostradas na página inicial; se alguma deixar de existir, entram as primeiras.
const HOME_LISTS = ["2026-ranked", "films-that-changed-the-perception-of-life", "kleber-mendonca-filho-rankeado"];

export default function HomePage() {
  const reviews = getReviews();
  const featured = reviews[0];
  const recent = reviews.slice(1, 5);

  const allLists = getListSummaries();
  const picked = HOME_LISTS.map((slug) => allLists.find((l) => l.slug === slug)).filter(Boolean);
  const lists = picked.length === 3 ? picked : allLists.slice(0, 3);

  return (
    <>
      <Navbar />

      <main id="conteudo">
        <h1 className="visually-hidden">Cinema com o Rafa: críticas e listas de filmes</h1>
        <section className="hero-scene">
          <div className="hero-scene__media">
            <Image src={normalizeImagePath(featured.sceneImage || featured.heroImage || featured.posterImage)} alt="" fill priority sizes="100vw" />
          </div>
          <div className="container hero-scene__content">
            <p className="kicker kicker--line">Crítica mais recente</p>
            <h2 className="hero-scene__title">{featured.title}</h2>
            <p className="hero-scene__meta">
              <span className="stars" aria-label={starsLabel(featured.rating)}>{featured.rating}</span>
              <span>
                {featured.year} · {featured.director}
              </span>
            </p>
            <p className="home-lead">{featured.summary}</p>
            <div className="home-actions">
              <Link href={`/criticas/${featured.slug}`} className="btn btn--primary">
                Ler a crítica
              </Link>
              <Link href="/listas" className="btn btn--ghost">
                Ver as listas
              </Link>
            </div>
          </div>
        </section>

        {recent.length > 0 ? (
          <section className="container section" aria-labelledby="titulo-criticas">
            <header className="section__header">
              <div>
                <p className="kicker">Diário</p>
                <h2 id="titulo-criticas" className="section__title">
                  Últimas críticas
                </h2>
              </div>
              <Link href="/criticas" className="link-arrow">
                Todas as críticas <span aria-hidden="true">→</span>
              </Link>
            </header>

            <div className="tiles">
              {recent.map((review) => (
                <Link key={review.slug} href={`/criticas/${review.slug}`} className="tile">
                  <div className="poster">
                    <Image
                      src={normalizeImagePath(review.posterImage)}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 60vw, (max-width: 1100px) 25vw, 280px"
                    />
                  </div>
                  <h3 className="tile__title">{review.title}</h3>
                  <div className="tile__meta">
                    <span>
                      {review.year} · {review.director}
                    </span>
                    <span className="stars" aria-label={starsLabel(review.rating)}>
                      {review.rating}
                    </span>
                  </div>
                  <p className="tile__summary">{review.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {lists.length > 0 ? (
          <section className="container section" aria-labelledby="titulo-listas">
            <header className="section__header">
              <div>
                <p className="kicker">Curadoria</p>
                <h2 id="titulo-listas" className="section__title">
                  Listas
                </h2>
              </div>
              <Link href="/listas" className="link-arrow">
                Todas as listas <span aria-hidden="true">→</span>
              </Link>
            </header>

            <div className="list-grid">
              {lists.map((list) => (
                <ListCard key={list.slug} list={list} />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
