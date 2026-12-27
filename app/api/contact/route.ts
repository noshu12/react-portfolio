import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendContactEmail } from "@/lib/email";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { contactSpamReason, isValidEmail } from "@/lib/security";

// 5 submissions per IP per 15 minutes (in-memory per serverless
// instance — see lib/rate-limit.ts for the honest limitation).
const MAX_SUBMISSIONS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const LIMITS = { name: 100, email: 254, subject: 200, body: 5000 } as const;

export async function POST(req: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot / too-fast submissions: silently "succeed" so bots learn
  // nothing, but save nothing and send no email.
  if (contactSpamReason(payload)) {
    return NextResponse.json({ ok: true, emailSent: false });
  }

  const limit = hitRateLimit(`contact:${clientIp(req)}`, MAX_SUBMISSIONS, WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages from this connection. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const fields = ["name", "email", "subject", "body"] as const;
  const values: Record<(typeof fields)[number], string> = {
    name: "",
    email: "",
    subject: "",
    body: "",
  };
  for (const field of fields) {
    const raw = payload[field];
    if (raw !== undefined && typeof raw !== "string") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    values[field] = (raw ?? "").trim();
    if (values[field].length > LIMITS[field]) {
      return NextResponse.json(
        { error: `${field} is too long (${LIMITS[field]} characters max).` },
        { status: 400 }
      );
    }
  }
  const { name, email, subject, body } = values;

  if (!name || !email || !body) {
    return NextResponse.json({ error: "Name, email and message are required." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  // Always save first — the admin inbox is the source of truth.
  let message;
  try {
    message = await prisma.message.create({
      data: { name, email, subject, body },
    });
  } catch (err) {
    console.error("Contact message save failed:", err);
    return NextResponse.json(
      { error: "Message could not be saved right now. Please try again shortly." },
      { status: 503 }
    );
  }

  const result = await sendContactEmail({ name, email, subject, body });
  if (result.sent) {
    await prisma.message
      .update({ where: { id: message.id }, data: { emailSent: true } })
      .catch(() => undefined);
  }

  return NextResponse.json({ ok: true, id: message.id, emailSent: result.sent });
}
