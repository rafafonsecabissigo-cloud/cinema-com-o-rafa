"use client";

import Image from "next/image";
import { useState } from "react";
import { AUTHOR_PHOTO, CONTACT_EMAIL, SOCIALS } from "../lib/site";

// Se um endpoint do Formspree estiver configurado (NEXT_PUBLIC_FORMSPREE_ENDPOINT na Vercel),
// a mensagem é enviada direto. Sem ele, o formulário abre o app de e-mail do visitante
// com a mensagem já preenchida, para nenhuma mensagem se perder.
const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "";

function openMailClient(data) {
  const nome = data.get("nome") || "";
  const email = data.get("email") || "";
  const mensagem = data.get("mensagem") || "";
  const subject = `Contato pelo site: ${nome}`;
  const body = `${mensagem}\n\n${nome}\n${email}`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function Footer() {
  const [status, setStatus] = useState("idle");

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    if (!FORMSPREE_ENDPOINT) {
      openMailClient(data);
      setStatus("mail");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
              src={AUTHOR_PHOTO}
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
            <label className="full">
              Mensagem
              <textarea name="mensagem" rows="4" className="field" required />
            </label>

            <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
              {status === "sending" ? "Enviando…" : "Enviar mensagem"}
            </button>

            <div aria-live="polite" className="full">
              {status === "mail" && (
                <p className="footer-status">
                  Seu app de e-mail foi aberto com a mensagem pronta. Se não abriu, escreva para{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
              )}
              {status === "sent" && (
                <p className="footer-status">Mensagem enviada. Obrigado, respondo em breve.</p>
              )}
              {status === "error" && (
                <p className="footer-status footer-status--err">
                  Não foi possível enviar. Escreva direto para{" "}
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
