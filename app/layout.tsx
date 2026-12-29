import type { Metadata } from "next";
import { Archivo, Bricolage_Grotesque, Fraunces, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { getSiteData } from "@/lib/data";
import { displayName, getFields, statContracts } from "@/lib/site-dynamic";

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

/** SEO from admin settings: change name/tagline/email/links/photo or the
 * contract count in Site Content and the metadata follows. */
export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const s = data.settings;
  const name = displayName(data);
  const tagline = s.tagline || getFields(data).map((f) => f.name).join(" · ");
  const title = `${name} — ${tagline}`;
  const description = `Portfolio of ${name}: smart contracts, full-stack products and data pipelines. ${statContracts(data)} smart contract projects, escrow-based marketplace, satellite-data platforms.`;
  const photo = s.photoUrl || "/noushad.jpg";
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [name, ...getFields(data).map((f) => `${f.name} Developer`), "Solidity", "Next.js"],
    authors: [{ name, url: SITE_URL }],
    creator: name,
    publisher: name,
    category: "technology",
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    openGraph: {
      title,
      description: "Smart contracts, full-stack products and data pipelines. Systems, not screens.",
      type: "website",
      url: SITE_URL,
      siteName: name,
      locale: "en_US",
      images: [{ url: photo, width: 1614, height: 1284, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: "Smart contracts, full-stack products and data pipelines.",
      images: [{ url: photo, alt: name }],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSiteData();
  const s = data.settings;
  const name = displayName(data);
  // Person structured data for search engines. No location, no phone —
  // same content rules as the visible site. All values from settings.
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    url: SITE_URL,
    image: `${SITE_URL}${s.photoUrl || "/noushad.jpg"}`,
    jobTitle: "Software Developer",
    email: s.email || "",
    sameAs: [s.github, s.linkedin, s.twitter].filter(Boolean),
    knowsAbout: getFields(data).map((f) => f.name),
  };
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
