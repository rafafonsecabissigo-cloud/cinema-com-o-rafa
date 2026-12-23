import Link from "next/link";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "Página não encontrada"
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="conteudo" className="container page not-found">
        <p className="not-found__code" aria-hidden="true">
          404
        </p>
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter mudado ou a página saiu de cartaz.</p>
        <div className="home-actions">
          <Link href="/" className="btn btn--primary">
            Voltar ao início
          </Link>
          <Link href="/criticas" className="btn btn--ghost">
            Ver as críticas
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
