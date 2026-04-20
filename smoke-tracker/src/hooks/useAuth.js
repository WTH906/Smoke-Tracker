import { useState, useCallback } from "react";

const STORAGE_KEY = "fadeout_username";

export function useAuth() {
  const [username, setUsername] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) || null; }
    catch { return null; }
  });

  const login = useCallback((name) => {
    const clean = name.trim().toLowerCase();
    if (!clean) return;
    try { localStorage.setItem(STORAGE_KEY, clean); }
    catch { /* localStorage unavailable */ }
    setUsername(clean);
  }, []);

  const logout = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); }
    catch { /* */ }
    setUsername(null);
  }, []);

  return { username, login, logout };
}
