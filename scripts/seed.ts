import { loadEnvConfig } from "@next/env";
import { links } from "../src/lib/db/schema";
async function main() {
  loadEnvConfig(process.cwd());
  const { client, db } = await import("../src/lib/db");
  await db.insert(links).values({ slug: "example", targetUrl: "https://example.com", createdAt: new Date() }).onConflictDoNothing();
  client.close();
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
