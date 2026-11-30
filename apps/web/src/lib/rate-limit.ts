/**
 * Simple in-memory rate limiter for edge routes.
 * For production, replace with Redis-backed implementation.
 */

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  reset: number; // Unix ms
}

const store = new Map<string, { count: number; reset: number }>();

export async function rateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.reset) {
    // First request or window expired
    const reset = now + windowMs;
    store.set(key, { count: 1, reset });
    return { allowed: true, remaining: limit - 1, reset };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, reset: entry.reset };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, reset: entry.reset };
}

// Cleanup old entries periodically (simple approach)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now > entry.reset) store.delete(key);
    }
  }, 60 * 60 * 1000); // hourly cleanup
}