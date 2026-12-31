"use client";

import Image from "next/image";
import { useState } from "react";
import { splitReview } from "../lib/format";

// Texto da crítica com seletor de idioma: português primeiro, inglês opcional.
// `children` é o que fica à esquerda da barra (o link de voltar).
export default function ReviewText({ textPT, textEN, quote, still, children }) {
  const hasEN = Boolean(textEN && textEN.trim());
  const [lang, setLang] = useState("pt");
  const showEN = lang === "en" && hasEN;

  const text = showEN ? textEN : textPT;
  const { first, rest, dropCap } = splitReview(text, quote);
  const minutes = Math.max(1, Math.round(text.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length / 200));

  return (
    <>
      <div className="article__top">
        {children}
        {hasEN ? (
          <div className="lang-toggle" role="group" aria-label="Idioma da crítica">
            <button type="button" aria-pressed={!showEN} onClick={() => setLang("pt")}>
              Português
            </button>
            <button type="button" aria-pressed={showEN} onClick={() => setLang("en")}>
              English
            </button>
          </div>
        ) : null}
      </div>

      <p className="read-time">{showEN ? `${minutes} min read` : `${minutes} min de leitura`}</p>
      <div className={`prose${dropCap ? " prose--cap" : ""}`} lang={showEN ? "en" : "pt-BR"} dangerouslySetInnerHTML={{ __html: first }} />
      {still || (quote && !showEN) ? (
        <figure className="pull">
          {still ? (
            <div className="pull__media media">
              <Image src={still} alt="" fill sizes="(max-width: 900px) 100vw, 920px" />
            </div>
          ) : null}
          {quote && !showEN ? <blockquote>{quote}</blockquote> : null}
        </figure>
      ) : null}
      <div className="prose prose--rest" lang={showEN ? "en" : "pt-BR"} dangerouslySetInnerHTML={{ __html: rest }} />
    </>
  );
}
