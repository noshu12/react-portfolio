import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkRateLimit,
  hitRateLimit,
  recordRateLimitHit,
  resetRateLimit,
} from "./rate-limit";
import {
  authConfigProblem,
  contactSpamReason,
  detectFileType,
  isPlaceholderSecret,
  isSafeUrl,
  normalizeUrl,
  safeNormalizedUrl,
  isValidEmail,
} from "./security";

test("placeholder secrets are detected", () => {
  assert.equal(isPlaceholderSecret(undefined), true);
  assert.equal(isPlaceholderSecret(""), true);
  assert.equal(isPlaceholderSecret("change-me-please"), true);
  assert.equal(isPlaceholderSecret("your-session-secret-here"), true);
  assert.equal(isPlaceholderSecret("dev-secret"), true);
  assert.equal(isPlaceholderSecret("a-real-long-random-value-9f3k2"), false);
});

test("auth fails closed in production with placeholder/short/missing secrets", () => {
  const prod = { NODE_ENV: "production" };
  assert.match(authConfigProblem({ ...prod }) ?? "", /ADMIN_PASSWORD/);
  assert.match(
    authConfigProblem({ ...prod, ADMIN_PASSWORD: "change-me", SESSION_SECRET: "x".repeat(40) }) ?? "",
    /ADMIN_PASSWORD/
  );
  assert.match(
    authConfigProblem({ ...prod, ADMIN_PASSWORD: "correct-horse-battery-1", SESSION_SECRET: "short" }) ?? "",
    /SESSION_SECRET/
  );
  assert.equal(
    authConfigProblem({
      ...prod,
      ADMIN_PASSWORD: "correct-horse-battery-1",
      SESSION_SECRET: "s".repeat(48),
    }),
    null
  );
  // Local dev: only missing values fail (short local password still works).
  assert.equal(
    authConfigProblem({ NODE_ENV: "development", ADMIN_PASSWORD: "local", SESSION_SECRET: "local" }),
    null
  );
  assert.match(authConfigProblem({ NODE_ENV: "development" }) ?? "", /not set/);
});

