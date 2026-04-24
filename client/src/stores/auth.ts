import { defineStore } from "pinia";
import { api } from "../lib/api";

export interface Me {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  hasGithubToken: boolean;
}

export const useAuth = defineStore("auth", {
  state: () => ({
    user: null as Me | null,
    ready: false,
  }),
  actions: {
    async fetchMe() {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        this.user = null;
        this.ready = true;
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        this.user = data.user;
      } catch {
        this.user = null;
      } finally {
        this.ready = true;
      }
    },
    async login(email: string, password: string) {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("auth_token", data.token);
      await this.fetchMe();
    },
    async signup(email: string, username: string, password: string) {
      const { data } = await api.post("/auth/signup", { email, username, password });
      localStorage.setItem("auth_token", data.token);
      await this.fetchMe();
    },
    async updateProfile(payload: { displayName?: string; bio?: string }) {
      const { data } = await api.put("/auth/me", payload);
      this.user = data.user;
    },
    logout() {
      localStorage.removeItem("auth_token");
      this.user = null;
      location.href = "/login";
    },
  },
});
