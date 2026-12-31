import Image from "next/image";
import { formatDate, normalizeImagePath } from "../lib/format";

// Lista de estreias aguardadas: foto, data no Brasil, direção, elenco e sinopse de cada filme.
// Usada nas listas com "layout": "estreias" em data/lists.json.
export default function ReleaseList({ items }) {
  return (
    <ol className="release-list">
      {items.map((item) => (
        <li key={item.title} className="release">
          <figure className="release__figure">
            <div className="release__media media">
              <Image
                src={normalizeImagePath(item.image)}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, 380px"
              />
            </div>
            {item.imageCredit ? <figcaption className="release__credit">{item.imageCredit}</figcaption> : null}
          </figure>
          <div className="release__body">
            <p className="release__date">
              {item.releaseDate ? formatDate(item.releaseDate) : `${item.year}, data a confirmar`}
              {item.animation ? " · Animação" : ""}
            </p>
            <h2 className="release__title">
              <a href={item.link} target="_blank" rel="noopener noreferrer">
                {item.title}
              </a>
              {item.note ? <span className="release__note"> ({item.note})</span> : null}
            </h2>
            <p className="release__synopsis">{item.synopsis}</p>
            <p className="release__people">
              <span>Direção:</span> {item.director}
            </p>
            <p className="release__people">
              <span>{item.animation ? "Vozes:" : "Elenco:"}</span> {item.cast}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