test("only http/https (and allowed relative/mailto) URLs pass", () => {
  assert.equal(isSafeUrl("https://github.com/noshu12"), true);
  assert.equal(isSafeUrl("http://example.com/page"), true);
  assert.equal(isSafeUrl(""), true);
  assert.equal(isSafeUrl("javascript:alert(1)"), false);
  assert.equal(isSafeUrl("JaVaScRiPt:alert(1)"), false);
  assert.equal(isSafeUrl("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(isSafeUrl("vbscript:msgbox"), false);
  assert.equal(isSafeUrl("//evil.com/x"), false);
  assert.equal(isSafeUrl("https://user:pass@example.com"), false);
  assert.equal(isSafeUrl("/uploads/photo.png"), false);
  assert.equal(isSafeUrl("/uploads/photo.png", { allowRelative: true }), true);
  assert.equal(isSafeUrl("//evil.com/x", { allowRelative: true }), false);
  assert.equal(isSafeUrl("mailto:alamnoushad081@gmail.com"), false);
  assert.equal(isSafeUrl("mailto:alamnoushad081@gmail.com", { allowMailto: true }), true);
});

test("email validation", () => {
  assert.equal(isValidEmail("alamnoushad081@gmail.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail("a@b"), false);
  assert.equal(isValidEmail("a b@c.com"), false);
  assert.equal(isValidEmail(""), false);
});

test("contact spam: honeypot and too-fast are caught, humans pass", () => {
  const now = 1_000_000;
  assert.equal(contactSpamReason({ website: "http://spam" }, now), "honeypot");
  assert.equal(contactSpamReason({ honeypot: "x" }, now), "honeypot");
  assert.equal(contactSpamReason({ startedAt: now - 500 }, now), "too-fast");
  assert.equal(contactSpamReason({ startedAt: now - 30_000 }, now), null);
  assert.equal(contactSpamReason({}, now), null);
});

test("magic-byte file detection", () => {
  const bytes = (...nums: number[]) => new Uint8Array(nums);
  assert.deepEqual(
    detectFileType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)),
    { kind: "image", ext: "png" }
  );
  assert.deepEqual(detectFileType(bytes(0xff, 0xd8, 0xff, 0xe0)), { kind: "image", ext: "jpg" });
  assert.deepEqual(
    detectFileType(new TextEncoder().encode("GIF89a....")),
    { kind: "image", ext: "gif" }
  );
  assert.deepEqual(
    detectFileType(new TextEncoder().encode("RIFFxxxxWEBP")),
    { kind: "image", ext: "webp" }
  );
  assert.deepEqual(detectFileType(new TextEncoder().encode("%PDF-1.7")), {
    kind: "pdf",
    ext: "pdf",
  });
  assert.deepEqual(
    detectFileType(bytes(0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0)),
    { kind: "video", ext: "webm" }
  );
  const mp4 = new Uint8Array(16);
  mp4.set(new TextEncoder().encode("ftypisom"), 4);
  assert.deepEqual(detectFileType(mp4), { kind: "video", ext: "mp4" });
  // Renamed script / HTML must not pass as an image.
  assert.equal(detectFileType(new TextEncoder().encode("<html><script>")), null);
  assert.equal(detectFileType(new TextEncoder().encode("#!/bin/sh\n")), null);
});

test("rate limiter: limit, retry-after, window slide, reset", () => {
  const key = "test:login";
  resetRateLimit(key);
  const t0 = 5_000_000;
  for (let i = 0; i < 5; i++) {
    assert.equal(checkRateLimit(key, 5, 60_000, t0 + i).allowed, true);
    recordRateLimitHit(key, t0 + i);
  }
  const blocked = checkRateLimit(key, 5, 60_000, t0 + 10);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0 && blocked.retryAfterSeconds <= 60);
  // After the window slides past the oldest hit, allowed again.
  assert.equal(checkRateLimit(key, 5, 60_000, t0 + 60_001).allowed, true);
  resetRateLimit(key);
  assert.equal(checkRateLimit(key, 5, 60_000, t0).allowed, true);

  const hitKey = "test:contact";
  resetRateLimit(hitKey);
  assert.equal(hitRateLimit(hitKey, 2, 60_000, t0).allowed, true);
  assert.equal(hitRateLimit(hitKey, 2, 60_000, t0).allowed, true);
  assert.equal(hitRateLimit(hitKey, 2, 60_000, t0).allowed, false);
  resetRateLimit(hitKey);
});

test("bare domains get https:// added (admin save + old DB display)", () => {
  assert.equal(
    normalizeUrl("preloved-kicks-website.vercel.app"),
    "https://preloved-kicks-website.vercel.app"
  );
  assert.equal(normalizeUrl("github.com/noshu12/repo"), "https://github.com/noshu12/repo");
  assert.equal(normalizeUrl("www.example.com/page?x=1"), "https://www.example.com/page?x=1");
  assert.equal(normalizeUrl("//example.com/x"), "https://example.com/x");
  assert.equal(normalizeUrl("youtube.com/watch?v=abc123"), "https://youtube.com/watch?v=abc123");
  assert.equal(normalizeUrl("localhost:3000/admin"), "http://localhost:3000/admin");
  // Already-complete / relative / mailto values pass through unchanged.
  assert.equal(normalizeUrl("https://example.com"), "https://example.com");
  assert.equal(normalizeUrl("http://example.com"), "http://example.com");
  assert.equal(normalizeUrl("/uploads/photo.png", { allowRelative: true }), "/uploads/photo.png");
  assert.equal(normalizeUrl(""), "");
  // Bare filename is not a domain; unsafe schemes stay rejected.
  assert.equal(normalizeUrl("photo.png", { allowRelative: true }), "photo.png");
  assert.equal(safeNormalizedUrl("javascript:alert(1)"), "");
  assert.equal(safeNormalizedUrl("data:text/html,x"), "");
  assert.equal(safeNormalizedUrl("preloved-kicks-website.vercel.app"), "https://preloved-kicks-website.vercel.app");
  assert.equal(safeNormalizedUrl("/noushad.jpg", { allowRelative: true }), "/noushad.jpg");
  assert.equal(safeNormalizedUrl("not a url"), "");
});
