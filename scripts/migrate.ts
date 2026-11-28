import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd());
  const { migrateDatabase } = await import("../src/lib/db/migrate");
  await migrateDatabase();
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
