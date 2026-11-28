// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { runVercelBuild } from "./vercel-build";

describe("Vercel build", () => {
  it("runs migrations before building with production database credentials", () => {
    const runScript = vi.fn();

    runVercelBuild({
      VERCEL_ENV: "production",
      DATABASE_URL: "libsql://portfolio.turso.io",
      DATABASE_AUTH_TOKEN: "test-token",
    }, runScript);

    expect(runScript.mock.calls).toEqual([["db:migrate"], ["build"]]);
  });

  it("skips database migrations for preview builds", () => {
    const runScript = vi.fn();

    runVercelBuild({ VERCEL_ENV: "preview" }, runScript);

    expect(runScript.mock.calls).toEqual([["build"]]);
  });

  it("fails closed when production database credentials are missing or local", () => {
    const runScript = vi.fn();

    expect(() => runVercelBuild({ VERCEL_ENV: "production", DATABASE_URL: "file:local.db" }, runScript))
      .toThrow("remote DATABASE_URL");
    expect(() => runVercelBuild({
      VERCEL_ENV: "production",
      DATABASE_URL: "http://127.0.0.1:8080",
      DATABASE_AUTH_TOKEN: "test-token",
    }, runScript)).toThrow("remote DATABASE_URL");
    expect(() => runVercelBuild({
      VERCEL_ENV: "production",
      DATABASE_URL: "libsql://portfolio.turso.io",
    }, runScript)).toThrow("DATABASE_AUTH_TOKEN");
    expect(runScript).not.toHaveBeenCalled();
  });

  it("does not build if the migration step fails", () => {
    const runScript = vi.fn((script: "db:migrate" | "build") => {
      if (script === "db:migrate") throw new Error("migration failed");
    });

    expect(() => runVercelBuild({
      VERCEL_ENV: "production",
      DATABASE_URL: "libsql://portfolio.turso.io",
      DATABASE_AUTH_TOKEN: "test-token",
    }, runScript)).toThrow("migration failed");
    expect(runScript.mock.calls).toEqual([["db:migrate"]]);
  });
});
