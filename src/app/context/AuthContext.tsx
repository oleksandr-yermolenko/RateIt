import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { AUTH_UNAUTHORIZED_EVENT } from "../../lib/api-client";
import {
  authService,
  getTokenExpiryMs,
  type LoginRequest,
  type RegisterRequest,
} from "../../lib/auth-service";
import { adminService } from "../../lib/admin-service";
import { userService } from "../../lib/user-service";
import { useLanguage } from "./LanguageContext";

export const OPEN_AUTH_MODAL_EVENT = "auth:open-modal";

export interface AuthUser {
  firstName: string;
  lastName: string;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCheckingAdmin: boolean;
  user: AuthUser | null;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateLocalUser: (user: AuthUser) => void;
  openAuthModal: (mode?: "login" | "register") => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => authService.isAuthenticated());
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState<boolean>(() => authService.isAuthenticated());
  const [user, setUser] = useState<AuthUser | null>(() =>
    authService.isAuthenticated() ? userService.getUserInfoFromToken() : null
  );

  const checkAdminRole = useCallback(async () => {
    if (!authService.isAuthenticated()) {
      setIsAdmin(false);
      setIsCheckingAdmin(false);
      return;
    }

    setIsCheckingAdmin(true);
    try {
      const adminStatus = await adminService.checkAdminAccess();
      setIsAdmin(adminStatus);
    } finally {
      setIsCheckingAdmin(false);
    }
  }, []);

  const syncFromStorage = useCallback(() => {
    const authenticated = authService.isAuthenticated();
    setIsAuthenticated(authenticated);
    setUser(authenticated ? userService.getUserInfoFromToken() : null);

    if (authenticated) {
      void checkAdminRole();
    } else {
      adminService.clearAdminCache();
      setIsAdmin(false);
      setIsCheckingAdmin(false);
    }
  }, [checkAdminRole]);

  const logout = useCallback(() => {
    authService.logout();
    adminService.clearAdminCache();
    setIsAuthenticated(false);
    setIsAdmin(false);
    setIsCheckingAdmin(false);
    setUser(null);
  }, []);

  useEffect(() => {
    // Очищаємо застарілий localStorage-кеш адміна, якщо залишився від попередньої версії
    localStorage.removeItem("is_admin");
    localStorage.removeItem("is_admin_timestamp");

    if (authService.isAuthenticated()) {
      void checkAdminRole();
    }
  }, [checkAdminRole]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "jwt_token") {
        syncFromStorage();
      }
    };

    const handleUnauthorized = () => {
      logout();
      toast.info(t("auth.sessionExpired"));
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [logout, syncFromStorage, t]);

  // Автоматично завершуємо сесію, коли спливає термін JWT (exp)
  useEffect(() => {
    if (!isAuthenticated) return;
    const token = authService.getToken();
    if (!token) return;

    const expiryMs = getTokenExpiryMs(token);
    if (expiryMs === null) return;

    const delayMs = expiryMs - Date.now();
    if (delayMs <= 0) {
      logout();
      toast.info(t("auth.sessionExpired"));
      return;
    }

    // Обмежуємо setTimeout до 24 годин (32-bit int limit)
    if (delayMs > 24 * 60 * 60 * 1000) return;

    const timeoutId = setTimeout(() => {
      logout();
      toast.info(t("auth.sessionExpired"));
    }, delayMs);

    return () => clearTimeout(timeoutId);
  }, [isAuthenticated, logout, t]);

  const login = useCallback(
    async (credentials: LoginRequest) => {
      await authService.login(credentials);
      setIsAuthenticated(true);
      setUser(userService.getUserInfoFromToken());
      await checkAdminRole();
    },
    [checkAdminRole]
  );

  const register = useCallback(async (data: RegisterRequest) => {
    await authService.register(data);
  }, []);

  const updateLocalUser = useCallback((nextUser: AuthUser) => {
    setUser(nextUser);
  }, []);

  const openAuthModal = useCallback((mode: "login" | "register" = "login") => {
    window.dispatchEvent(new CustomEvent(OPEN_AUTH_MODAL_EVENT, { detail: { mode } }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAdmin,
        isCheckingAdmin,
        user,
        login,
        register,
        logout,
        updateLocalUser,
        openAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
