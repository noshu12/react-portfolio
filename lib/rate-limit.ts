/**
 * Small in-memory sliding-window rate limiter.
 *
 * Honest limitation: on serverless (Vercel) each instance has its own
 * memory, so limits are per-instance, not global. That still stops the
 * common cases (password guessing, contact spam bursts from one IP)
 * with zero extra services; a shared store (e.g. Upstash) would be the
 * upgrade if abuse ever becomes real. See README.
 */

// Stored on globalThis so dev HMR recompiles (and warm serverless
// instances reusing the module) do not reset the counters.
const globalForRateLimit = globalThis as unknown as {
  rateLimitBuckets?: Map<string, number[]>;
};
const buckets = globalForRateLimit.rateLimitBuckets ?? new Map<string, number[]>();
globalForRateLimit.rateLimitBuckets = buckets;
const MAX_BUCKETS = 5000;

function prune(key: string, windowMs: number, now: number): number[] {
  const cutoff = now - windowMs;
  const kept = (buckets.get(key) ?? []).filter((t) => t > cutoff);
  if (kept.length) buckets.set(key, kept);
  else buckets.delete(key);
  return kept;
}

function pruneAll(now: number): void {
  if (buckets.size <= MAX_BUCKETS) return;
  // Drop the oldest buckets so memory stays bounded under IP rotation.
  const entries = [...buckets.entries()].sort(
    (a, b) => (a[1][a[1].length - 1] ?? 0) - (b[1][b[1].length - 1] ?? 0)
  );
  for (const [key, times] of entries) {
    if (buckets.size <= MAX_BUCKETS) break;
    if ((times[times.length - 1] ?? 0) < now - 60 * 60 * 1000) buckets.delete(key);
  }
  while (buckets.size > MAX_BUCKETS) {
    const first = buckets.keys().next().value;
    if (first === undefined) break;
    buckets.delete(first);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the oldest hit leaves the window (0 when allowed). */
  retryAfterSeconds: number;
  remaining: number;
}

/** Check without recording (e.g. login: only failures get recorded). */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now()
): RateLimitResult {
  const times = prune(key, windowMs, now);
  if (times.length < limit) {
    return { allowed: true, retryAfterSeconds: 0, remaining: limit - times.length };
  }
  const retryAfterSeconds = Math.max(1, Math.ceil((times[0] + windowMs - now) / 1000));
  return { allowed: false, retryAfterSeconds, remaining: 0 };
}

export function recordRateLimitHit(key: string, now: number = Date.now()): void {
  pruneAll(now);
  const times = buckets.get(key) ?? [];
  times.push(now);
  buckets.set(key, times);
}

/** Check + record in one step (e.g. contact form submissions). */
export function hitRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now()
): RateLimitResult {
  const result = checkRateLimit(key, limit, windowMs, now);
  if (result.allowed) recordRateLimitHit(key, now);
  return result;
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}

/**
 * Best-effort client IP. Behind Vercel's proxy x-forwarded-for is set by
 * the platform; locally it is usually absent and everything shares the
 * "local" bucket, which is fine for a single-admin site.
 */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return req.headers.get("x-real-ip")?.slice(0, 64) || "local";
}
