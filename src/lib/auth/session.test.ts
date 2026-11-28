// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
const authMock = vi.hoisted(() => vi.fn());
vi.mock("@/auth", () => ({ auth: authMock }));
import { authConfigured, currentUserId } from "./session";

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
describe("optional authentication", () => {
  it("does not load a session when credentials are missing", async () => {
    vi.stubEnv("AUTH_SECRET", ""); vi.stubEnv("AUTH_GITHUB_ID", ""); vi.stubEnv("AUTH_GITHUB_SECRET", "");
    expect(authConfigured()).toBe(false);
    expect(await currentUserId()).toBeNull();
    expect(authMock).not.toHaveBeenCalled();
  });
  it("only accepts a GitHub account ID from a verified session", async () => {
    vi.stubEnv("AUTH_SECRET", "test"); vi.stubEnv("AUTH_GITHUB_ID", "test"); vi.stubEnv("AUTH_GITHUB_SECRET", "test");
    authMock.mockResolvedValueOnce({ user: { id: "github:123" } }).mockResolvedValueOnce({ user: { id: "not-a-github-id" } }).mockResolvedValueOnce(null);
    expect(await currentUserId()).toBe("github:123");
    expect(await currentUserId()).toBeNull();
    expect(await currentUserId()).toBeNull();
  });
});
