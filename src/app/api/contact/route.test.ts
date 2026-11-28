// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ send: vi.fn(), rateLimit: vi.fn() }));
vi.mock("resend", () => ({ Resend: class { emails = { send: mocks.send }; } }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: mocks.rateLimit }));
import { POST } from "./route";
const valid = { name: "Jane", email: "jane@example.com", message: "Hello!" };
function submit(body: unknown) {
  return POST(new Request("http://localhost/api/contact", { method: "POST", headers: { "x-forwarded-for": "192.0.2.1" }, body: JSON.stringify(body) }));
}
beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("CONTACT_TO_EMAIL", "recipient@example.com");
  vi.stubEnv("CONTACT_FROM_EMAIL", "sender@example.com");
  mocks.rateLimit.mockResolvedValue(true);
  mocks.send.mockResolvedValue({ data: { id: "email-id" }, error: null });
});
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
describe("contact API", () => {
  it("sends a validated plain-text message with reply-to", async () => {
    const response = await submit(valid);
    expect(response.status).toBe(200);
    expect(mocks.rateLimit).toHaveBeenCalledWith("contact:192.0.2.1", 5);
    expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({ from: "sender@example.com", to: "recipient@example.com", replyTo: valid.email, text: "Name: Jane\nEmail: jane@example.com\n\nHello!" }));
  });
  it("rejects malformed or invalid input without sending", async () => {
    expect((await submit({ ...valid, email: "invalid" })).status).toBe(400);
    expect((await POST(new Request("http://localhost", { method: "POST", body: "{" }))).status).toBe(400);
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("silently discards honeypot submissions", async () => {
    expect((await submit({ ...valid, website: "spam" })).status).toBe(200);
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("blocks rate-limited requests and fails closed on limiter errors", async () => {
    mocks.rateLimit.mockResolvedValueOnce(false).mockRejectedValueOnce(new Error("offline"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await submit(valid)).status).toBe(429);
    expect((await submit(valid)).status).toBe(503);
    expect(mocks.send).not.toHaveBeenCalled();
    log.mockRestore();
  });
  it("reports missing configuration and provider failures", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    expect((await submit(valid)).status).toBe(503);
    vi.stubEnv("CONTACT_FROM_EMAIL", "sender@example.com");
    mocks.send.mockResolvedValueOnce({ data: null, error: { name: "validation_error" } }).mockRejectedValueOnce(new Error("offline"));
    expect((await submit(valid)).status).toBe(502);
    expect((await submit(valid)).status).toBe(502);
    log.mockRestore();
  });
});
