import { apiClient } from "./api-client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  age?: number;
}

export interface AuthResponse {
  jwtToken?: string;
  refreshToken?: string;
  token?: string;
  accessToken?: string;
  [key: string]: unknown;
}

export function getTokenExpiryMs(token: string): number | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as { exp?: unknown };

    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, skewSeconds = 10): boolean {
  const expiryMs = getTokenExpiryMs(token);
  if (expiryMs === null) return false;
  return Date.now() >= expiryMs - skewSeconds * 1000;
}

class AuthService {
  async login(credentials: LoginRequest): Promise<string> {
    const response = await apiClient.post<AuthResponse | string>("/login", credentials);

    let token: string | undefined;

    if (typeof response === "string") {
      token = response;
    } else if (response && typeof response === "object") {
      token = response.jwtToken || response.token || response.accessToken;

      if (response.refreshToken) {
        localStorage.setItem("refresh_token", response.refreshToken);
      }
    }

    if (token && typeof token === "string") {
      localStorage.setItem("jwt_token", token);
      apiClient.clearCache();
      return token;
    }

    throw new Error("Authentication token was not returned by the server");
  }

  async register(data: RegisterRequest): Promise<void> {
    await apiClient.post("/register", data);
  }

  logout(): void {
    const refreshToken = localStorage.getItem("refresh_token");
    const jwtToken = localStorage.getItem("jwt_token");

    localStorage.removeItem("jwt_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("is_admin");
    localStorage.removeItem("is_admin_timestamp");
    apiClient.clearCache();

    if (refreshToken) {
      void fetch(`/logout?token=${encodeURIComponent(refreshToken)}`, {
        method: "DELETE",
        headers: jwtToken ? { Authorization: `Bearer ${jwtToken}` } : undefined,
      }).catch(() => {
        // Local session is already cleared
      });
    }
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem("jwt_token");
    if (!token) return false;

    if (isTokenExpired(token)) {
      localStorage.removeItem("jwt_token");
      localStorage.removeItem("refresh_token");
      return false;
    }

    return true;
  }

  getToken(): string | null {
    return this.isAuthenticated() ? localStorage.getItem("jwt_token") : null;
  }
}

export const authService = new AuthService();
