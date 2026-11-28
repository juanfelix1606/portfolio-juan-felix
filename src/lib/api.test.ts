// @vitest-environment node
import { expect, it } from "vitest";
import { readJson } from "./api";
it("rejects oversized and malformed bodies", async () => {
  expect((await readJson(new Request("http://localhost", { method: "POST", body: JSON.stringify({ value: "a".repeat(9000) }) }))).ok).toBe(false);
  expect((await readJson(new Request("http://localhost", { method: "POST", body: "{" }))).ok).toBe(false);
  expect(await readJson(new Request("http://localhost", { method: "POST", body: '{"ok":true}' }))).toEqual({ ok: true, value: { ok: true } });
});
