// ============================================================
// geminiConfig.js — the one place the Gemini model name lives
//
// WHY THIS FILE EXISTS:
// The model names Google serves change, and old ones get shut down
// (gemini-2.0-flash and gemini-2.5-flash both stopped accepting new
// users). Pinning the name in two service files meant two edits every
// time that happened, so the name lives here and both services import it.
//
// Default: gemini-3.5-flash-lite — the model Google's own error message
// points new projects at, and the one verified to work with this project's
// key in JSON mode (see README, section 5).
//
// Override without touching code by setting VITE_GEMINI_MODEL in client/.env.
// ============================================================

const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : process.env;

export const GEMINI_MODEL = env.VITE_GEMINI_MODEL || "gemini-3.5-flash-lite";

/**
 * Read the text out of a generateContent response.
 *
 * The SDK changed shape: in older versions `response.text` was a method
 * (`response.text()`), in current versions it is a getter that returns the
 * string. Calling it as a function now throws "response.text is not a
 * function", which silently dropped every generated website to the fallback
 * content. This handles both so an SDK upgrade cannot break the AI step again.
 */
export function readResponseText(response) {
  if (!response) return "";
  if (typeof response.text === "function") return response.text() || "";
  return response.text || "";
}
