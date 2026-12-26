import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

type FieldType = "string" | "int" | "boolean";

const FIELDS: Record<string, Record<string, FieldType>> = {
  projects: {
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
  skills: { name: "string", skills: "string", sortOrder: "int" },
  experience: { role: "string", org: "string", period: "string", bullets: "string", sortOrder: "int" },
  education: { degree: "string", school: "string", period: "string", bullets: "string", sortOrder: "int" },
  certifications: { name: "string", issuer: "string", period: "string", description: "string", sortOrder: "int" },
  messages: { isRead: "boolean" },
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
  const data: Record<string, unknown> = {};
  for (const [field, type] of Object.entries(FIELDS[resource])) {
    const value = payload[field];
    if (value === undefined) continue;
    if (type === "string") data[field] = String(value);
    else if (type === "int") data[field] = Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : 0;
    else if (type === "boolean") data[field] = value === true || value === "true";
  }
  return data;
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { resource, id } = await params;
  const model = delegate(resource) as { update: (args: object) => Promise<unknown> } | null;
  if (!model) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const row = await model.update({
      where: { id: Number(id) },
      data: cleanData(resource, payload),
    });
    return NextResponse.json(row);
  } catch (err) {
    console.error(`Update ${resource}/${id} failed:`, err);
    return NextResponse.json({ error: "Could not update." }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { resource, id } = await params;
  const model = delegate(resource) as { delete: (args: object) => Promise<unknown> } | null;
  if (!model) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });

  try {
    await model.delete({ where: { id: Number(id) } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(`Delete ${resource}/${id} failed:`, err);
    return NextResponse.json({ error: "Could not delete." }, { status: 400 });
  }
}
