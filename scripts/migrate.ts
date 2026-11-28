import { migrate } from "drizzle-orm/libsql/migrator";
import { client, db } from "../src/lib/db";

async function main() {
  await migrate(db, { migrationsFolder: "./drizzle" });
  client.close();
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
