import "./globals.css";

const SITE_URL = "https://cinemacomorafa.com.br";
const DESCRIPTION =
  "Críticas e listas de filmes por Rafael Bissigo, em João Pessoa (PB). Em português e inglês.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cinema com o Rafa",
    template: "%s | Cinema com o Rafa"
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Cinema com o Rafa",
    title: "Cinema com o Rafa",
    description: DESCRIPTION,
    images: [{ url: "/images/compartilhar.jpg", width: 1200, height: 630, alt: "Cinema com o Rafa" }]
  },
  twitter: {
    card: "summary_large_image",
    site: "@cinemacomorafa"
  }
};

export const viewport = {
  themeColor: "#0b0b0f",
  colorScheme: "dark"
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        {/* Fontes do próprio site (public/fonts): as mais usadas carregam primeiro. */}
        <link rel="preload" href="/fonts/outfit-normal-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/playfair-display-normal-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
