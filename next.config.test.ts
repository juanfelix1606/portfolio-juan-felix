import { describe, expect, it } from "vitest";
import nextConfig from "./next.config";

describe("security headers", () => {
  it("adds a report-only policy without replacing the existing enforced policy", async () => {
    const routes = await nextConfig.headers?.();
    const headers = routes?.find((route) => route.source === "/:path*")?.headers;
    expect(headers).toContainEqual({
      key: "Content-Security-Policy",
      value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
    });
    expect(headers?.find((header) => header.key === "Content-Security-Policy-Report-Only")?.value)
      .toContain("default-src 'self'");
  });
});
