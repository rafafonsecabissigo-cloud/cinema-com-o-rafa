"use client";

import { useState } from "react";

// Texto da crítica com seletor de idioma: português primeiro, inglês opcional.
// `children` é o que fica à esquerda da barra (o link de voltar).
export default function ReviewText({ textPT, textEN, children }) {
  const hasEN = Boolean(textEN && textEN.trim());
  const [lang, setLang] = useState("pt");
  const showEN = lang === "en" && hasEN;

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

      <div
        className="prose"
        lang={showEN ? "en" : "pt-BR"}
        dangerouslySetInnerHTML={{ __html: showEN ? textEN : textPT }}
      />
    </>
  );
}
