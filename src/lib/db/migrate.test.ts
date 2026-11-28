// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { createDatabase } from ".";
import { applyMigrations } from "./migrate";

const originalDatabaseUrl = process.env.DATABASE_URL;
const originalDatabaseAuthToken = process.env.DATABASE_AUTH_TOKEN;

afterEach(async () => {
  if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalDatabaseUrl;
  if (originalDatabaseAuthToken === undefined) delete process.env.DATABASE_AUTH_TOKEN;
  else process.env.DATABASE_AUTH_TOKEN = originalDatabaseAuthToken;
});

describe("database migrations", () => {
  it("uses DATABASE_URL and safely skips migrations already recorded", async () => {
    process.env.DATABASE_URL = "file::memory:";
    delete process.env.DATABASE_AUTH_TOKEN;
    const { client, db } = createDatabase();

    try {
      await applyMigrations(db);
      await applyMigrations(db);
      const { rows } = await client.execute("SELECT count(*) AS count FROM __drizzle_migrations");
      expect(Number(rows[0].count)).toBe(2);
      const tables = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name");
      expect(tables.rows.map((row) => row.name)).toContain("links");
    } finally {
      client.close();
    }
  });

  it("rejects migration failures instead of reporting success", async () => {
    process.env.DATABASE_URL = "file::memory:";
    delete process.env.DATABASE_AUTH_TOKEN;
    const { client, db } = createDatabase();

    try {
      await expect(applyMigrations(db, "./missing-migrations")).rejects.toThrow("meta/_journal.json");
    } finally {
      client.close();
    }
  });
});
