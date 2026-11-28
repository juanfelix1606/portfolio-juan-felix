import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShortenerForm } from "./shortener-form";
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
describe("shortener form", () => {
  it("shows validation errors without sending a request", () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    render(<ShortenerForm />);
    fireEvent.click(screen.getByRole("button", { name: "Create short link" }));
    expect(screen.getByText("Enter a valid URL")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("shows the created link and saves it", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ slug: "hello", targetUrl: "https://example.com", createdAt: "2026-01-01T00:00:00Z", shortUrl: "http://localhost:3000/s/hello" }), { status: 201 }));
    render(<ShortenerForm />);
    fireEvent.change(screen.getByLabelText("Destination URL"), { target: { value: "https://example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Create short link" }));
    expect(await screen.findByText("http://localhost:3000/s/hello")).toBeInTheDocument();
    expect(localStorage.getItem("juan-shortener-recent")).toContain("hello");
  });
  it("shows server errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: { message: "Slug is taken" } }), { status: 409 }));
    render(<ShortenerForm />);
    fireEvent.change(screen.getByLabelText("Destination URL"), { target: { value: "https://example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Create short link" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Slug is taken"));
  });
});
