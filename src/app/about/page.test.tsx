import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "./page";

describe("About page", () => {
  it("shows education, experience, skills, and profile links without a CV download", () => {
    render(<AboutPage />);

    expect(screen.getByText(/I'm Juan Felix, a software developer based in Indonesia and an Informatics student/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();
    expect(screen.getByText("Universitas Potensi Utama")).toBeInTheDocument();
    expect(screen.getByText("SMK Yapim Taruna Belawan")).toBeInTheDocument();
    expect(screen.queryByText("SMP Hang Tuah 1 Medan")).not.toBeInTheDocument();
    expect(screen.queryByText("SD Swasta Nasrani HKBP Belawan")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Experience" })).toBeInTheDocument();
    expect(screen.getByText("PT Belawan New Container Terminal")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Skills" })).toBeInTheDocument();
    expect(screen.getByText(/Next\.js, React, TypeScript/)).toBeInTheDocument();
    expect(screen.getByText(/GitHub Actions, and Vercel/)).toBeInTheDocument();
    expect(screen.getByText("English: Intermediate (reading and writing technical documentation)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/juan-felix-b4322841b/",
    );
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/juanfelix1606");
    expect(screen.queryByRole("link", { name: /cv|download/i })).not.toBeInTheDocument();
  });
});
