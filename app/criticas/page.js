import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import ReviewBrowser from "../../components/ReviewBrowser";
import { getReviewSummaries } from "../../lib/data";

export const metadata = {
  title: "Críticas",
  description: "Todas as críticas de Rafael Bissigo, com busca por título ou diretor e filtro por nota.",
  alternates: { canonical: "/criticas" }
};

export default function CriticasPage() {
  return (
    <>
      <Navbar />
      <main id="conteudo" className="container page">
        <header className="page-header">
          <p className="kicker kicker--line">Arquivo</p>
          <h1>Críticas</h1>
          <p>Os filmes sobre os quais escrevi, do mais recente ao mais antigo na ordem em que os assisti.</p>
        </header>

        <ReviewBrowser reviews={getReviewSummaries()} />
      </main>
      <Footer />
    </>
  );
}
