import { describe, it, expect } from "vitest";
import { authService, isTokenExpired } from "../auth-service";

function makeJwt(payload: Record<string, unknown>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const body = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `eyJhbGciOiJIUzI1NiJ9.${body}.sig`;
}

describe("authService JWT expiration", () => {
  it("recognizes valid future tokens as not expired", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = makeJwt({ exp: futureExp });
    expect(isTokenExpired(token)).toBe(false);

    localStorage.setItem("jwt_token", token);
    expect(authService.isAuthenticated()).toBe(true);
  });

  it("detects expired tokens and clears them from localStorage", () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    const token = makeJwt({ exp: pastExp });
    expect(isTokenExpired(token)).toBe(true);

    localStorage.setItem("jwt_token", token);
    localStorage.setItem("refresh_token", "old-refresh");

    expect(authService.isAuthenticated()).toBe(false);
    expect(localStorage.getItem("jwt_token")).toBeNull();
    expect(localStorage.getItem("refresh_token")).toBeNull();
  });

  it("treats tokens without exp claim as non-expired", () => {
    const token = makeJwt({ sub: "user-1" });
    expect(isTokenExpired(token)).toBe(false);
  });
});
