import { migrate } from "drizzle-orm/libsql/migrator";
import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd());
  const { client, db } = await import("../src/lib/db");
  await migrate(db, { migrationsFolder: "./drizzle" });
  client.close();
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
