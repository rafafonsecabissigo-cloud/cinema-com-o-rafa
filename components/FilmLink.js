import Link from "next/link";

// Título de filme numa lista: leva à crítica do site quando existe; se não, ao Letterboxd.
export default function FilmLink({ item, reviewLinks = {}, children, ...props }) {
  const review = reviewLinks[`${item.title}|${item.year}`];
  if (review) {
    return (
      <Link href={review} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={item.link} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
