/**
 * Pure security helpers (no Next.js / DB imports) so they can be unit
 * tested with `npm test`: placeholder-secret detection, URL validation,
 * email validation, contact-form spam checks and upload magic bytes.
 */

const PLACEHOLDER_PATTERNS = [
  "change-me",
  "changeme",
  "change_me",
  "placeholder",
  "example",
  "your-",
  "your_",
  "replace",
  "todo",
  "dev-secret",
  "secret123",
  "password",
  "admin123",
  "letmein",
  "xxx",
  "<",
  ">",
  "[",
  "]",
  "${",
];

/** True when a secret looks like a copied example / placeholder value. */
export function isPlaceholderSecret(value: string | undefined | null): boolean {
  if (!value) return true;
  const v = value.trim().toLowerCase();
  if (!v) return true;
  if (["test", "demo", "default", "secret", "admin", "password"].includes(v)) return true;
  return PLACEHOLDER_PATTERNS.some((p) => v.includes(p));
}

/**
 * Fail-closed auth configuration check. Returns a human-readable problem
 * naming the offending variables (never their values), or null when auth
 * is configured. In production, missing/short/placeholder secrets are a
 * hard failure — there is no dev-secret fallback anywhere. Locally only
 * *missing* values fail, so a short local dev password still works.
 */
export function authConfigProblem(
  env: Record<string, string | undefined> = process.env
): string | null {
  const password = env.ADMIN_PASSWORD ?? "";
  const secret = env.SESSION_SECRET ?? "";
  const problems: string[] = [];

  if (!password) problems.push("ADMIN_PASSWORD is not set");
  if (!secret) problems.push("SESSION_SECRET is not set");

  if (env.NODE_ENV === "production") {
    if (password && (password.length < 12 || isPlaceholderSecret(password))) {
      problems.push("ADMIN_PASSWORD is too short or still a placeholder value");
    }
    if (secret && (secret.length < 32 || isPlaceholderSecret(secret))) {
      problems.push("SESSION_SECRET is too short or still a placeholder value");
    }
    if (password && secret && password === secret) {
      problems.push("SESSION_SECRET must be different from ADMIN_PASSWORD");
    }
  }

  return problems.length ? problems.join("; ") : null;
}

export interface SafeUrlOptions {
  /** Allow site-relative paths like /uploads/x.png or /noushad.jpg. */
  allowRelative?: boolean;
  /** Allow mailto: links (only where an email link makes sense). */
  allowMailto?: boolean;
}

/**
 * Only http/https (plus optionally site-relative paths / mailto) may be
 * stored in admin link fields. javascript:, data:, vbscript:, file:,
 * protocol-relative //evil.com and credential-bearing URLs are rejected.
 * An empty value is allowed (the field is simply unset).
 */
export function isSafeUrl(value: string, options: SafeUrlOptions = {}): boolean {
  const v = value.trim();
  if (!v) return true;
  if (v.length > 2048) return false;
  // No whitespace/control characters anywhere (kills "java\tscript:" tricks).
  if (/[\s\u0000-\u001f\u007f\\]/.test(v)) return false;

  if (v.startsWith("/")) {
    return Boolean(options.allowRelative) && !v.startsWith("//");
  }
  if (v.startsWith("#")) return Boolean(options.allowRelative);

  let url: URL;
  try {
    url = new URL(v);
  } catch {
    return false;
  }
  if (url.protocol === "mailto:") {
    return Boolean(options.allowMailto) && isValidEmail(url.pathname);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (!url.hostname) return false;
  if (url.username || url.password) return false;
  return true;
}


const FILE_EXTENSIONS = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "svg", "mp4", "webm", "pdf",
]);

/**
 * Normalise a link typed in admin before validation/storage/display.
 * People paste bare domains ("preloved-kicks-website.vercel.app",
 * "github.com/noshu12/repo", "www.example.com/page") — those get
 * https:// added automatically instead of being rejected or stored
 * broken. Site-relative paths (/uploads/..., /noushad.jpg), anchors,
 * full http/https URLs and mailto: pass through unchanged; anything
 * with another scheme (javascript:, data:, ...) also passes through
 * unchanged so isSafeUrl still rejects it. A bare filename such as
 * "photo.png" is NOT treated as a domain.
 */
