import { describe, expect, it } from "vitest";
import { activityByHour, commitsByWeek, languageDistribution, longestStreak, reposByYear, starsByRepo } from "./analytics";
import { commits, repos } from "./__fixtures__/analytics";
import { usernameSchema } from "./username";
describe("GitHub analytics", () => {
  it("aggregates language bytes", () => expect(languageDistribution(repos)).toEqual([{ name: "TypeScript", value: 150 }, { name: "CSS", value: 50 }]));
  it("groups repositories by year", () => expect(reposByYear(repos)).toEqual([{ year: "2024", count: 1 }, { year: "2025", count: 1 }]));
  it("sorts stars by repository", () => expect(starsByRepo(repos)).toEqual([{ name: "alpha", stars: 3 }, { name: "beta", stars: 1 }]));
  it("buckets commits into 26 UTC weeks", () => { const result = commitsByWeek(commits, new Date("2026-01-07T00:00:00Z")); expect(result).toHaveLength(26); expect(result[25]).toEqual({ week: "2026-01-05", count: 3 }); });
  it("counts UTC weekday and hour activity", () => expect(activityByHour(commits).find((cell) => cell.weekday === 2 && cell.hour === 10)?.count).toBe(1));
  it("counts consecutive active days", () => expect(longestStreak(commits)).toBe(2));
  it("validates usernames", () => { expect(usernameSchema.safeParse("juan-felix").success).toBe(true); expect(usernameSchema.safeParse("../evil").success).toBe(false); });
});
