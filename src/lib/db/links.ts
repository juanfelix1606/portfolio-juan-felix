import { db } from "./index";
import { links } from "./schema";
import { generateSlug } from "../slug";
import { slugSchema } from "../validators/link";

type LinkInput = { targetUrl: string; slug?: string; expiresAt?: string; userId?: string | null };
export async function createLink(input: LinkInput, database = db, makeSlug = generateSlug) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = input.slug ?? makeSlug();
    if (!slugSchema.safeParse(slug).success) continue;
    const [link] = await database.insert(links).values({
      slug, targetUrl: input.targetUrl, createdAt: new Date(),
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null, userId: input.userId ?? null,
    }).onConflictDoNothing({ target: links.slug }).returning();
    if (link) return link;
    if (input.slug) throw new Error("SLUG_TAKEN");
  }
  throw new Error("SLUG_RETRY_EXHAUSTED");
}
