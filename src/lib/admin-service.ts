import { apiClient } from "./api-client";

class AdminService {
  private pendingCheck: Promise<boolean> | null = null;

  async checkAdminAccess(): Promise<boolean> {
    if (this.pendingCheck) {
      return this.pendingCheck;
    }

    this.pendingCheck = (async () => {
      try {
        const response = await apiClient.get<{ message: string }>("/admin-test", true);
        return response.message === "Admin-Authorize";
      } catch (error: unknown) {
        if (error instanceof Error && (error.message.includes("403") || error.message.includes("401"))) {
          return false;
        }
        console.error("Помилка перевірки прав адміністратора:", error);
        return false;
      } finally {
        this.pendingCheck = null;
      }
    })();

    return this.pendingCheck;
  }

  clearAdminCache(): void {
    this.pendingCheck = null;
    localStorage.removeItem("is_admin");
    localStorage.removeItem("is_admin_timestamp");
  }

  async isAdmin(): Promise<boolean> {
    return this.checkAdminAccess();
  }
}

export const adminService = new AdminService();
