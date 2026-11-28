"use client";
import { useState } from "react";
import { contactSchema } from "@/lib/contact";

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next); return;
    }
    setErrors({}); setLoading(true); setStatus("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      setStatus(response.ok ? "Details validated. This demo does not send messages." : "Unable to validate your details. Please try again.");
    } catch { setStatus("Unable to reach the server. Please try again."); }
    finally { setLoading(false); }
  }
  return <form className="form" onSubmit={submit} noValidate>
    {(["name", "email", "message"] as const).map((field) => <div key={field}>
      <label htmlFor={field}>{field[0].toUpperCase() + field.slice(1)}</label>
      {field === "message" ? <textarea id={field} name={field} rows={6} maxLength={5000} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `${field}-error` : undefined} /> : <input id={field} name={field} type={field === "email" ? "email" : "text"} maxLength={field === "email" ? 254 : 100} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `${field}-error` : undefined} />}
      {errors[field] && <p className="error" id={`${field}-error`}>{errors[field]}</p>}
    </div>)}
    <button className="button" disabled={loading}>{loading ? "Checking…" : "Submit"}</button>
    <p role="status">{status}</p>
  </form>;
}
