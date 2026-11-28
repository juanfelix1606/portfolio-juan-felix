// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ limit: vi.fn(), slidingWindow: vi.fn(() => "sliding"), instances: vi.fn(), redis: vi.fn() }));
vi.mock("@upstash/redis", () => ({ Redis: class { constructor(config: unknown) { mocks.redis(config); } } }));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow = mocks.slidingWindow;
    constructor(config: unknown) { mocks.instances(config); }
    limit = mocks.limit;
  },
}));
import { rateLimit } from "./rate-limit";
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
describe("rateLimit", () => {
  it("uses a bounded local fixed window without Upstash credentials", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", ""); vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    expect(await rateLimit("local-test", 2, 1000, 1000)).toBe(true);
    expect(await rateLimit("local-test", 2, 1000, 1001)).toBe(true);
    expect(await rateLimit("local-test", 2, 1000, 1002)).toBe(false);
    expect(await rateLimit("local-test", 2, 1000, 2000)).toBe(true);
  });
  it("uses a shared sliding window when configured", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example"); vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    mocks.limit.mockResolvedValueOnce({ success: true }).mockResolvedValueOnce({ success: false });
    expect(await rateLimit("client", 3, 5000)).toBe(true);
    expect(await rateLimit("client", 3, 5000)).toBe(false);
    expect(mocks.slidingWindow).toHaveBeenCalledWith(3, "5000 ms");
    expect(mocks.instances).toHaveBeenCalledTimes(1);
    expect(mocks.limit).toHaveBeenCalledWith("client");
  });
  it("fails closed on partial configuration or Redis errors", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example"); vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    await expect(rateLimit("partial")).rejects.toThrow("Both Upstash");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    mocks.limit.mockRejectedValueOnce(new Error("Redis unavailable"));
    await expect(rateLimit("error", 4, 5000)).rejects.toThrow("Redis unavailable");
  });
});
