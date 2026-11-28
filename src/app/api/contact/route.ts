import { Resend } from "resend";
import { contactSchema } from "@/lib/contact";
import { apiError, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 100) || "unknown";
  try {
    if (!await rateLimit(`contact:${ip}`, 5)) return apiError("RATE_LIMITED", "Too many messages. Please try again later.", 429);
  } catch (error) {
    console.error("Contact rate limiter unavailable", error);
    return apiError("SERVICE_UNAVAILABLE", "The contact form is temporarily unavailable. Please try again later.", 503);
  }
  const body = await readJson(request, 32_768);
  if (!body.ok) return apiError("INVALID_INPUT", "Please check your details.", 400);
  const result = contactSchema.safeParse(body.value);
  if (!result.success) return apiError("INVALID_INPUT", "Please check your details.", 400);
  const { name, email, message, website } = result.data;
  if (website) return Response.json({ success: true });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error("Contact email is not configured");
    return apiError("SERVICE_UNAVAILABLE", "The contact form is temporarily unavailable. Please try again later.", 503);
  }
  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from, to, replyTo: email,
      subject: "New portfolio contact message",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    if (error || !data) {
      console.error("Contact delivery failed", error?.name ?? "Missing delivery response");
      return apiError("DELIVERY_FAILED", "Your message could not be sent. Please try again later.", 502);
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error("Contact delivery failed", error instanceof Error ? error.name : "Unknown error");
    return apiError("DELIVERY_FAILED", "Your message could not be sent. Please try again later.", 502);
  }
}
