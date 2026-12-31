import { Fragment } from "react";
import FilmLink from "./FilmLink";
import { formatMonth, normalizeImagePath, ratingToStars } from "../lib/format";

function Poster({ item }) {
  if (!item.posterImage) {
    return (
      <span className="movie-table__placeholder" aria-hidden="true">
        {item.title.charAt(0)}
      </span>
    );
  }
  return (
    <img
      src={normalizeImagePath(item.posterImage)}
      alt=""
      width="44"
      height="66"
      loading="lazy"
      decoding="async"
    />
  );
}

const dayMonth = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "");

export default function MovieTable({ items, reviewLinks = {}, groupByMonth = false }) {
  const showDate = items.some((item) => item.watchedDate);
  const showRating = items.some((item) => item.rating);
  const columns = 4 + (showDate ? 1 : 0) + (showRating ? 1 : 0);

  return (
    <table className="movie-table">
      <thead>
        <tr>
          <th className="movie-table__poster">
            <span className="visually-hidden">Pôster</span>
          </th>
          <th className="movie-table__rank">#</th>
          <th>Filme</th>
          {showDate ? <th className="movie-table__num movie-table__hide-sm">Dia</th> : null}
          {showRating ? <th className="movie-table__rating movie-table__hide-sm">Nota</th> : null}
          <th className="movie-table__num movie-table__hide-sm">Ano</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, index) => {
          const month = item.watchedDate ? item.watchedDate.slice(0, 7) : "";
          const previousMonth =
            index > 0 && items[index - 1].watchedDate ? items[index - 1].watchedDate.slice(0, 7) : "";
          const startsMonth = groupByMonth && month && month !== previousMonth;
          const stars = ratingToStars(item.rating);

          return (
            <Fragment key={`${item.rank}-${item.title}`}>
              {startsMonth ? (
                <tr className="movie-table__month">
                  <th colSpan={columns} scope="colgroup">
                    {formatMonth(item.watchedDate)}
                  </th>
                </tr>
              ) : null}
              <tr>
                <td className="movie-table__poster">
                  <Poster item={item} />
                </td>
                <td className="movie-table__rank">{item.rank}</td>
                <td className="movie-table__title">
                  <FilmLink item={item} reviewLinks={reviewLinks}>
                    {item.title}
                  </FilmLink>
                  {reviewLinks[`${item.title}|${item.year}`] ? (
                    <FilmLink
                      item={item}
                      reviewLinks={reviewLinks}
                      className="movie-table__review"
                      aria-label={`Ler a crítica de ${item.title}`}
                    >
                      Crítica
                    </FilmLink>
                  ) : null}
                  {item.rewatch ? (
                    <span className="movie-table__rewatch" title="Revisto" aria-label="revisto">
                      ↻
                    </span>
                  ) : null}
                  <span className="movie-table__sub">
                    <span>{item.year}</span>
                    {showDate && item.watchedDate ? <span>{dayMonth(item.watchedDate)}</span> : null}
                    {stars ? <span className="stars">{stars}</span> : null}
                  </span>
                </td>
                {showDate ? <td className="movie-table__num movie-table__hide-sm">{dayMonth(item.watchedDate)}</td> : null}
                {showRating ? (
                  <td className="movie-table__rating movie-table__hide-sm">
                    <span className="stars">{stars}</span>
                  </td>
                ) : null}
                <td className="movie-table__num movie-table__hide-sm">{item.year}</td>
              </tr>
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
