import Footer from "../../components/Footer";
import ListCard from "../../components/ListCard";
import Navbar from "../../components/Navbar";
import { getListSummaries } from "../../lib/data";

export const metadata = {
  title: "Listas",
  description: "Rankings de diretores, o diário de 2026, os filmes que quero ver em 2027 e os que mudaram minha vida.",
  alternates: { canonical: "/listas" }
};

export default function ListasPage() {
  const lists = getListSummaries();

  // Agrupa mantendo a ordem de categorias definida em lib/data.
  const groups = [];
  for (const list of lists) {
    const category = list.category || "Outras";
    let group = groups.find((g) => g.category === category);
    if (!group) {
      group = { category, lists: [] };
      groups.push(group);
    }
    group.lists.push(list);
  }

  return (
    <>
      <Navbar />
      <main id="conteudo" className="container page">
        <header className="page-header">
          <p className="kicker kicker--line">Curadoria</p>
          <h1>Listas</h1>
          <p>
            Rankings de diretores, o diário do ano e os filmes que quero ver. As listas vêm do meu
            Letterboxd e são atualizadas a cada publicação do site.
          </p>
        </header>

        {groups.map((group) => (
          <section key={group.category} className="list-group" aria-label={group.category}>
            <h2 className="list-group__title">{group.category}</h2>
            <div className="list-grid">
              {group.lists.map((list) => (
                <ListCard key={list.slug} list={list} />
              ))}
            </div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
