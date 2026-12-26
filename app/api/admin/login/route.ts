import { NextResponse } from "next/server";
import { checkPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  let payload: { password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!payload.password || !checkPassword(payload.password)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  await createSession(req);
  return NextResponse.json({ ok: true });
}
