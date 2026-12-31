"use client";

import { useState } from "react";

// Texto da crítica com seletor de idioma: português primeiro, inglês opcional.
// `children` é o que fica à esquerda da barra (o link de voltar).
export default function ReviewText({ textPT, textEN, quote, still, children }) {
  const hasEN = Boolean(textEN && textEN.trim());
  const [lang, setLang] = useState("pt");
  const showEN = lang === "en" && hasEN;

  const text = showEN ? textEN : textPT;
  const parts = text.split("</p>");
  const first = parts.slice(0, 2).join("</p>") + "</p>";
  const rest = parts.slice(2).join("</p>");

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

      <p className="read-time">{Math.max(1, Math.round(text.replace(/<[^>]+>/g, " ").split(/\s+/).length / 200))} min de leitura</p>
      <div className="prose" lang={showEN ? "en" : "pt-BR"} dangerouslySetInnerHTML={{ __html: first }} />
      {quote && !showEN ? (
        <figure className="pull">
          <img src={still} alt="" />
          <blockquote>{quote}</blockquote>
        </figure>
      ) : null}
      <div className="prose prose--rest" lang={showEN ? "en" : "pt-BR"} dangerouslySetInnerHTML={{ __html: rest }} />
    </>
  );
}
