// ============================================================
// apiClient.js — the shared frontend -> API plumbing
//
// Both templateService and siteService talk to the same backend, so the
// base URL and the timeout live here once. In development VITE_API_URL is
// empty and the Vite proxy forwards /api to http://localhost:5000.
// ============================================================

const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : process.env;

// "" means "same origin" — the Vite proxy handles it in development.
export const API_BASE = String(env.VITE_API_URL || "").replace(/\/$/, "");

// How long we wait for the API before treating it as unavailable. Long
// enough for a cold Atlas connection, short enough that no screen hangs.
export const REQUEST_TIMEOUT_MS = 6000;

/**
 * fetch with a timeout, so a hanging API never hangs the UI.
 */
export async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
