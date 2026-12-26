import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { isAdmin } from "@/lib/auth";

/**
 * Local file uploads -> public/uploads/.
 * Images (<= 8 MB), videos (<= 100 MB) and PDF CVs (<= 10 MB).
 * For deployment on Vercel (read-only filesystem), switch this to a free
 * cloud store (Vercel Blob / Cloudinary / Supabase Storage) — see README.
 */

const RULES: Record<string, { exts: string[]; maxBytes: number }> = {
  image: { exts: ["jpg", "jpeg", "png", "webp", "gif", "avif"], maxBytes: 8 * 1024 * 1024 },
  video: { exts: ["mp4", "webm", "mov"], maxBytes: 100 * 1024 * 1024 },
  pdf: { exts: ["pdf"], maxBytes: 10 * 1024 * 1024 },
};

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const kind = String(form?.get("kind") ?? "");
  if (!(file instanceof File) || !RULES[kind]) {
    return NextResponse.json({ error: "Missing file or unknown kind." }, { status: 400 });
  }

  const rule = RULES[kind];
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!rule.exts.includes(ext)) {
    return NextResponse.json(
      { error: `Only ${rule.exts.join(", ")} files are allowed for ${kind}.` },
      { status: 400 }
    );
  }
  if (file.size > rule.maxBytes) {
    return NextResponse.json(
      { error: `File is too large. Max ${Math.round(rule.maxBytes / 1024 / 1024)} MB for ${kind}.` },
      { status: 400 }
    );
  }

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ ok: true, url: `/uploads/${filename}` });
}
