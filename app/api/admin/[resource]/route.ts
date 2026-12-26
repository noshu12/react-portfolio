import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * Generic admin CRUD for the content models.
 * Only whitelisted fields are accepted; everything else is ignored.
 */

type FieldType = "string" | "int" | "boolean";

const RESOURCES: Record<string, { fields: Record<string, FieldType>; orderBy: object }> = {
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
      featured: "boolean",
      sortOrder: "int",
    },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  },
  skills: {
    fields: { name: "string", skills: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  },
  experience: {
    fields: { role: "string", org: "string", period: "string", bullets: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  },
  education: {
    fields: { degree: "string", school: "string", period: "string", bullets: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  },
  certifications: {
    fields: { name: "string", issuer: "string", period: "string", description: "string", sortOrder: "int" },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  },
  messages: {
    fields: { isRead: "boolean" },
    orderBy: { createdAt: "desc" },
  },
};

function delegate(resource: string) {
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

function cleanData(resource: string, payload: Record<string, unknown>): Record<string, unknown> {
  const config = RESOURCES[resource];
  const data: Record<string, unknown> = {};
  for (const [field, type] of Object.entries(config.fields)) {
    const value = payload[field];
    if (value === undefined) continue;
    if (type === "string") data[field] = String(value);
    else if (type === "int") data[field] = Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : 0;
    else if (type === "boolean") data[field] = value === true || value === "true";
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
  }
  return data;
}

export async function GET(_req: Request, { params }: { params: Promise<{ resource: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { resource } = await params;
  const model = delegate(resource) as { findMany: (args: object) => Promise<unknown[]> } | null;
  if (!model) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  const rows = await model.findMany({ orderBy: RESOURCES[resource].orderBy });
  return NextResponse.json(rows);
}

export async function POST(req: Request, { params }: { params: Promise<{ resource: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { resource } = await params;
  if (resource === "messages") {
    return NextResponse.json({ error: "Messages cannot be created from admin." }, { status: 400 });
  }
  const model = delegate(resource) as { create: (args: object) => Promise<unknown> } | null;
  if (!model) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const row = await model.create({ data: cleanData(resource, payload) });
    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    console.error(`Create ${resource} failed:`, err);
    return NextResponse.json(
      { error: "Could not save. Check required fields (project slug must be unique)." },
      { status: 400 }
    );
  }
}
