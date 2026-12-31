import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../../components/Footer";
import Podium from "../../../components/Podium";
import MovieTable from "../../../components/MovieTable";
import Navbar from "../../../components/Navbar";
import ReleaseList from "../../../components/ReleaseList";
import { getListBySlug, getLists, getReviewLinks, normalizeImagePath } from "../../../lib/data";

export function generateStaticParams() {
  return getLists().map((list) => ({ slug: list.slug }));
}

export function generateMetadata({ params }) {
  const list = getListBySlug(params.slug);
  if (!list) return { title: "Lista não encontrada" };

  return {
    title: list.title,
    description: list.description,
    alternates: { canonical: `/listas/${list.slug}` },
    openGraph: {
      title: `${list.title} | Cinema com o Rafa`,
      description: list.description,
      images: list.heroImage ? [{ url: normalizeImagePath(list.heroImage) }] : undefined
    }
  };
}

export default function ListaPage({ params }) {
  const list = getListBySlug(params.slug);
  if (!list) notFound();

  const count = list.items.length;
  const reviewLinks = getReviewLinks(list.items);
  // Só os rankings ganham o top 3 em destaque.
  const isRanking = list.category === "Rankings de Diretores" || list.slug === "2026-ranked";
  const top = isRanking ? list.items.slice(0, 3) : [];

  return (
    <>
      <Navbar />

      <main id="conteudo">
        <header className="cine-hero">
          {list.heroImage ? (
            <div className="cine-hero__media">
              <Image src={normalizeImagePath(list.heroImage)} alt="" fill priority sizes="100vw" />
            </div>
          ) : null}
          <div className="container cine-hero__content">
            <p className="kicker kicker--line">{list.category}</p>
            <h1 className="cine-hero__title">{list.title}</h1>
            {list.quote ? <p className="cine-hero__quote">{list.quote}</p> : null}
          </div>
          {list.heroImage && list.heroCaption ? (
            <p className="cine-hero__caption">
              {list.heroLabel || "Cena"}:{" "}
              {list.heroCreditUrl ? (
                <a href={list.heroCreditUrl} target="_blank" rel="noopener noreferrer">
                  {list.heroCaption}
                </a>
              ) : (
                list.heroCaption
              )}
            </p>
          ) : null}
        </header>

        <div className="container list-body">
          <div className="list-summary">
            <Link href="/listas" className="back-link">
              <span aria-hidden="true">←</span> Todas as listas
            </Link>
            <p>
              {count} {count === 1 ? "filme" : "filmes"} · títulos abrem {Object.keys(reviewLinks).length ? "a minha crítica ou o Letterboxd" : "no Letterboxd"}
            </p>
          </div>
          {list.description ? <p className="visually-hidden">{list.description}</p> : null}
          {list.note ? <p className="list-note">{list.note}</p> : null}
          {list.layout === "estreias" ? (
            <ReleaseList items={list.items} />
          ) : (
            <>
              {top.length ? <Podium items={top} reviewLinks={reviewLinks} /> : null}
              <MovieTable
                items={list.items.slice(top.length)}
                reviewLinks={reviewLinks}
                groupByMonth={Boolean(list.groupByMonth)} />
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
