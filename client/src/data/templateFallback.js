// ============================================================
// templateFallback.js — The bundled copy of the templates
//
// WHY THIS FILE EXISTS:
// The gallery normally reads templates from the API, which reads them
// from MongoDB. But a demo must never show a blank screen: if the API
// is not running (or the laptop has no internet), the app falls back
// to this bundle and SAYS SO in the UI.
//
// The JSON below is the same shared/templates.json file the seed
// script writes into Atlas, imported at build time. One source of
// truth, two delivery paths.
// ============================================================

// "@shared" is an alias for the repo-root shared/ folder (see vite.config.js).
import templateData from "@shared/templates.json";

/**
 * The bundled templates, shaped exactly like the API's response so
 * the rest of the app cannot tell the difference (except by `source`).
 */
export const LOCAL_TEMPLATES = templateData.map((template) => ({
  ...template,
  // Local templates have no Mongo _id, so we give them a stable fake id.
  id: `local-${template.slug}`,
  source: "local",
}));

/**
 * Find one bundled template by id or slug. Used by the preview page
 * and by the builder when the API is down.
 */
export function findLocalTemplate(idOrSlug) {
  if (!idOrSlug) return null;
  return (
    LOCAL_TEMPLATES.find(
      (template) => template.id === idOrSlug || template.slug === idOrSlug
    ) || null
  );
}
