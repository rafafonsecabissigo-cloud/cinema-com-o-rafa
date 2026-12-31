import Image from "next/image";
import FilmLink from "./FilmLink";
import { normalizeImagePath, ratingToStars } from "../lib/format";

// Os três primeiros de um ranking, com pôster grande.
export default function Podium({ items, reviewLinks }) {
  return (
    <ol className="podium">
      {items.map((item) => (
        <li key={item.title}>
          <FilmLink item={item} reviewLinks={reviewLinks}>
            <div className="poster">
              <Image src={normalizeImagePath(item.posterImage)} alt="" fill sizes="(max-width: 640px) 60vw, 360px" />
            </div>
            <span className="podium__rank">{item.rank}</span>
            <p className="podium__title">{item.title}</p>
            {item.rating ? <p className="stars">{ratingToStars(item.rating)}</p> : null}
            {reviewLinks[`${item.title}|${item.year}`] ? <p className="podium__review">Ler minha crítica</p> : null}
          </FilmLink>
        </li>
      ))}
    </ol>
  );
}
