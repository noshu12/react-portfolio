import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { authConfigProblem } from "./security";

const COOKIE_NAME = "portfolio_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24; // 1 day, then auto logout

export { authConfigProblem };

/**
 * The session signing secret. There is deliberately NO fallback value:
 * when SESSION_SECRET is missing (or, in production, a placeholder /
 * too short) auth fails closed — login returns a config error and no
 * session ever verifies. See lib/security.ts authConfigProblem().
 */
function secret(): string | null {
  if (authConfigProblem()) return null;
  return process.env.SESSION_SECRET || null;
}

function sign(payload: string): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update(payload).digest("hex");
}

/** Length-independent timing-safe comparison (hash first, then compare). */
function safeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function checkPassword(password: string): boolean {
  if (authConfigProblem()) return false;
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || !password) return false;
  return safeEqual(password, expected);
}

export async function createSession(req?: Request): Promise<void> {
  const issuedAt = String(Date.now());
  const signature = sign(issuedAt);
  if (!signature) {
    throw new Error("Admin auth is not configured (ADMIN_PASSWORD / SESSION_SECRET).");
  }
  const token = `${issuedAt}.${signature}`;
  // Secure cookies need HTTPS — but local production testing runs on
  // http://localhost, where a Secure cookie would silently break login.
  const host = req?.headers.get("host") ?? "";
  const isLocalhost = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !isLocalhost,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [issuedAt, signature] = token.split(".");
  if (!issuedAt || !signature) return false;
  const expected = sign(issuedAt);
  if (!expected || !safeEqual(signature, expected)) return false;
  const ageMs = Date.now() - Number(issuedAt);
  return Number.isFinite(ageMs) && ageMs >= 0 && ageMs < MAX_AGE_SECONDS * 1000;
}
