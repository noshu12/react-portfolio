import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const ALLOWED_KEYS = [
  "name",
  "tagline",
  "heroIntro",
  "about",
  "aboutBullets",
  "email",
  "github",
  "linkedin",
  "twitter",
  "availability",
  "cvUrl",
  "photoUrl",
];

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

  for (const key of ALLOWED_KEYS) {
    if (typeof payload[key] === "string") {
      await prisma.setting.upsert({
        where: { key },
        update: { value: payload[key] as string },
        create: { key, value: payload[key] as string },
      });
    }
  }
  return NextResponse.json({ ok: true });
}
