import { client, db } from "../src/lib/db";
import { links } from "../src/lib/db/schema";
async function main() {
  await db.insert(links).values({ slug: "example", targetUrl: "https://example.com", createdAt: new Date() }).onConflictDoNothing();
  client.close();
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
