import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export const metadata = {
  title: "Sobre | Cinema com o Rafa",
  description: "Rafael Bissigo escreve críticas de cinema em João Pessoa (PB). Quem escreve o Cinema com o Rafa."
};

export default function SobrePage() {
  return (
    <>
      <Navbar />
      <main className="sobre-page" style={{ paddingTop: '80px' }}>
        
        {/* Bloco idêntico ao "Quem Escreve" da Home, adaptado para o topo */}
        <section className="home-about" style={{ borderTop: 'none', margin: '0 0 56px' }}>
          <div className="home-about-left">
            <p className="home-about-kicker">Quem escreve</p>
            <h1 className="home-about-title">Rafael<br /><em>Bissigo</em></h1>
            
            <div className="home-author-links" style={{ alignItems: 'flex-start', marginTop: '24px' }}>
              <a href="mailto:cinemacomorafa@gmail.com" className="home-author-link">E-mail ↗</a>
              <a href="https://letterboxd.com/bissigorafael/" target="_blank" rel="noopener noreferrer" className="home-author-link">Letterboxd ↗</a>
              <a href="https://instagram.com/cinemacomorafa" target="_blank" rel="noopener noreferrer" className="home-author-link">Instagram ↗</a>
              <a href="https://x.com/cinemacomorafa" target="_blank" rel="noopener noreferrer" className="home-author-link">X / Twitter ↗</a>
            </div>
          </div>

          <div className="home-about-body">
            <div style={{ marginBottom: '30px' }}>
               <Image
                 src="https://i.postimg.cc/8sQPwTcv/WhatsApp-Image-2026-03-30-at-11-03-36-(1).jpg"
                 alt="Rafael Bissigo"
                 className="sobre-foto"
                 width={200}
                 height={200}
                 priority
               />
            </div>
            
            {/* Citação no estilo da Home */}
             <div className="home-quote-band" style={{ padding: '0 0 30px', borderBottom: 'none', gap: '15px' }}>
              <span className="home-quote-mark" style={{ fontSize: '3rem', lineHeight: '1' }}>"</span>
              <blockquote className="home-quote-text" style={{ fontSize: '1.2rem' }}>
                A verdadeira viagem de descobrimento não consiste em procurar novas paisagens, mas em ter novos olhos.
                <cite>— Marcel Proust</cite>
              </blockquote>
            </div>

            <p className="home-about-lead">
              Filme, pra mim, sempre foi um jeito de esquecer os problemas por duas horas. Escrever sobre eles veio depois.
            </p>
            <p className="home-about-text">
              O <strong>Cinema com o Rafa</strong> reúne as críticas que eu escrevo no Letterboxd e no Instagram. Escrevo do jeito que falo: conto o que o filme me fez pensar e o que estava acontecendo na minha vida quando assisti.
            </p>
            <p className="home-about-text">
              Quando um filme me toca, não consigo separar o que vejo na tela do que vivo fora dela. Foi assim com Whiplash, que vi pela primeira vez em 2018 e até hoje é o meu filme favorito, e com Shithouse, que me ajudou a encarar a solidão do começo da faculdade.
            </p>
            <p className="home-about-text">
              Moro em João Pessoa e vejo de tudo: comédia muda do Buster Keaton, neorrealismo italiano, curta do Kleber Mendonça Filho, show do Oasis. Não precisa entender de cinema para ler o que escrevo aqui.
            </p>

            <div style={{ marginTop: '30px', borderTop: '1px solid var(--glass-border)', paddingTop: '30px' }}>
              <h2 style={{ fontFamily: 'var(--font-heading), serif', color: 'var(--accent-color)', fontSize: '1.2rem', marginBottom: '10px' }}>Festivais e cabines</h2>
              <p className="home-about-text">
                 As críticas saem em português e em inglês. Tenho interesse em cobrir festivais, cabines de imprensa e lançamentos. Para pedir credencial ou mandar material, escreva para o e-mail aqui em cima.
              </p>
            </div>

          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
