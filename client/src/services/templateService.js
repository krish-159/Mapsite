// ============================================================
// templateService.js — Reads templates from the database API
//
// THE FLOW:
//   1. Ask the API for the template list (GET /api/templates)
//   2. If that works → source: "api" (the data came from MongoDB)
//   3. If it fails, times out, or returns nothing →
//      source: "local" and we use the bundled JSON instead
//
// The caller always gets the same shape back, plus `source` and a
// `message` it can show in the UI, so the user is never misled about
// where the templates came from.
// ============================================================

import { LOCAL_TEMPLATES, findLocalTemplate } from "../data/templateFallback";
import { API_BASE, fetchWithTimeout } from "./apiClient";

// A cold start on free hosting can take a while: the API has to boot before
// it answers. So the list request gets a generous timeout and one retry,
// with a status the UI can show instead of looking broken.
const LIST_TIMEOUT_MS = 25000;
const DETAIL_TIMEOUT_MS = 10000;
const RETRY_DELAY_MS = 2000;

const COLD_START_HINT =
  "The API runs on free hosting, so it can take up to a minute to wake up after a quiet spell. Reload in a moment and it should load from the database.";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fill in the pieces the UI relies on, so an old document in the
 * database cannot crash the renderer.
 */
function normalizeTemplate(template, source) {
  const palette = template.palette || {};
  const layout = template.layout || {};

  return {
    id: template.id || template._id || template.slug,
    slug: template.slug,
    name: template.name,
    category: template.category || "General",
    description: template.description || "",
    palette: {
      primary: palette.primary || "#111111",
      secondary: palette.secondary || "#444444",
      accent: palette.accent || "#FFFFFF",
      background: palette.background || "#FFFFFF",
      surface: palette.surface || "#F7F7F7",
      text: palette.text || "#111111",
      muted: palette.muted || "#666666",
    },
    layout: {
      heroStyle: layout.heroStyle || "split",
      navStyle: layout.navStyle || "classic",
      serviceStyle: layout.serviceStyle || "cards",
      galleryStyle: layout.galleryStyle || "grid",
      radius: layout.radius || "10px",
      density: layout.density || "cozy",
      headingFont: layout.headingFont || "Georgia, serif",
      bodyFont: layout.bodyFont || "system-ui, sans-serif",
    },
    sections: Array.isArray(template.sections) ? template.sections : [],
    previewImage: template.previewImage || "",
    tags: Array.isArray(template.tags) ? template.tags : [],
    source,
  };
}

/**
 * Load every active template.
 *
 * Returns { templates, source, message, error, attempts }.
 *   source "api"   → the list came from MongoDB through the API
 *   source "local" → the API never answered, we used the bundle
 *
 * onStatus receives "loading" then, if the first attempt failed,
 * "retrying" — so the gallery can say what is happening.
 */
export async function loadTemplates({ onStatus = () => {} } = {}) {
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      onStatus(attempt === 1 ? "loading" : "retrying");

      const response = await fetchWithTimeout(`${API_BASE}/api/templates`, {}, LIST_TIMEOUT_MS);

      if (!response.ok) {
        throw new Error(`API answered HTTP ${response.status}`);
      }

      const data = await response.json();
      const list = Array.isArray(data.templates) ? data.templates : [];

      if (list.length === 0) {
        throw new Error("API returned no templates");
      }

      return {
        templates: list.map((template) => normalizeTemplate(template, "api")),
        source: "api",
        message: `${list.length} templates loaded from the database (${data.database || "mapsite"}).`,
        error: null,
        attempts: attempt,
      };
    } catch (error) {
      lastError = error;
      console.warn(`⚠️ Template API attempt ${attempt} failed:`, error.message);

      // One retry, because a sleeping free-tier API needs time to wake.
      if (attempt === 1) {
        await sleep(RETRY_DELAY_MS);
      }
    }
  }

  // Both attempts failed: fall back to the bundled copy and say so plainly.
  return {
    templates: LOCAL_TEMPLATES.map((template) => normalizeTemplate(template, "local")),
    source: "local",
    message: `Showing local templates — the template API did not answer (${lastError?.message || "no response"}). These are the copies bundled with the app, not the ones in the database. ${COLD_START_HINT}`,
    error: lastError?.message || "no response",
    attempts: 2,
  };
}

/**
 * Load one template by Mongo id or slug.
 * Falls back to the bundle the same way loadTemplates does.
 */
export async function loadTemplate(idOrSlug) {
  if (!idOrSlug) return { template: null, source: "none", message: "" };

  try {
    const response = await fetchWithTimeout(
      `${API_BASE}/api/templates/${encodeURIComponent(idOrSlug)}`,
      {},
      DETAIL_TIMEOUT_MS
    );

    if (!response.ok) {
      throw new Error(`API answered HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.template) throw new Error("API returned no template");

    return {
      template: normalizeTemplate(data.template, "api"),
      source: "api",
      message: "Template loaded from the database.",
    };
  } catch (error) {
    const local = findLocalTemplate(idOrSlug);
    console.warn("⚠️ Template API unavailable, using the bundled copy:", error.message);

    return {
      template: local ? normalizeTemplate(local, "local") : null,
      source: "local",
      message: local
        ? `Showing a local template — the template API is unreachable (${error.message}).`
        : "Template not found and the template API is unreachable.",
    };
  }
}