export function normalizeUrl(value: string, options: SafeUrlOptions = {}): string {
  const v = value.trim();
  if (!v) return "";
  if (/[\s\u0000-\u001f\u007f\\]/.test(v)) return v;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (v.startsWith("#")) return v;
  // Protocol-relative //host/path -> https://host/path
  const candidate = v.startsWith("//") ? `https:${v}` : v;
  // Already has a scheme (https:, http:, mailto:, javascript:, ...):
  // leave exactly as typed; isSafeUrl decides whether it may be used.
  // "localhost:3000" / "example.com:8080" is host:port, not a scheme.
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate) && !/^[^/:]+:\d+(?:[/?#]|$)/.test(candidate)) {
    return candidate;
  }

  // Bare host[/path][?query][#hash], optional :port.
  const host = candidate.split(/[/?#]/, 1)[0];
  const hostname = host.split(":", 1)[0].toLowerCase();
  const port = host.includes(":") ? host.slice(host.indexOf(":") + 1) : "";
  if (port && !/^\d{1,5}$/.test(port)) return v;
  if (hostname === "localhost") return `http://${candidate}`;
  const labels = hostname.split(".");
  const tld = labels[labels.length - 1];
  const looksLikeDomain =
    labels.length >= 2 &&
    /^[a-z]{2,}$/.test(tld) &&
    !FILE_EXTENSIONS.has(tld) &&
    labels.every((l) => /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(l));
  if (!looksLikeDomain) return v;
  const normalized = `https://${candidate}`;
  // Final sanity: must parse and be safe under the caller's options.
  return isSafeUrl(normalized, options) ? normalized : v;
}

/** normalizeUrl + safety in one step for display paths: returns the
 * usable URL, or "" when the stored value is unsafe/unusable. */
export function safeNormalizedUrl(value: string, options: SafeUrlOptions = {}): string {
  const normalized = normalizeUrl(value, options);
  return normalized && isSafeUrl(normalized, options) ? normalized : "";
}

/** Returns an error message naming the field, or null when the URL is safe. */
export function urlFieldError(
  field: string,
  value: string,
  options: SafeUrlOptions = {}
): string | null {
  if (isSafeUrl(value, options)) return null;
  return `${field} must be a valid http/https link${options.allowRelative ? " or a site path starting with /" : ""}. javascript:/data: links are not allowed.`;
}

export function isValidEmail(value: string): boolean {
  const v = value.trim();
  if (!v || v.length > 254) return false;
  const match = /^([^\s@]{1,64})@([^\s@]+\.[^\s@]{2,})$/.exec(v);
  if (!match) return false;
  const domain = match[2];
  if (domain.startsWith(".") || domain.startsWith("-") || domain.includes("..")) return false;
  return true;
}

/**
 * Contact-form spam checks that need no extra service:
 * - honeypot fields (website / company_url / honeypot) filled = bot
 * - a form-started timestamp submitted implausibly fast (< 3s) = bot
 * Returns a reason string, or null when the submission looks human.
 * The API answers spam with a silent success so bots learn nothing.
 */
export function contactSpamReason(
  payload: Record<string, unknown>,
  now: number = Date.now()
): string | null {
  for (const field of ["website", "company_url", "honeypot"]) {
    const value = payload[field];
    if (typeof value === "string" && value.trim()) return "honeypot";
  }
  const startedRaw = payload.startedAt ?? payload.formStartedAt;
  const started = typeof startedRaw === "number" ? startedRaw : Number(startedRaw);
  if (Number.isFinite(started) && started > 0) {
    const elapsed = now - started;
    if (elapsed < 3000) return "too-fast";
  }
  return null;
}

export interface DetectedFileType {
  kind: "image" | "video" | "pdf";
  ext: string;
}

/**
 * Magic-byte sniffing for uploads — the file extension and the browser
 * supplied MIME type are never trusted. Only png/jpg/webp/gif images,
 * mp4/webm videos and PDF are recognised; anything else returns null.
 */
export function detectFileType(bytes: Uint8Array): DetectedFileType | null {
  const ascii = (from: number, to: number) =>
    String.fromCharCode(...bytes.slice(from, to));

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { kind: "image", ext: "png" };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { kind: "image", ext: "jpg" };
  }
  if (bytes.length >= 6 && (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a")) {
    return { kind: "image", ext: "gif" };
  }
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
    return { kind: "image", ext: "webp" };
  }
  if (bytes.length >= 5 && ascii(0, 5) === "%PDF-") {
    return { kind: "pdf", ext: "pdf" };
  }
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return { kind: "video", ext: "webm" };
  }
  // MP4 family: size(4) + "ftyp" + brand. QuickTime ("qt  ") is rejected.
  if (bytes.length >= 12 && ascii(4, 8) === "ftyp" && ascii(8, 12) !== "qt  ") {
    return { kind: "video", ext: "mp4" };
  }
  return null;
}
