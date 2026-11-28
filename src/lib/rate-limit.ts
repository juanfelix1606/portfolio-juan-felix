import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const buckets = new Map<string, { count: number; reset: number }>();
const limiters = new Map<string, Ratelimit>();

export async function rateLimit(key: string, limit = 10, windowMs = 60_000, now = Date.now()): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url || token) {
    if (!url || !token) throw new Error("Both Upstash Redis environment variables are required");
    const configKey = JSON.stringify([url, token, limit, windowMs]);
    let limiter = limiters.get(configKey);
    if (!limiter) {
      limiter = new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(limit, `${windowMs} ms`),
        prefix: `portfolio:ratelimit:${limit}:${windowMs}`,
        timeout: 0,
      });
      limiters.set(configKey, limiter);
    }
    return (await limiter.limit(key)).success;
  }
  for (const [id, bucket] of buckets) if (bucket.reset <= now) buckets.delete(id);
  const bucketKey = JSON.stringify([key, limit, windowMs]);
  const bucket = buckets.get(bucketKey);
  if (!bucket) {
    if (buckets.size >= 10_000) return false;
    buckets.set(bucketKey, { count: 1, reset: now + windowMs }); return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count++;
  return true;
}
