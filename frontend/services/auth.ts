import { apiClient } from "@/lib/axios";
import { setAuthToken } from "@/store/session";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export const authService = {
  async login(username: string, password: string): Promise<{ token: string; user: AuthUser }> {
    const { data } = await apiClient.post<{ token: string; user: AuthUser }>(
      "/auth/login/",
      { username, password }
    );
    setAuthToken(data.token);
    return data;
  },

  async register(payload: {
    username: string;
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const { data } = await apiClient.post<{ token: string; user: AuthUser }>(
      "/auth/register/",
      payload
    );
    setAuthToken(data.token);
    return data;
  },

  logout(): void {
    setAuthToken(null);
  },
};
