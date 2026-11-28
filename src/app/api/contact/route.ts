import { contactSchema } from "@/lib/contact";
export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 8192) return Response.json({ error: "Request is too large" }, { status: 400 });
  let body: unknown;
  try { body = JSON.parse(text); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const result = contactSchema.safeParse(body);
  if (!result.success) return Response.json({ error: "Please check your details." }, { status: 400 });
  return Response.json({ success: true, message: "Validated only; this demo does not send messages." });
}
