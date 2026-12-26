import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendContactEmail } from "@/lib/email";

export async function POST(req: Request) {
  let payload: { name?: string; email?: string; subject?: string; body?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (payload.name ?? "").trim();
  const email = (payload.email ?? "").trim();
  const subject = (payload.subject ?? "").trim().slice(0, 200);
  const body = (payload.body ?? "").trim();

  if (!name || !email || !body) {
    return NextResponse.json({ error: "Name, email and message are required." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (body.length > 5000) {
    return NextResponse.json({ error: "Message is too long (5000 characters max)." }, { status: 400 });
  }

  // Always save first — the admin inbox is the source of truth.
  const message = await prisma.message.create({
    data: { name, email, subject, body },
  });

  const result = await sendContactEmail({ name, email, subject, body });
  if (result.sent) {
    await prisma.message.update({ where: { id: message.id }, data: { emailSent: true } });
  }

  return NextResponse.json({ ok: true, id: message.id, emailSent: result.sent });
}
