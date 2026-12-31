import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../../components/Footer";
import Navbar from "../../../components/Navbar";
import ReviewText from "../../../components/ReviewText";
import {
  formatDate,
  getAdjacentReviews,
  getReviewBySlug,
  getReviews,
  normalizeImagePath,
  starsLabel
} from "../../../lib/data";

export function generateStaticParams() {
  return getReviews().map((review) => ({ slug: review.slug }));
}

export function generateMetadata({ params }) {
  const review = getReviewBySlug(params.slug);
  if (!review) return { title: "Crítica não encontrada" };

  const image = normalizeImagePath(review.heroImage || review.posterImage);
  return {
    title: `${review.title} (${review.year})`,
    description: review.summary,
    alternates: { canonical: `/criticas/${review.slug}` },
    openGraph: {
      type: "article",
      title: `${review.title} (${review.year}) | Cinema com o Rafa`,
      description: review.summary,
      images: image ? [{ url: image }] : undefined
    }
  };
}

export default function ReviewPage({ params }) {
  const review = getReviewBySlug(params.slug);
  if (!review) notFound();

  const { newer, older } = getAdjacentReviews(review.slug);
  const heroImage = normalizeImagePath(review.heroImage || review.posterImage);

  return (
    <>
      <Navbar />

      <main id="conteudo">
        <header className="cine-hero">
          <div className="cine-hero__media">
            <Image src={heroImage} alt="" fill priority sizes="100vw" />
          </div>
          <div className="container cine-hero__content">
            <p className="kicker kicker--line">
              {review.year} · {review.director}
            </p>
            <h1 className="cine-hero__title">{review.title}</h1>
            <p className="cine-hero__stars stars" aria-label={starsLabel(review.rating)}>
              {review.rating}
            </p>
            <p className="cine-hero__sub">Visto em {formatDate(review.watchedDate)}</p>
          </div>
        </header>

        <article className="article">
          <ReviewText textPT={review.textPT} textEN={review.textEN}>
            <Link href="/criticas" className="back-link">
              <span aria-hidden="true">←</span> Todas as críticas
            </Link>
          </ReviewText>

          <aside className="review-card" aria-label="Ficha do filme">
            <div className="poster">
              <Image src={normalizeImagePath(review.posterImage)} alt={`Pôster de ${review.title}`} fill sizes="84px" />
            </div>
            <dl>
              <div>
                <dt>Direção</dt>
                <dd>{review.director}</dd>
              </div>
              <div>
                <dt>Ano</dt>
                <dd>{review.year}</dd>
              </div>
              <div>
                <dt>Nota</dt>
                <dd className="stars" aria-label={starsLabel(review.rating)}>
                  {review.rating}
                </dd>
              </div>
              <div>
                <dt>Visto em</dt>
                <dd>{formatDate(review.watchedDate)}</dd>
              </div>
            </dl>
          </aside>

          {newer || older ? (
            <nav className="review-nav" aria-label="Outras críticas">
              {older ? (
                <Link href={`/criticas/${older.slug}`}>
                  <span>← Anterior</span>
                  <strong>{older.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {newer ? (
                <Link href={`/criticas/${newer.slug}`}>
                  <span>Próxima →</span>
                  <strong>{newer.title}</strong>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </article>
      </main>

      <Footer />
    </>
  );
}
