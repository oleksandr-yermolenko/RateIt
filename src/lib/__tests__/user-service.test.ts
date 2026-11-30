import { describe, it, expect } from "vitest";
import { userService } from "../user-service";

function createFakeJwt(payload: Record<string, unknown>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const base64Url = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `eyJhbGciOiJIUzI1NiJ9.${base64Url}.signature`;
}

describe("userService.getUserInfoFromToken", () => {
  it("returns null when there is no token in localStorage", () => {
    expect(userService.getUserInfoFromToken()).toBeNull();
  });

  it("decodes ASCII and Ukrainian UTF-8 names from Base64URL JWT payloads", () => {
    const token = createFakeJwt({
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name": "Олександр",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname": "Єрмоленко",
    });
    localStorage.setItem("jwt_token", token);

    expect(userService.getUserInfoFromToken()).toEqual({
      firstName: "Олександр",
      lastName: "Єрмоленко",
    });
  });

  it("returns null for malformed tokens instead of throwing", () => {
    localStorage.setItem("jwt_token", "not-a-valid-jwt");
    expect(userService.getUserInfoFromToken()).toBeNull();
  });
});
