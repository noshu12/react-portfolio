import { getSiteData } from "@/lib/data";
import { isSafeUrl } from "@/lib/security";

/**
 * CV download. Admin-uploaded/linked CV wins; otherwise the real Master
 * CV shipped in public/cv.pdf (with clickable links) is served.
 * No generated plain-text PDF.
 */
export async function GET(req: Request) {
  const data = await getSiteData();
  const cvUrl = data.settings.cvUrl;
  if (cvUrl && isSafeUrl(cvUrl, { allowRelative: true })) {
    return Response.redirect(new URL(cvUrl, req.url), 302);
  }
  return Response.redirect(new URL("/cv.pdf", req.url), 302);
}
