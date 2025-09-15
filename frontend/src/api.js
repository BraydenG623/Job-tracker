// src/api.js


const API_BASE = import.meta.env.VITE_API_BASE || "/api";

/** Build a query string from an object (skips empty/undefined). */
function qs(params = {}) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).length) u.append(k, v);
  }
  const s = u.toString();
  return s ? `?${s}` : "";
}

/** Parse response JSON safely (handles 204/no body). */
async function parseJSON(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/** Throw helpful Errors by reading `{ message }` JSON if present. */
async function throwIfNotOk(res) {
  if (res.ok) return res;
  let msg = res.statusText || "Request failed";
  try {
    const data = await res.clone().json();
    if (data?.message) msg = data.message;
  } catch { /* ignore */ }
  const err = new Error(msg);
  err.status = res.status;
  throw err;
}

/**
 * Base request helper
 * - includes credentials (cookies) by default
 * - auto-JSON body + header
 * - unified error handling
 */
async function request(path, { method = "GET", body, headers, ...opts } = {}) {
  const init = {
    method,
    credentials: "include", // send/receive auth cookie
    headers: { ...headers },
    ...opts,
  };

  if (body !== undefined) {
    // allow passing plain objects; stringify automatically
    if (!(body instanceof FormData) && typeof body !== "string") {
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    } else {
      init.body = body;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, init);
  await throwIfNotOk(res);
  return parseJSON(res);
}

/* ============================
   Public API
   ============================ */

export const auth = {
  me:       () => request("/auth/me").catch(() => null), // returns user or null
  login:    (email, password) => request("/auth/login",    { method: "POST", body: { email, password } }),
  register: (email, password) => request("/auth/register", { method: "POST", body: { email, password } }),
  logout:   () => request("/auth/logout", { method: "POST" }),
};

export const jobsApi = {
  list:   ({ status } = {}) => request(`/jobs${qs({ status })}`),
  create: (data)              => request("/jobs",            { method: "POST", body: data }),
  update: (id, patch)         => request(`/jobs/${id}`,      { method: "PUT",  body: patch }),
  remove: (id)                => request(`/jobs/${id}`,      { method: "DELETE" }),
};
