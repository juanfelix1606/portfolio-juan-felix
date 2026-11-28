"use client";
import { useState } from "react";
import { contactSchema } from "@/lib/contact";

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next); return;
    }
    setErrors({}); setLoading(true); setStatus("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (response.ok) {
        form.reset();
        setStatus("Your message has been sent. Thank you!");
      } else {
        const body: { error?: { message?: string } } = await response.json();
        setStatus(body.error?.message || "Your message could not be sent. Please try again.");
      }
    } catch { setStatus("Unable to reach the server. Please try again."); }
    finally { setLoading(false); }
  }
  return <form className="form" onSubmit={submit} noValidate>
    {(["name", "email", "message"] as const).map((field) => <div key={field}>
      <label htmlFor={field}>{field[0].toUpperCase() + field.slice(1)}</label>
      {field === "message" ? <textarea id={field} name={field} rows={6} maxLength={5000} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `${field}-error` : undefined} /> : <input id={field} name={field} type={field === "email" ? "email" : "text"} maxLength={field === "email" ? 254 : 100} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `${field}-error` : undefined} />}
      {errors[field] && <p className="error" id={`${field}-error`}>{errors[field]}</p>}
    </div>)}
    <div className="honeypot" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" maxLength={500} /></div>
    <button className="button" disabled={loading}>{loading ? "Sending…" : "Send message"}</button>
    <p role="status">{status}</p>
  </form>;
}
