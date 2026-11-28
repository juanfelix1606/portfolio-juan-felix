import { migrate } from "drizzle-orm/libsql/migrator";
import { createDatabase } from "./index";

export async function applyMigrations(db: Parameters<typeof migrate>[0], migrationsFolder = "./drizzle") {
  await migrate(db, { migrationsFolder });
}

export async function migrateDatabase(migrationsFolder = "./drizzle") {
  const { client, db } = createDatabase();
  try {
    await applyMigrations(db, migrationsFolder);
  } finally {
    client.close();
  }
}
