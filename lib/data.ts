import { prisma } from "./db";
import type { SiteData } from "./types";

export async function getSiteData(): Promise<SiteData> {
  const [settingRows, projects, skillCategories, experience, education, certifications] =
    await Promise.all([
      prisma.setting.findMany(),
      prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.skillCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.education.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
      prisma.certification.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    ]);

  const settings: Record<string, string> = {};
  for (const row of settingRows) settings[row.key] = row.value;
  // Old GitHub username correction (seed is already noshu12; an old DB row
  // may still hold Noushad2001 — never show the wrong profile).
  if (settings.github?.includes("Noushad2001")) {
    settings.github = "https://github.com/noshu12";
  }

  return {
    settings,
    featured: projects.filter((p) => p.featured),
    archive: projects.filter((p) => !p.featured),
    skillCategories,
    experience,
    education,
    certifications,
  };
}
