import { Fragment } from "react";
import { formatMonth, normalizeImagePath, ratingToStars } from "../lib/data";

function Poster({ item }) {
  if (!item.posterImage) {
    return (
      <span className="mini-poster-placeholder" aria-hidden="true">
        {item.title.charAt(0)}
      </span>
    );
  }
  return (
    <img
      src={normalizeImagePath(item.posterImage)}
      className="mini-poster"
      alt={`Pôster de ${item.title}`}
      width="60"
      height="85"
      loading="lazy"
    />
  );
}

export default function MovieTable({ items, groupByMonth = false }) {
  const showDate = items.some((item) => item.watchedDate);
  const showRating = items.some((item) => item.rating);
  const columns = 4 + (showDate ? 1 : 0) + (showRating ? 1 : 0);

  return (
    <div className="list-table-container">
      <table className="list-table">
        <thead>
          <tr>
            <th className="mini-poster-td">Pôster</th>
            <th className="rank">#</th>
            <th>Filme</th>
            {showDate ? <th className="watched-day">Dia</th> : null}
            {showRating ? <th className="rating">Nota</th> : null}
            <th>Ano</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const month = item.watchedDate ? item.watchedDate.slice(0, 7) : "";
            const previousMonth = index > 0 && items[index - 1].watchedDate
              ? items[index - 1].watchedDate.slice(0, 7)
              : "";
            const startsMonth = groupByMonth && month && month !== previousMonth;

            return (
              <Fragment key={`${item.rank}-${item.title}`}>
                {startsMonth ? (
                  <tr className="month-row">
                    <td colSpan={columns}>{formatMonth(item.watchedDate)}</td>
                  </tr>
                ) : null}
                <tr>
                  <td className="mini-poster-td">
                    <Poster item={item} />
                  </td>
                  <td className="rank">{item.rank}</td>
                  <td className="title">
                    <a href={item.link} target="_blank" rel="noreferrer" className="movie-link">
                      {item.title}
                    </a>
                    {item.rewatch ? <span className="rewatch" title="Revisto">↻</span> : null}
                    <span className="year-mobile">
                      {item.year}
                      {item.rating ? <span className="rating-mobile"> · {ratingToStars(item.rating)}</span> : null}
                    </span>
                  </td>
                  {showDate ? (
                    <td className="watched-day">
                      {item.watchedDate ? item.watchedDate.slice(8, 10) + "/" + item.watchedDate.slice(5, 7) : ""}
                    </td>
                  ) : null}
                  {showRating ? <td className="rating">{ratingToStars(item.rating)}</td> : null}
                  <td className="year">{item.year}</td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
