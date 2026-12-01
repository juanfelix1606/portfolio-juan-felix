import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProjectCard } from "./project-card";

describe("ProjectCard", () => {
  it("gives project links distinct accessible names", () => {
    render(<ProjectCard project={{
      slug: "portfolio",
      title: "Portfolio",
      description: "Portfolio project",
      tags: [],
      liveUrl: "/",
      repoUrl: "https://github.com/juanfelix1606/portfolio-juan-felix",
      featured: true,
    }} />);

    expect(screen.getByRole("link", { name: "Explore project: Portfolio" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Portfolio source code" })).toHaveAttribute("href", "https://github.com/juanfelix1606/portfolio-juan-felix");
  });
});
