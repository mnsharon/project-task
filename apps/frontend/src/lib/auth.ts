import { setAuth } from "./api";

// Use simple, consistent keys
const ACCESS_KEY = "access";
const REFRESH_KEY = "refresh";

export function saveTokens(access: string, refresh?: string) {
  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  setAuth(access); // prime axios default header too
}

export function getAccess(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  setAuth(undefined); // <-- don't pass null to header setter
}

// Call this once at app start (e.g., in App.tsx useEffect)
export function setAuthOnLoad() {
  const t = getAccess();
  setAuth(t ?? undefined);
}
