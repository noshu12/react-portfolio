import { getSiteData } from "@/lib/data";
import { isSafeUrl } from "@/lib/security";
import { splitLines, splitList } from "@/lib/types";

/**
 * Generated CV download. If an uploaded CV exists in admin settings the
 * buttons link straight to it; this route is the always-available
 * fallback so Download CV never 404s or hides. No location, no phone.
 * Name / title / email / GitHub come from admin settings, not hardcoded.
 */

const EXCLUDED_CERT = /machine learning|genai|metaverse/i;

function wrap(text: string, width = 92): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > width) {
      lines.push(line.trim());
      line = w;
    } else line += " " + w;
  }
  if (line.trim()) lines.push(line.trim());
  return lines.length ? lines : [""];
}

function esc(s: string): string {
  return s
    .replace(/[^\x20-\x7E]/g, (c) => (c === "·" || c === "—" || c === "–" ? "-" : ""))
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

interface PdfItem {
  text: string;
  size: number;
  gap: number;
  bold?: boolean;
}

/** Minimal multi-page PDF (Helvetica + Helvetica-Bold) from text lines. */
function buildPdf(items: PdfItem[]): Buffer {
  const pages: PdfItem[][] = [[]];
  let y = 800;
  for (const item of items) {
    const h = item.size + item.gap;
    if (y - h < 48) {
      pages.push([]);
      y = 800;
    }
    pages[pages.length - 1].push(item);
    y -= h;
  }
  const objects: string[] = [];
  const pageIds: number[] = [];
  // 1 catalog, 2 pages, 3 Helvetica, 4 Helvetica-Bold; then per page:
  // page obj + content obj.
  pages.forEach((page, pi) => {
    const pageId = 5 + pi * 2;
    const contentId = pageId + 1;
    pageIds.push(pageId);
    let stream = "";
    let cy = 800;
    for (const item of page) {
      cy -= item.size + item.gap;
      if (item.text) {
        const font = item.bold ? "/F2" : "/F1";
        stream += `BT ${font} ${item.size} Tf 48 ${cy.toFixed(1)} Td (${esc(item.text)}) Tj ET\n`;
      }
    }
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ` +
      `/Contents ${contentId} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`;
    objects[contentId] =
      `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`;
  });
  objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((i) => `${i} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;
  objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>`;

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  const max = Math.max(...Object.keys(objects).map(Number));
  for (let i = 1; i <= max; i++) {
    offsets[i] = Buffer.byteLength(pdf);
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${max + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= max; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${max + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

export async function GET(req: Request) {
  const data = await getSiteData();
  const s = data.settings;
  if (s.cvUrl && isSafeUrl(s.cvUrl, { allowRelative: true })) {
    return Response.redirect(new URL(s.cvUrl, req.url), 302);
  }

  const name = (s.name || "Noushad Alam").trim();
  const tagline = (s.tagline || "Blockchain, Full Stack & Data Engineering").trim();
  const email = (s.email || "alamnoushad081@gmail.com").trim();
  const github = (s.github || "https://github.com/noshu12").replace(/^https?:\/\//, "");

  const items: PdfItem[] = [];
  const push = (text: string, size = 10.5, gap = 5, bold = false) =>
    items.push({ text, size, gap, bold });
  const para = (text: string, size = 10.5) => wrap(text).forEach((l) => push(l, size, 3.5));
  const heading = (text: string) => {
    push("", 8, 10);
    push(text.toUpperCase(), 13, 6, true);
  };

  push(name.toUpperCase(), 24, 8, true);
  push(`Software Developer | ${tagline}`, 11.5, 5, true);
  push(`${email}  |  ${github}`, 10.5, 8);

  heading("Professional Summary");
  para(
    "Software developer skilled in blockchain, full-stack development, and data engineering. " +
      "Proficient in Solidity, Foundry, React, Next.js, Node.js, Python, and SQL, with experience in " +
      "smart contract development, REST APIs, ETL pipelines, and cloud data tools including Apache Airflow, Snowflake, and Databricks."
  );

  heading("Technical Skills");
  for (const cat of data.skillCategories) {
    para(`${cat.name}: ${splitList(cat.skills).join(", ")}`);
  }

  heading("Experience");
  for (const e of data.experience) {
    push(`${e.role} - ${e.org} (${e.period})`, 11.5, 4, true);
    for (const b of splitLines(e.bullets)) para(`- ${b}`);
  }

  heading("Selected Projects");
  for (const p of data.featured) {
    push(p.title, 11.5, 4, true);
    para(p.description);
    para(`Tech: ${splitList(p.techStack).join(", ")}`);
    push("", 6, 4);
  }

  heading("Certifications");
  for (const c of data.certifications.filter((c) => !EXCLUDED_CERT.test(c.name))) {
    para(`${c.name}${c.issuer ? ` - ${c.issuer}` : ""}${c.period ? ` (${c.period})` : ""}`);
    if (c.description) para(c.description);
  }

  heading("Education");
  for (const e of data.education) {
    push(`${e.degree} - ${e.school} (${e.period})`, 11.5, 4, true);
    for (const b of splitLines(e.bullets)) para(`- ${b}`);
  }

  const pdf = buildPdf(items);
  const filename =
    name
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "CV";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}-CV.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
