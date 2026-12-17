import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorantFallback = Cormorant_Garamond({
  variable: "--font-display-fallback",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakartaFallback = Plus_Jakarta_Sans({
  variable: "--font-sans-fallback",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://brunafassarela.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dra. Bruna Fassarela | Esteticista Integrativa & Estética Auricular",
    template: "%s · Dra. Bruna Fassarela",
  },
  description:
    "Para se olhar com outros olhos. Estética integrativa e estética auricular para adultos e crianças a partir de 7 anos, com mais de 20 anos de cuidado e rigor clínico.",
  icons: {
    icon: "/img/favicon.png",
    shortcut: "/img/favicon.png",
    apple: "/img/favicon.png",
  },
  keywords: [
    "Dra. Bruna Fassarela",
    "Esteticista Integrativa",
    "Estética Auricular",
    "Estética Auricular infantil",
    "Otomodelação",
    "Estética humanizada",
    "Cuidado individualizado",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: "Dra. Bruna Fassarela | Esteticista Integrativa",
    description:
      "Sua essência é única, e o seu cuidado também. Agende sua avaliação personalizada.",
    siteName: "Dra. Bruna Fassarela",
    images: [
      {
        url: "/img/bruna-portrait.jpg",
        width: 1080,
        height: 1350,
        alt: "Dra. Bruna Fassarela — Esteticista Integrativa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dra. Bruna Fassarela | Esteticista Integrativa",
    description:
      "Para se olhar com outros olhos. Estética Integrativa e Estética Auricular.",
    images: ["/img/bruna-portrait.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#342118",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorantFallback.variable} ${jakartaFallback.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-espresso text-sand selection:bg-bronze/40 selection:text-sand">
        {children}
      </body>
    </html>
  );
}
