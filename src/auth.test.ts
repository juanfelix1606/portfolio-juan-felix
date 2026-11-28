// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { encode } from "next-auth/jwt";

afterEach(() => vi.unstubAllEnvs());
describe("Auth.js sessions", () => {
  it("accepts an encrypted session and does not expose an invalid account identifier", async () => {
    const secret = "test-only-secret-for-session-verification-123456";
    vi.stubEnv("AUTH_SECRET", secret);
    vi.stubEnv("AUTH_TRUST_HOST", "true");
    const { handlers } = await import("./auth");
    const getSession = async (sub: string) => {
      const token = await encode({ token: { sub, name: "Test" }, secret, salt: "authjs.session-token" });
      const response = await handlers.GET(new NextRequest("http://localhost:3000/api/auth/session", { headers: { cookie: `authjs.session-token=${token}` } }));
      expect(response.status).toBe(200);
      return response.json();
    };
    expect((await getSession("github:123")).user.id).toBe("github:123");
    expect((await getSession("untrusted")).user.id).toBeUndefined();
  });
});
