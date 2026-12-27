import { NextResponse } from "next/server";
import { authConfigProblem, checkPassword, createSession } from "@/lib/auth";
import {
  checkRateLimit,
  clientIp,
  recordRateLimitHit,
  resetRateLimit,
} from "@/lib/rate-limit";

// 5 failed attempts per IP per 15 minutes, then 429 until the window
// slides. In-memory per serverless instance (see lib/rate-limit.ts).
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  const configProblem = authConfigProblem();
  if (configProblem) {
    console.error("Admin login blocked, auth misconfigured:", configProblem);
    return NextResponse.json(
      {
        error:
          "Admin login is not configured on the server. Set a real ADMIN_PASSWORD (12+ characters) and SESSION_SECRET (32+ characters) in the environment variables, then redeploy.",
      },
      { status: 503 }
    );
  }

  const key = `login:${clientIp(req)}`;
  const limit = checkRateLimit(key, MAX_FAILURES, WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many failed login attempts. Wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let payload: { password?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const password = typeof payload.password === "string" ? payload.password : "";
  if (!password || password.length > 256 || !checkPassword(password)) {
    recordRateLimitHit(key);
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  resetRateLimit(key);
  await createSession(req);
  return NextResponse.json({ ok: true });
}
