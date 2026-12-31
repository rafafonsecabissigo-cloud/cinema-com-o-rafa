import Image from "next/image";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { AUTHOR_PHOTO, CONTACT_EMAIL, SOCIALS } from "../../lib/site";

export const metadata = {
  title: "Sobre",
  description: "Rafael Bissigo escreve críticas de cinema em João Pessoa (PB). Quem escreve o Cinema com o Rafa.",
  alternates: { canonical: "/sobre" }
};

export default function SobrePage() {
  return (
    <>
      <Navbar />
      <main id="conteudo" className="container page">
        <div className="about">
          <aside className="about__aside">
            <div className="about__photo media">
              <Image src={AUTHOR_PHOTO} alt="Rafael Bissigo" fill priority sizes="(max-width: 640px) 96px, (max-width: 900px) 120px, 300px" />
            </div>
            <div>
              <p className="about__name">
                Rafael <em>Bissigo</em>
              </p>
              <p className="about__role">Crítico independente · João Pessoa, PB</p>
            </div>
            <div className="about__links">
              <a href={`mailto:${CONTACT_EMAIL}`}>E-mail</a>
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label === "X" ? "X / Twitter" : s.label} ↗
                </a>
              ))}
            </div>
          </aside>

          <div className="about__body">
            <p className="kicker kicker--line">Quem escreve</p>
            <h1>Sobre o Cinema com o Rafa</h1>

            <p className="about__lead">
              Filme, pra mim, sempre foi um jeito de esquecer os problemas por duas horas. Escrever sobre
              eles veio depois.
            </p>

            <div className="about__text">
              <p>
                O <strong>Cinema com o Rafa</strong> reúne as críticas que eu escrevo no Letterboxd e no
                Instagram. Escrevo do jeito que falo: conto o que o filme me fez pensar e o que estava
                acontecendo na minha vida quando assisti.
              </p>
              <p>
                Quando um filme me toca, não consigo separar o que vejo na tela do que vivo fora dela. Foi
                assim com Whiplash, que vi pela primeira vez em 2018 e até hoje é o meu filme favorito.
              </p>
              <p>
                Escrevo de João Pessoa (PB) sobre filmes de várias épocas e países, do cinema mudo de Buster
                Keaton ao neorrealismo italiano e aos filmes de Kleber Mendonça Filho. As críticas são para
                quem gosta de cinema, entendendo muito ou pouco do assunto.
              </p>
            </div>

            <figure className="quote-band">
              <span className="quote-band__mark" aria-hidden="true">
                “
              </span>
              <div>
                <blockquote>
                  <p>
                    A verdadeira viagem de descobrimento não consiste em procurar novas paisagens, mas em ter
                    novos olhos.
                  </p>
                </blockquote>
                <figcaption>
                  <cite>Marcel Proust</cite>
                </figcaption>
              </div>
            </figure>

            <section className="about__box" aria-labelledby="titulo-festivais">
              <h2 id="titulo-festivais">Festivais e cabines</h2>
              <p>
                As críticas saem em português e em inglês. Tenho interesse em cobrir festivais, cabines de
                imprensa e lançamentos. Para pedir credencial ou mandar material, escreva para o e-mail.
              </p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn--primary">
                {CONTACT_EMAIL}
              </a>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
