import { prisma } from "./db";
import { normalizeUrl, urlFieldError } from "./security";

/**
 * Shared admin CRUD configuration + payload cleaning/validation for
 * app/api/admin/[resource] and app/api/admin/[resource]/[id].
 * Only whitelisted fields are accepted; everything else is ignored.
 * Link fields are validated here so javascript:/data: URLs can never
 * be stored (stored-XSS via admin links).
 */

export type FieldType = "string" | "int" | "boolean";

export interface ResourceConfig {
  fields: Record<string, FieldType>;
  orderBy: object;
  /** Link fields and whether site-relative paths (/uploads/...) are ok. */
  urlFields: Record<string, { allowRelative: boolean }>;
}

export const RESOURCES: Record<string, ResourceConfig> = {
  projects: {
    fields: {
      title: "string",
      slug: "string",
      description: "string",
      category: "string",
      techStack: "string",
      liveUrl: "string",
      codeUrl: "string",
      imageUrl: "string",
      videoUrl: "string",
      diagramType: "string",
      featured: "boolean",
      sortOrder: "int",
    },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    urlFields: {
      liveUrl: { allowRelative: false },
      codeUrl: { allowRelative: false },
      imageUrl: { allowRelative: true },
      videoUrl: { allowRelative: true },
    },
  },
  skills: {
    fields: { name: "string", skills: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    urlFields: {},
  },
  experience: {
    fields: { role: "string", org: "string", period: "string", bullets: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    urlFields: {},
  },
  education: {
    fields: { degree: "string", school: "string", period: "string", bullets: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    urlFields: {},
  },
  certifications: {
    fields: { name: "string", issuer: "string", period: "string", description: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    urlFields: {},
  },
  messages: {
    fields: { isRead: "boolean" },
    orderBy: { createdAt: "desc" },
    urlFields: {},
  },
};

const MAX_STRING_LENGTH = 10000;

export function resourceDelegate(resource: string) {
  switch (resource) {
    case "projects":
      return prisma.project;
    case "skills":
      return prisma.skillCategory;
    case "experience":
      return prisma.experience;
    case "education":
      return prisma.education;
    case "certifications":
      return prisma.certification;
    case "messages":
      return prisma.message;
    default:
      return null;
  }
}

export interface CleanResult {
  data: Record<string, unknown>;
  error: string | null;
}

export function cleanResourceData(
  resource: string,
  payload: Record<string, unknown>
): CleanResult {
  const config = RESOURCES[resource];
  const data: Record<string, unknown> = {};

  for (const [field, type] of Object.entries(config.fields)) {
    const value = payload[field];
    if (value === undefined) continue;
    if (type === "string") {
      if (typeof value !== "string") return { data, error: `${field} must be text.` };
      if (value.length > MAX_STRING_LENGTH) {
        return { data, error: `${field} is too long (${MAX_STRING_LENGTH} characters max).` };
      }
      data[field] = value.trim();
    } else if (type === "int") {
      data[field] = Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : 0;
    } else {
      data[field] = value === true || value === "true";
    }
  }

  for (const [field, options] of Object.entries(config.urlFields)) {
    const value = data[field];
    if (typeof value === "string" && value) {
      // Bare domains (example.vercel.app) get https:// added, then
      // the NORMALISED value is what is validated and stored in DB.
      const normalized = normalizeUrl(value, options);
      data[field] = normalized;
      const error = urlFieldError(field, normalized, options);
      if (error) return { data, error };
    }
  }

  if (resource === "projects") {
    const title = String(data.title ?? payload.title ?? "");
    if (!data.slug && title) {
      data.slug =
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 80) || `project-${Date.now()}`;
    }
    if (typeof data.slug === "string" && data.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
      return { data, error: "slug may only contain lowercase letters, numbers and hyphens." };
    }
  }

  return { data, error: null };
}
