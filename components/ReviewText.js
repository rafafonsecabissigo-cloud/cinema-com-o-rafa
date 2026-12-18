"use client";

import { useState } from "react";

// Texto da crítica com seletor de idioma: português primeiro, inglês opcional.
export default function ReviewText({ textPT, textEN }) {
  const hasEN = Boolean(textEN && textEN.trim());
  const [lang, setLang] = useState("pt");
  const html = lang === "en" && hasEN ? textEN : textPT;

  return (
    <>
      {hasEN ? (
        <div className="lang-toggle" role="tablist" aria-label="Idioma da crítica">
          <button
            type="button"
            role="tab"
            aria-selected={lang === "pt"}
            className={`lang-toggle-btn${lang === "pt" ? " is-active" : ""}`}
            onClick={() => setLang("pt")}
          >
            Português
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === "en"}
            className={`lang-toggle-btn${lang === "en" ? " is-active" : ""}`}
            onClick={() => setLang("en")}
          >
            English
          </button>
        </div>
      ) : null}

      <section
        className="critica-section"
        lang={lang === "en" && hasEN ? "en" : "pt-BR"}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
