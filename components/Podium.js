import Image from "next/image";
import { normalizeImagePath, ratingToStars } from "../lib/format";

// Os três primeiros de um ranking, com pôster grande.
export default function Podium({ items }) {
  return (
    <ol className="podium">
      {items.map((item) => (
        <li key={item.title}>
          <a href={item.link} target="_blank" rel="noopener noreferrer">
            <div className="poster">
              <Image src={normalizeImagePath(item.posterImage)} alt="" fill sizes="(max-width: 640px) 60vw, 360px" />
            </div>
            <span className="podium__rank">{item.rank}</span>
            <p className="podium__title">{item.title}</p>
            <p className="stars">{ratingToStars(item.rating)}</p>
          </a>
        </li>
      ))}
    </ol>
  );
}
