import { unstable_cache } from "next/cache";
import { prisma } from "./db";
import { FALLBACK_SITE_DATA } from "./fallback-data";
import { safeNormalizedUrl } from "./security";
import type { ProjectData, SiteData } from "./types";

/** Cache tag invalidated by every admin write (see app/api/admin/*). */
export const SITE_DATA_TAG = "site-data";

/**
 * Defence in depth: even if an old DB row holds a javascript:/data: link
 * (saved before API validation existed), it never reaches the page.
 * Bare domains saved without https:// are normalised, not dropped.
 */
function cleanProject(project: ProjectData): ProjectData {
  return {
    ...project,
    // Old DB rows saved without https:// (bare domains) are fixed
    // here for display; unsafe schemes still become "".
    liveUrl: safeNormalizedUrl(project.liveUrl),
    codeUrl: safeNormalizedUrl(project.codeUrl),
    imageUrl: safeNormalizedUrl(project.imageUrl, { allowRelative: true }),
    videoUrl: safeNormalizedUrl(project.videoUrl, { allowRelative: true }),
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
    return cleanFallback();
  }

  const settings: Record<string, string> = {};
  for (const row of settingRows) settings[row.key] = row.value;
  // Old GitHub username correction (seed is already noshu12; an old DB row
  // may still hold Noushad2001 — never show the wrong profile).
  if (settings.github?.includes("Noushad2001")) {
    settings.github = "https://github.com/noshu12";
  }
  for (const key of ["github", "linkedin", "twitter"]) {
    if (settings[key]) settings[key] = safeNormalizedUrl(settings[key]);
  }
  for (const key of ["photoUrl", "cvUrl"]) {
    if (settings[key]) settings[key] = safeNormalizedUrl(settings[key], { allowRelative: true });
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
    return cleanFallback();
  }
}

/** Fallback content goes through the same URL cleaning as DB rows. */
function cleanFallback(): SiteData {
  return {
    ...FALLBACK_SITE_DATA,
    featured: FALLBACK_SITE_DATA.featured.map(cleanProject),
    archive: FALLBACK_SITE_DATA.archive.map(cleanProject),
  };
}
