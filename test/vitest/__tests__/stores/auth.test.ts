import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore, type AuthUser } from "@/stores/auth";

const apiGet = vi.fn();
const apiPost = vi.fn();

vi.mock("@/boot/axios", () => ({
  api: {
    get: (...args: unknown[]) => apiGet(...args),
    post: (...args: unknown[]) => apiPost(...args)
  }
}));

const sampleUser: AuthUser = {
  id: 1,
  name: "Admin",
  email: "admin@spa-base.test",
  email_verified_at: null,
  created_at: "2026-01-01T00:00:00.000000Z",
  updated_at: "2026-01-01T00:00:00.000000Z",
  roles: ["admin"],
  permissions: ["users.view", "dashboard.view"]
};

describe("useAuthStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    apiGet.mockReset();
    apiPost.mockReset();
  });

  it("começa desautenticado e sem bootstrap", () => {
    const store = useAuthStore();

    expect(store.user).toBeNull();
    expect(store.isAuthenticated).toBe(false);
    expect(store.isBootstrapped).toBe(false);
    expect(store.can("users.view")).toBe(false);
  });

  it("can verifica permissions do usuário", async () => {
    const store = useAuthStore();
    apiGet.mockResolvedValueOnce({ data: { data: sampleUser } });

    await store.fetchUser();

    expect(apiGet).toHaveBeenCalledWith("/api/user");
    expect(store.isAuthenticated).toBe(true);
    expect(store.can("users.view")).toBe(true);
    expect(store.can("roles.delete")).toBe(false);
  });

  it("login obtém CSRF, autentica e marca bootstrap", async () => {
    const store = useAuthStore();
    apiGet.mockResolvedValueOnce({});
    apiPost.mockResolvedValueOnce({ data: { user: sampleUser } });

    const user = await store.login("admin@spa-base.test", "password", true);

    expect(apiGet).toHaveBeenCalledWith("/sanctum/csrf-cookie");
    expect(apiPost).toHaveBeenCalledWith("/api/login", {
      email: "admin@spa-base.test",
      password: "password",
      remember: true
    });
    expect(user).toEqual(sampleUser);
    expect(store.user).toEqual(sampleUser);
    expect(store.isBootstrapped).toBe(true);
  });

  it("fetchUser limpa usuário em falha e marca bootstrap", async () => {
    const store = useAuthStore();
    apiGet.mockRejectedValueOnce(new Error("unauthorized"));

    await expect(store.fetchUser()).resolves.toBeNull();
    expect(store.user).toBeNull();
    expect(store.isBootstrapped).toBe(true);
  });

  it("logout limpa o usuário mesmo se a API falhar", async () => {
    const store = useAuthStore();
    store.user = sampleUser;
    apiGet.mockResolvedValueOnce({});
    apiPost.mockRejectedValueOnce(new Error("network"));

    await expect(store.logout()).rejects.toThrow("network");
    expect(store.user).toBeNull();
  });

  it("clearUser remove o usuário localmente", () => {
    const store = useAuthStore();
    store.user = sampleUser;

    store.clearUser();

    expect(store.user).toBeNull();
    expect(store.isAuthenticated).toBe(false);
  });
});
