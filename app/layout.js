import { Crimson_Text, Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-main",
  weight: ["400", "500", "600"],
  display: "swap"
});

// Itálico carregado de verdade: o "com o Rafa" do logo e os títulos usam itálico.
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap"
});

const crimson = Crimson_Text({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "600"],
  style: ["normal", "italic"],
  display: "swap"
});

const SITE_URL = "https://cinema-com-o-rafa.vercel.app";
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
    description: DESCRIPTION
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
    <html lang="pt-BR" className={`${outfit.variable} ${playfair.variable} ${crimson.variable}`}>
      <body>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
