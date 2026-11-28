import { contactSchema } from "@/lib/contact";
import { readJson } from "@/lib/api";
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.ok) return Response.json({ error: "Invalid or oversized JSON" }, { status: 400 });
  const result = contactSchema.safeParse(body.value);
  if (!result.success) return Response.json({ error: "Please check your details." }, { status: 400 });
  return Response.json({ success: true, message: "Validated only; this demo does not send messages." });
}
