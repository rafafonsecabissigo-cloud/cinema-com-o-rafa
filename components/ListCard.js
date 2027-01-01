import Image from "next/image";
import Link from "next/link";
import { normalizeImagePath } from "../lib/format";

// Cartão de lista com a cena de capa (a mesma da página da lista) e a contagem de filmes.
export default function ListCard({ list }) {
  const title = list.cardTitle || list.title;

  return (
    <Link href={`/listas/${list.slug}`} className="list-card">
      <div className="list-card__media media">
        {list.heroImage ? (
          <Image
            src={normalizeImagePath(list.heroImage)}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 400px"
          />
        ) : null}
      </div>
      <div className="list-card__body">
        {list.count ? <span className="list-card__count">{list.count} {list.count === 1 ? "filme" : "filmes"}</span> : null}
        <h3 className="list-card__title">{title}</h3>
        {list.description ? <p className="list-card__desc">{list.description}</p> : null}
        <span className="link-arrow" aria-hidden="true">
          Ver lista <span>→</span>
        </span>
      </div>
    </Link>
  );
}
