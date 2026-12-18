import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export const metadata = {
  title: "Sobre | Cinema com o Rafa",
  description: "Rafael Bissigo é crítico de cinema baseado em João Pessoa (PB). Conheça o autor do Cinema com o Rafa."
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
              O cinema entrou na minha vida como uma paixão — e ficou como uma forma de enxergar o mundo.
            </p>
            <p className="home-about-text">
              O <strong>Cinema com o Rafa</strong> nasceu da vontade de criar um espaço de crítica cinematográfica séria, acessível e com voz própria. Aqui não há algoritmo ditando o que assistir — apenas olhares atentos sobre filmes que merecem ser discutidos.
            </p>
            <p className="home-about-text">
              Cresci percebendo que cada filme carrega mensagens diretas e indiretas, e que essas mensagens têm o poder de mudar perspectivas. Quando um filme me toca, não consigo separar o que vejo na tela do que vivo fora dela. É dessa conexão que nascem as minhas críticas.
            </p>
            <p className="home-about-text">
              Como jovem crítico baseado em João Pessoa, acredito que o cinema não precisa ser distante ou inacessível. Ele pode ser refúgio numa semana pesada, companhia numa tarde quieta, ou o empurrão que faltava para ver a vida com novos olhos. É essa proximidade que quero trazer para as novas gerações.
            </p>

            <div className="home-about-values">
              <div className="home-about-value">
                <span className="home-about-value-label">Conexão</span>
                <span className="home-about-value-desc">Críticas que dialogam com a vida real</span>
              </div>
              <div className="home-about-value">
                <span className="home-about-value-label">Acessibilidade</span>
                <span className="home-about-value-desc">Cinema para todos, não só para iniciados</span>
              </div>
              <div className="home-about-value">
                <span className="home-about-value-label">Amadurecimento</span>
                <span className="home-about-value-desc">Cada filme como oportunidade de crescer</span>
              </div>
            </div>

            <div style={{ marginTop: '30px', borderTop: '1px solid var(--glass-border)', paddingTop: '30px' }}>
              <h2 style={{ fontFamily: 'var(--font-heading), serif', color: 'var(--accent-color)', fontSize: '1.2rem', marginBottom: '10px' }}>Cobertura e Credenciais</h2>
              <p className="home-about-text">
                 As críticas são publicadas em português e inglês, com o objetivo de alcançar públicos e festivais além das fronteiras do Brasil. Tenho interesse em cobrir festivais, cabines de imprensa e lançamentos. Para solicitações de credencial ou envio de material, fique à vontade para entrar em contato através do e-mail.
              </p>
            </div>

          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
