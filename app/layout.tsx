import type { Metadata } from "next";
import { Archivo, Bricolage_Grotesque, Fraunces, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.noushadxalam.dev"),
  title: "Noushad Alam — Blockchain · Full-Stack · Data Engineering",
  description:
    "Portfolio of Noushad Alam: smart contracts, full-stack products and data pipelines. 21 smart contract projects, escrow-based marketplace, satellite-data platforms.",
  keywords: ["Noushad Alam", "Blockchain Developer", "Full-Stack Developer", "Data Engineer", "Solidity", "Next.js"],
  authors: [{ name: "Noushad Alam" }],
  robots: { index: true, follow: true },
  openGraph: {
    title: "Noushad Alam — Blockchain · Full-Stack · Data Engineering",
    description: "Smart contracts, full-stack products and data pipelines. Systems, not screens.",
    type: "website",
    url: "https://www.noushadxalam.dev",
    siteName: "Noushad Alam",
    images: [{ url: "/noushad.jpg", alt: "Noushad Alam" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Noushad Alam — Blockchain · Full-Stack · Data Engineering",
    description: "Smart contracts, full-stack products and data pipelines.",
    images: ["/noushad.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${archivo.variable} ${fraunces.variable} ${jetbrains.variable} ${space.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
