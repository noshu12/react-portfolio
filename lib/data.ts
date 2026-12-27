import { unstable_cache } from "next/cache";
import { prisma } from "./db";
import { FALLBACK_SITE_DATA } from "./fallback-data";
import { isSafeUrl } from "./security";
import type { ProjectData, SiteData } from "./types";

/** Cache tag invalidated by every admin write (see app/api/admin/*). */
export const SITE_DATA_TAG = "site-data";

/**
 * Defence in depth: even if an old DB row holds a javascript:/data: link
 * (saved before API validation existed), it never reaches the page.
 */
function cleanProject(project: ProjectData): ProjectData {
  return {
    ...project,
    liveUrl: isSafeUrl(project.liveUrl) ? project.liveUrl : "",
    codeUrl: isSafeUrl(project.codeUrl) ? project.codeUrl : "",
    imageUrl: isSafeUrl(project.imageUrl, { allowRelative: true }) ? project.imageUrl : "",
    videoUrl: isSafeUrl(project.videoUrl, { allowRelative: true }) ? project.videoUrl : "",
  };
}

async function fetchSiteData(): Promise<SiteData> {
  const [settingRows, projects, skillCategories, experience, education, certifications] =
    await Promise.all([
      prisma.setting.findMany(),
      prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.skillCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.education.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.certification.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    ]);

  // Completely empty DB (fresh deploy, seed not run yet): show the real
  // fallback content instead of a blank site.
  if (settingRows.length === 0 && projects.length === 0) {
    return FALLBACK_SITE_DATA;
  }

  const settings: Record<string, string> = {};
  for (const row of settingRows) settings[row.key] = row.value;
  // Old GitHub username correction (seed is already noshu12; an old DB row
  // may still hold Noushad2001 — never show the wrong profile).
  if (settings.github?.includes("Noushad2001")) {
    settings.github = "https://github.com/noshu12";
  }
  for (const key of ["github", "linkedin", "twitter"]) {
    if (settings[key] && !isSafeUrl(settings[key])) settings[key] = "";
  }
  for (const key of ["photoUrl", "cvUrl"]) {
    if (settings[key] && !isSafeUrl(settings[key], { allowRelative: true })) settings[key] = "";
  }

  const cleaned = projects.map(cleanProject);
  return {
    settings,
    featured: cleaned.filter((p) => p.featured),
    archive: cleaned.filter((p) => !p.featured),
    skillCategories,
    experience,
    education,
    certifications,
  };
}

/**
 * Cached for 60 seconds so the homepage does not hit the DB on every
 * request. Admin writes call revalidateTag(SITE_DATA_TAG), so edits show
 * immediately; the 60s TTL only bounds staleness for direct DB changes.
 */
const cachedSiteData = unstable_cache(fetchSiteData, ["site-data-v1"], {
  revalidate: 60,
  tags: [SITE_DATA_TAG],
});

export async function getSiteData(): Promise<SiteData> {
  try {
    return await cachedSiteData();
  } catch (err) {
    // DB down must not 500 the whole site — serve fallback content.
    console.error("getSiteData failed, serving fallback content:", err);
    return FALLBACK_SITE_DATA;
  }
}
