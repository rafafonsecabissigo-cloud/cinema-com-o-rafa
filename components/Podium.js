import Image from "next/image";
import FilmLink from "./FilmLink";
import { largePoster, ratingToStars } from "../lib/format";

// Os três primeiros de um ranking, com pôster grande.
export default function Podium({ items, reviewLinks }) {
  return (
    <ol className="podium">
      {items.map((item, i) => (
        <li key={item.title}>
          <FilmLink item={item} reviewLinks={reviewLinks}>
            <div className="poster">
              <Image
                src={largePoster(item.posterImage)}
                alt=""
                fill
                quality={85}
                sizes={i === 0 ? "(max-width: 640px) 100vw, 440px" : "(max-width: 640px) 50vw, 360px"}
              />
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
