import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Node 25+ exposes an experimental global `localStorage` getter that resolves to `undefined`
// without `--localstorage-file`, which prevents jsdom from attaching its own implementation.
function ensureLocalStorage(): void {
  const existing = globalThis.localStorage;
  if (existing && typeof existing.getItem === "function" && typeof existing.clear === "function") {
    return;
  }

  let store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store = new Map<string, string>();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };

  Object.defineProperty(globalThis, "localStorage", {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
  }
}

ensureLocalStorage();

afterEach(() => {
  cleanup();
  localStorage.clear();
});
