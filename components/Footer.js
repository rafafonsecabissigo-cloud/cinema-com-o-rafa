"use client";

import Image from "next/image";
import { useState } from "react";
import { AUTHOR_AVATAR, CONTACT_EMAIL, SOCIALS } from "../lib/site";

// As mensagens vão direto para o e-mail pelo FormSubmit (formsubmit.co), que não pede conta
// nem chave. Na primeira mensagem, o FormSubmit manda um e-mail de ativação para
// CONTACT_EMAIL; depois de clicar no link, as mensagens passam a chegar normalmente.
// Para usar outro serviço (como o Formspree), defina NEXT_PUBLIC_FORM_ENDPOINT na Vercel.
const FORM_ENDPOINT =
  process.env.NEXT_PUBLIC_FORM_ENDPOINT ||
  process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT ||
  `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export default function Footer() {
  const [status, setStatus] = useState("idle");

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    // Campo invisível: só robôs de spam preenchem.
    if (data.get("_honey")) return;

    const nome = String(data.get("nome") || "").trim();
    const payload = {
      nome,
      email: String(data.get("email") || "").trim(),
      mensagem: String(data.get("mensagem") || "").trim(),
      _subject: `Contato pelo site: ${nome}`,
      _replyto: String(data.get("email") || "").trim(),
      _template: "table",
      _captcha: "false"
    };

    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      // O FormSubmit responde 200 com success "false" quando algo dá errado.
      if (!res.ok || json.success === "false" || json.success === false) {
        throw new Error(json.message || `HTTP ${res.status}`);
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer id="contato" className="site-footer">
      <div className="container site-footer__main">
        <div>
          <div className="footer-author">
            <Image
              src={AUTHOR_AVATAR}
              alt="Rafael Bissigo"
              className="footer-author__photo"
              width={56}
              height={56}
            />
            <div>
              <p className="footer-author__name">Rafael Bissigo</p>
              <p className="footer-author__role">Crítico independente · João Pessoa, PB</p>
            </div>
          </div>

          <p className="footer-bio">
            Escrevo sobre os filmes que vejo e sobre o que eles mexem na minha vida.
          </p>

          <a href={`mailto:${CONTACT_EMAIL}`} className="footer-email">
            {CONTACT_EMAIL}
          </a>

          <div className="footer-links">
            {SOCIALS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label === "X" ? "X / Twitter" : s.label} ↗
              </a>
            ))}
          </div>
        </div>

        <div className="footer-contact">
          <h2>Fale comigo</h2>
          <p>Sugestões, parcerias, cabines de imprensa ou recomendações de filmes.</p>

          <form onSubmit={handleSubmit} className="footer-form" aria-label="Formulário de contato">
            <label>
              Nome
              <input type="text" name="nome" autoComplete="name" className="field" required />
            </label>
            <label>
              E-mail
              <input type="email" name="email" autoComplete="email" className="field" required />
            </label>
            <input
              type="text"
              name="_honey"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="visually-hidden"
            />
            <label className="full">
              Mensagem
              <textarea name="mensagem" rows="4" className="field" required />
            </label>

            <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
              {status === "sending" ? "Enviando…" : "Enviar mensagem"}
            </button>

            <div aria-live="polite" className="full">
              {status === "sent" && (
                <p className="footer-status">Mensagem enviada. Obrigado! Respondo pelo e-mail que você deixou.</p>
              )}
              {status === "error" && (
                <p className="footer-status footer-status--err">
                  Não foi possível enviar agora. Tente de novo ou escreva direto para{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span>© {new Date().getFullYear()} Cinema com o Rafa</span>
        <span>João Pessoa · PB · Brasil</span>
      </div>
    </footer>
  );
}
