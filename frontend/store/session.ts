const SESSION_STORAGE_KEY = "sbg_session_key";
const AUTH_TOKEN_KEY = "sbg_auth_token";

export function getSessionKey(): string {
  if (typeof window === "undefined") return "ssr-session";
  let key = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!key) {
    key =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `sbg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, key);
  }
  return key;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  else window.localStorage.removeItem(AUTH_TOKEN_KEY);
}
