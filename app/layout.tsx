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

const SITE_URL = "https://www.noushadxalam.dev";
const TITLE = "Noushad Alam — Blockchain · Full-Stack · Data Engineering";
const DESCRIPTION =
  "Portfolio of Noushad Alam: smart contracts, full-stack products and data pipelines. 21 smart contract projects, escrow-based marketplace, satellite-data platforms.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Noushad Alam", "Blockchain Developer", "Full-Stack Developer", "Data Engineer", "Solidity", "Next.js"],
  authors: [{ name: "Noushad Alam", url: SITE_URL }],
  creator: "Noushad Alam",
  publisher: "Noushad Alam",
  category: "technology",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    title: TITLE,
    description: "Smart contracts, full-stack products and data pipelines. Systems, not screens.",
    type: "website",
    url: SITE_URL,
    siteName: "Noushad Alam",
    locale: "en_US",
    images: [{ url: "/noushad.jpg", width: 1614, height: 1284, alt: "Noushad Alam" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: "Smart contracts, full-stack products and data pipelines.",
    images: [{ url: "/noushad.jpg", alt: "Noushad Alam" }],
  },
};

// Person structured data for search engines. No location, no phone —
// same content rules as the visible site.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Noushad Alam",
  url: SITE_URL,
  image: `${SITE_URL}/noushad.jpg`,
  jobTitle: "Software Developer",
  email: "alamnoushad081@gmail.com",
  sameAs: [
    "https://github.com/noshu12",
    "https://www.linkedin.com/in/noushad-alam-9a1aab25b/",
  ],
  knowsAbout: [
    "Blockchain",
    "Solidity",
    "Smart Contracts",
    "Full-Stack Development",
    "Next.js",
    "Data Engineering",
    "ETL Pipelines",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${archivo.variable} ${fraunces.variable} ${jetbrains.variable} ${space.variable}`}>
      <body className="font-sans">
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can never break out of the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
