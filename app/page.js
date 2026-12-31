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
        <section className="container home-hero">
          <div>
            <p className="kicker kicker--line">Crítica de cinema · João Pessoa</p>
            <h1 className="home-title">
              Cinema <em>com o Rafa</em>
            </h1>
            <p className="home-lead">
              Críticas e listas de Rafael Bissigo, do cinema mudo de Buster Keaton aos lançamentos
              do ano. Em português e inglês.
            </p>
            <div className="home-actions">
              <Link href="/criticas" className="btn btn--primary">
                Ler as críticas
              </Link>
              <Link href="/listas" className="btn btn--ghost">
                Ver as listas
              </Link>
            </div>
          </div>

          {featured ? (
            <Link href={`/criticas/${featured.slug}`} className="feature">
              <div className="poster">
                <Image
                  src={normalizeImagePath(featured.posterImage)}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 360px"
                />
              </div>
              <span className="feature__shade" aria-hidden="true" />
              <span className="feature__stars stars" aria-label={starsLabel(featured.rating)}>
                {featured.rating}
              </span>
              <div className="feature__body">
                <p className="feature__label">Crítica mais recente</p>
                <p className="feature__title">{featured.title}</p>
                <p className="feature__meta">
                  {featured.year} · {featured.director}
                </p>
              </div>
            </Link>
          ) : null}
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
