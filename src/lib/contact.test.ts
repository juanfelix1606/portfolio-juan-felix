import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";
import { filterProjects, projects } from "@/data/projects";

describe("contact validation", () => {
  it("accepts valid details", () => expect(contactSchema.safeParse({ name: "Juan", email: "juan@example.com", message: "Hello" }).success).toBe(true));
  it("rejects empty and invalid details", () => expect(contactSchema.safeParse({ name: " ", email: "invalid", message: "" }).success).toBe(false));
});
describe("project filtering", () => {
  it("returns all projects or only projects with the selected tag", () => {
    expect(filterProjects(projects, "All")).toEqual(projects);
    expect(filterProjects(projects, "SQLite").map((project) => project.slug)).toEqual(["shortener"]);
    expect(filterProjects(projects, "unknown")).toEqual([]);
  });
});
