const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function request(endpoint, { method = "GET", body, token } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const authApi = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
};

export const runsApi = {
  list: (token) => request("/runs", { token }),
  create: (payload, token) => request("/runs", { method: "POST", body: payload, token }),
  update: (id, payload, token) =>
    request(`/runs/${id}`, { method: "PUT", body: payload, token }),
  remove: (id, token) => request(`/runs/${id}`, { method: "DELETE", token }),
};

export const goalsApi = {
  list: (token) => request("/goals", { token }),
  create: (payload, token) => request("/goals", { method: "POST", body: payload, token }),
  update: (id, payload, token) =>
    request(`/goals/${id}`, { method: "PUT", body: payload, token }),
  remove: (id, token) => request(`/goals/${id}`, { method: "DELETE", token }),
};