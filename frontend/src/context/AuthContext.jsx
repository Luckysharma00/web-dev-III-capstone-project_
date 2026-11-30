import { createContext, useContext, useEffect, useState } from "react";
import { api, setAccessToken } from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/auth/refresh", { method: "POST" }).then(data => { setAccessToken(data.accessToken); setUser(data.user); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);
  async function login(email, password) {
    const data = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    setAccessToken(data.accessToken); setUser(data.user);
  }
  async function register(name, email, password) {
    const data = await api("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
    setAccessToken(data.accessToken); setUser(data.user);
  }
  async function logout() {
    try { await api("/auth/logout", { method: "POST" }); } finally { setAccessToken(null); setUser(null); }
  }
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
