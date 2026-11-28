import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("site URL", () => {
  it("uses the live origin by default", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    const { siteUrl } = await import("./site");
    expect(siteUrl).toBe("https://portfolio-juan-felix.vercel.app");
  });

  it("uses the configured origin without a trailing slash", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example/");
    const { siteUrl, pageMetadata } = await import("./site");
    expect(siteUrl).toBe("https://preview.example");
    expect(pageMetadata("Projects", "Projects description", "/projects")).toMatchObject({
      alternates: { canonical: "/projects" },
      openGraph: { url: "/projects", images: ["/opengraph-image"] },
    });
  });
});
