const API_BASE_URL = "";
const DEFAULT_CACHE_TTL_MS = 60_000;
const MAX_CACHE_ENTRIES = 100;

export const AUTH_UNAUTHORIZED_EVENT = "auth:unauthorized";

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

export interface GetRequestOptions {
  bypassCache?: boolean;
  ttlMs?: number;
}

class ApiClient {
  private baseUrl: string;
  private getCache = new Map<string, CacheEntry>();

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getAuthHeader(): Record<string, string> {
    const token = localStorage.getItem("jwt_token");
    if (token) {
      return {
        Authorization: `Bearer ${token}`,
      };
    }
    return {};
  }

  private getCacheKey(endpoint: string, requiresAuth: boolean): string {
    return `${requiresAuth ? "auth" : "pub"}:${endpoint}`;
  }

  private readCache<T>(key: string): T | undefined {
    const entry = this.getCache.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
      this.getCache.delete(key);
      return undefined;
    }

    return entry.data as T;
  }

  private writeCache(key: string, data: unknown, ttlMs: number): void {
    if (ttlMs <= 0) return;

    if (this.getCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = this.getCache.keys().next().value;
      if (oldestKey !== undefined) {
        this.getCache.delete(oldestKey);
      }
    }

    this.getCache.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  }

  clearCache(): void {
    this.getCache.clear();
  }

  private async parseErrorMessage(response: Response): Promise<string> {
    const fallback = `HTTP error! status: ${response.status}`;
    const errorText = await response.text();
    if (!errorText) return fallback;

    try {
      const errorData = JSON.parse(errorText);
      return errorData.message || errorData.error || errorText;
    } catch {
      return errorText;
    }
  }

  private async parseSuccessResponse<T>(response: Response): Promise<T> {
    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }

    return (await response.text()) as T;
  }

  private async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    endpoint: string,
    options: {
      data?: unknown;
      requiresAuth?: boolean;
      signal?: AbortSignal;
      bypassCache?: boolean;
      ttlMs?: number;
    } = {}
  ): Promise<T> {
    const {
      data,
      requiresAuth = false,
      signal,
      bypassCache = false,
      ttlMs = DEFAULT_CACHE_TTL_MS,
    } = options;

    if (method === "GET" && !bypassCache) {
      const cacheKey = this.getCacheKey(endpoint, requiresAuth);
      const cached = this.readCache<T>(cacheKey);
      if (cached !== undefined) {
        return cached;
      }
    }

    const isFormData = data instanceof FormData;

    const headers: Record<string, string> = {
      ...(requiresAuth ? this.getAuthHeader() : {}),
    };

    let body: BodyInit | undefined;
    if (data !== undefined) {
      if (isFormData) {
        body = data;
      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(data);
      }
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers,
      body,
      signal,
    });

    if (!response.ok) {
      if (response.status === 401 && requiresAuth) {
        this.clearCache();
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
      }
      throw new Error(await this.parseErrorMessage(response));
    }

    const parsed = await this.parseSuccessResponse<T>(response);

    if (method === "GET") {
      this.writeCache(this.getCacheKey(endpoint, requiresAuth), parsed, ttlMs);
    } else {
      // Будь-яка мутація (POST/PUT/DELETE) скидає кеш, щоб дані одразу оновились
      this.clearCache();
    }

    return parsed;
  }

  async post<T>(endpoint: string, data: unknown, requiresAuth = false): Promise<T> {
    return this.request<T>("POST", endpoint, { data, requiresAuth });
  }

  async get<T>(
    endpoint: string,
    requiresAuth = false,
    signal?: AbortSignal,
    options?: GetRequestOptions
  ): Promise<T> {
    return this.request<T>("GET", endpoint, {
      requiresAuth,
      signal,
      bypassCache: options?.bypassCache,
      ttlMs: options?.ttlMs,
    });
  }

  async put<T>(endpoint: string, data: unknown, requiresAuth = false): Promise<T> {
    return this.request<T>("PUT", endpoint, { data, requiresAuth });
  }

  async delete<T>(endpoint: string, requiresAuth = true): Promise<T> {
    return this.request<T>("DELETE", endpoint, { requiresAuth });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
