const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
let accessToken = null;
export const setAccessToken = token => { accessToken = token; };
export async function api(path, options = {}) {
  const request = async () => fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...(options.headers || {}) },
    credentials: "include"
  });
  let response = await request();
  if (response.status === 401 && !path.startsWith("/auth/")) {
    const refreshed = await fetch(`${API}/auth/refresh`, { method: "POST", credentials: "include" });
    if (refreshed.ok) {
      const data = await refreshed.json(); setAccessToken(data.accessToken);
      response = await request();
    }
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
export { API };
