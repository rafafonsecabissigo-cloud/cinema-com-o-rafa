"use client";
import Image from "next/image";
import { useState } from "react";

const CONTACT_EMAIL = "cinemacomorafa@gmail.com";

// Se um endpoint do Formspree estiver configurado (NEXT_PUBLIC_FORMSPREE_ENDPOINT na Vercel),
// a mensagem é enviada direto. Sem ele, o formulário abre o app de e-mail do visitante
// com a mensagem já preenchida, para nenhuma mensagem se perder.
const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "";

function openMailClient(data) {
  const nome = data.get("nome") || "";
  const email = data.get("email") || "";
  const mensagem = data.get("mensagem") || "";
  const subject = `Contato pelo site — ${nome}`;
  const body = `${mensagem}\n\n${nome}\n${email}`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function Footer() {
  const [status, setStatus] = useState("idle");

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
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
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer id="contato" className="footer">

      <div className="footer-main">

        <div className="footer-bio">
          <div className="footer-bio-author">
            <Image
              src="https://i.postimg.cc/8sQPwTcv/WhatsApp-Image-2026-03-30-at-11-03-36-(1).jpg"
              alt="Rafael Bissigo"
              className="footer-avatar"
              width={56}
              height={56}
            />
            <div>
              <p className="footer-author-name">Rafael Bissigo</p>
              <p className="footer-author-role">Crítico independente · João Pessoa, PB</p>
            </div>
          </div>

          <p className="footer-bio-text">
            Crítico e apaixonado pelo cinema. Minha relação com a sétima arte nasce
            tanto do encantamento na poltrona quanto da curiosidade pelos bastidores
            da criação.
          </p>

          <div className="footer-email-block">
            <span className="footer-email-label">Contato e credenciais de imprensa</span>
            <a href="mailto:cinemacomorafa@gmail.com" className="footer-email-link">
              cinemacomorafa@gmail.com
            </a>
          </div>

          <div className="footer-socials">
            <a href="mailto:cinemacomorafa@gmail.com" className="footer-social-link">E-mail</a>
            <a href="https://letterboxd.com/bissigorafael/" target="_blank" rel="noreferrer" className="footer-social-link">Letterboxd ↗</a>
            <a href="https://instagram.com/cinemacomorafa" target="_blank" rel="noreferrer" className="footer-social-link">Instagram ↗</a>
            <a href="https://x.com/cinemacomorafa" target="_blank" rel="noreferrer" className="footer-social-link">X / Twitter ↗</a>
          </div>
        </div>

        <div className="footer-divider-v" aria-hidden="true" />

        <div className="footer-contact">
          <p className="footer-contact-title">Fale comigo</p>
          <p className="footer-contact-helper">
            Sugestões, parcerias, cabines de imprensa ou recomendações de filmes?
          </p>

          <form
            onSubmit={handleSubmit}
            className="footer-form"
            aria-label="Formulário de contato"
          >
            <input type="text" name="nome" placeholder="Seu nome" className="footer-input" required />
            <input type="email" name="email" placeholder="Seu e-mail" className="footer-input" required />
            <textarea name="mensagem" rows="4" placeholder="Escreva sua mensagem..." className="footer-input footer-textarea" required />

            {(status === "idle" || status === "mail") && (
              <button type="submit" className="footer-btn">Enviar mensagem</button>
            )}
            {status === "mail" && (
              <p className="footer-status footer-status--ok">
                Seu app de e-mail foi aberto com a mensagem pronta. Se não abriu, escreva para{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            )}
            {status === "sending" && (
              <button type="button" disabled className="footer-btn footer-btn--disabled">Enviando...</button>
            )}
            {status === "sent" && (
              <p className="footer-status footer-status--ok">✓ Mensagem enviada! Responderei em breve.</p>
            )}
            {status === "error" && (
              <p className="footer-status footer-status--err">
                Erro ao enviar. Escreva direto para <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <span className="footer-copy">© {new Date().getFullYear()} Cinema com o Rafa</span>
        <span className="footer-copy">João Pessoa · PB · Brasil</span>
      </div>

    </footer>
  );
}
