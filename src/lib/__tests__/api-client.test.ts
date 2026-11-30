import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiClient, AUTH_UNAUTHORIZED_EVENT } from "../api-client";

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("apiClient caching & auth handling", () => {
  const fetchSpy = vi.fn<typeof fetch>();

  beforeEach(() => {
    apiClient.clearCache();
    fetchSpy.mockReset();
    vi.stubGlobal("fetch", fetchSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("caches GET responses and avoids duplicate network calls", async () => {
    fetchSpy.mockResolvedValueOnce(mockJsonResponse([{ id: 1, title: "Dune" }]));

    const first = await apiClient.get<{ id: number; title: string }[]>("/api/content/films");
    const second = await apiClient.get<{ id: number; title: string }[]>("/api/content/films");

    expect(first).toEqual([{ id: 1, title: "Dune" }]);
    expect(second).toEqual(first);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("invalidates GET cache after any mutating request (POST/PUT/DELETE)", async () => {
    fetchSpy
      .mockResolvedValueOnce(mockJsonResponse([{ id: 1 }]))
      .mockResolvedValueOnce(mockJsonResponse({ ok: true }))
      .mockResolvedValueOnce(mockJsonResponse([{ id: 1 }, { id: 2 }]));

    await apiClient.get("/api/content/films");
    await apiClient.post("/api/Review/leave-review?contentId=1", { rating: 9 }, true);
    const refreshed = await apiClient.get<{ id: number }[]>("/api/content/films");

    expect(refreshed).toHaveLength(2);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it("allows bypassing cache explicitly", async () => {
    fetchSpy
      .mockResolvedValueOnce(mockJsonResponse({ v: 1 }))
      .mockResolvedValueOnce(mockJsonResponse({ v: 2 }));

    const first = await apiClient.get<{ v: number }>("/api/item/1");
    const fresh = await apiClient.get<{ v: number }>("/api/item/1", false, undefined, {
      bypassCache: true,
    });

    expect(first.v).toBe(1);
    expect(fresh.v).toBe(2);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("dispatches AUTH_UNAUTHORIZED_EVENT on 401 for authenticated requests", async () => {
    fetchSpy.mockResolvedValueOnce(mockJsonResponse({ message: "Unauthorized" }, 401));
    const onUnauthorized = vi.fn();
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);

    await expect(apiClient.get("/api/Review/my-reviews", true)).rejects.toThrow("Unauthorized");
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
  });
});
