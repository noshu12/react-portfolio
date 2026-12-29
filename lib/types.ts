export interface ProjectData {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  techStack: string;
  liveUrl: string;
  codeUrl: string;
  imageUrl: string;
  videoUrl: string;
  diagramType?: string;
  featured: boolean;
  sortOrder: number;
}

export interface SkillCategoryData {
  id: number;
  name: string;
  skills: string;
  sortOrder: number;
}

export interface ExperienceData {
  id: number;
  role: string;
  org: string;
  period: string;
  bullets: string;
  sortOrder: number;
}

export interface EducationData {
  id: number;
  degree: string;
  school: string;
  period: string;
  bullets: string;
  sortOrder: number;
}

export interface CertificationData {
  id: number;
  name: string;
  issuer: string;
  period: string;
  description: string;
  sortOrder: number;
}

export interface SiteData {
  settings: Record<string, string>;
  featured: ProjectData[];
  archive: ProjectData[];
  skillCategories: SkillCategoryData[];
  experience: ExperienceData[];
  education: EducationData[];
  certifications: CertificationData[];
}

export const splitList = (value: string): string[] =>
  value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export const splitLines = (value: string): string[] =>
  value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
