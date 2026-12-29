import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { SITE_DATA_TAG } from "@/lib/data";
import { prisma } from "@/lib/db";
import { isValidEmail, normalizeUrl, urlFieldError } from "@/lib/security";

const MAX_LENGTHS: Record<string, number> = {
  name: 120,
  tagline: 200,
  heroIntro: 1000,
  about: 4000,
  aboutBullets: 4000,
  email: 254,
  github: 2048,
  linkedin: 2048,
  twitter: 2048,
  availability: 200,
  cvUrl: 2048,
  photoUrl: 2048,
  statContracts: 10,
  statTests: 10,
  fieldsJson: 8000,
  headingWork: 200,
  headingArchive: 200,
  headingAbout: 200,
  headingExperience: 200,
  headingContact: 200,
  footerText: 200,
  marqueeWords: 2000,
  roleWords: 2000,
  statSelectedOverride: 200,
  statFieldsOverride: 200,
  statSelectedLabel: 200,
  statSelectedSub: 200,
  statFieldsLabel: 200,
  statFieldsSub: 200,
  statContractsLabel: 200,
  statContractsSub: 200,
  statTestsLabel: 200,
  statTestsSub: 200,
};

const ALLOWED_KEYS = Object.keys(MAX_LENGTHS);

// Social links must be absolute http/https; photo/CV may also be
// site-relative paths (/noushad.jpg, /uploads/...). javascript:/data:
// URLs are rejected for every link field.
const URL_FIELDS: Record<string, { allowRelative: boolean }> = {
  github: { allowRelative: false },
  linkedin: { allowRelative: false },
  twitter: { allowRelative: false },
  cvUrl: { allowRelative: true },
  photoUrl: { allowRelative: true },
};

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await prisma.setting.findMany();
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;
  return NextResponse.json(settings);
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Validate everything before writing anything.
  const updates: Record<string, string> = {};
  for (const key of ALLOWED_KEYS) {
    const raw = payload[key];
    if (raw === undefined) continue;
    if (typeof raw !== "string") {
      return NextResponse.json({ error: `${key} must be text.` }, { status: 400 });
    }
    let value = raw.trim();
    const earlyUrlOptions = URL_FIELDS[key];
    if (earlyUrlOptions && value) value = normalizeUrl(value, earlyUrlOptions);
    if (value.length > MAX_LENGTHS[key]) {
      return NextResponse.json(
        { error: `${key} is too long (${MAX_LENGTHS[key]} characters max).` },
        { status: 400 }
      );
    }
    if ((key === "statContracts" || key === "statTests" || key === "statSelectedOverride" || key === "statFieldsOverride") && value && !/^\d+$/.test(value)) {
      return NextResponse.json({ error: `${key} must be a whole number.` }, { status: 400 });
    }
    if (key === "fieldsJson" && value) {
      try {
        const parsed = JSON.parse(value) as unknown;
        if (!Array.isArray(parsed)) throw new Error("not an array");
      } catch {
        return NextResponse.json({ error: "fieldsJson must be a JSON array." }, { status: 400 });
      }
    }
    if (key === "email" && value && !isValidEmail(value)) {
      return NextResponse.json({ error: "email must be a valid email address." }, { status: 400 });
    }
    const urlOptions = URL_FIELDS[key];
    if (urlOptions && value) {
      const error = urlFieldError(key, value, urlOptions);
      if (error) return NextResponse.json({ error }, { status: 400 });
    }
    updates[key] = value;
  }

  for (const [key, value] of Object.entries(updates)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  revalidateTag(SITE_DATA_TAG);
  return NextResponse.json({ ok: true });
}
