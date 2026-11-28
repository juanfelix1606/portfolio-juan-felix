import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export function createDatabase(url = process.env.DATABASE_URL || "file:local.db", authToken = process.env.DATABASE_AUTH_TOKEN) {
  const client = createClient({ url, authToken });
  return { client, db: drizzle(client, { schema }) };
}
export const { client, db } = createDatabase();
