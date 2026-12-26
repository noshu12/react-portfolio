import { readFile } from "fs/promises";
import path from "path";

/**
 * Serves admin-uploaded files from public/uploads/.
 * Next.js only serves public/ files that existed when the production
 * server started, so uploads made at runtime need this route.
 * (On Vercel, switch uploads to cloud storage — see README.)
 */

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  pdf: "application/pdf",
};

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // Filename only — no paths, no traversal.
  const safeName = path.basename(file);
  const ext = (safeName.split(".").pop() ?? "").toLowerCase();
  const contentType = CONTENT_TYPES[ext];
  if (!contentType || safeName !== file) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(process.cwd(), "public", "uploads", safeName));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(data.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
