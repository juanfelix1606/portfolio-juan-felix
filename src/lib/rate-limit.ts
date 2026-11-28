const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, limit = 10, windowMs = 60_000, now = Date.now()) {
  for (const [id, bucket] of buckets) if (bucket.reset <= now) buckets.delete(id);
  const bucket = buckets.get(key);
  if (!bucket) {
    if (buckets.size >= 10_000) return false;
    buckets.set(key, { count: 1, reset: now + windowMs }); return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count++;
  return true;
}
