import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "./contact-form";
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
function fill() {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Jane" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hello!" } });
}
describe("contact form", () => {
  it("shows validation errors before sending", () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    render(<ContactForm />);
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByText("Enter your name")).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("sends the form and reports success", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));
    render(<ContactForm />); fill();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Your message has been sent"));
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });
  it("reports server errors without clearing the message", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: { message: "Please try again later." } }), { status: 503 }));
    render(<ContactForm />); fill();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Please try again later."));
    expect(screen.getByLabelText("Message")).toHaveValue("Hello!");
  });
});
