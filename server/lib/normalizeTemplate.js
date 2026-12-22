// ============================================================
// server/lib/normalizeTemplate.js — Clean up incoming template data
//
// The POST and PUT endpoints accept JSON from anywhere (Postman,
// a script, the future admin screen). This file turns that loose
// JSON into the exact shape the Mongoose model expects, so the API
// answers with a helpful 400 instead of a Mongoose stack trace.
// ============================================================

import { SECTION_KEYS } from "../models/Template.js";

// The default section order a template gets when the caller does not
// send one. Same order the original hardcoded website used.
const DEFAULT_SECTIONS = ["hero", "about", "services", "gallery", "reviews", "hours", "contact"];

/**
 * Turn "Midnight Luxe!" into "midnight-luxe".
 */
export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Build a payload the Template model will accept.
 * Throws an Error with a human message when something required is missing.
 */
export function normalizeTemplateInput(body = {}) {
  const errors = [];

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) errors.push("name is required");

  const category = typeof body.category === "string" ? body.category.trim() : "";
  if (!category) errors.push("category is required");

  const palette = body.palette || {};
  if (!palette.primary) errors.push("palette.primary is required");
  if (!palette.secondary) errors.push("palette.secondary is required");

  if (errors.length > 0) {
    const error = new Error(errors.join(", "));
    error.statusCode = 400;
    throw error;
  }

  // Sections: accept either a list of objects or a list of plain keys.
  let sections = body.sections;
  if (!Array.isArray(sections) || sections.length === 0) {
    sections = DEFAULT_SECTIONS.map((key) => ({ key, title: null, subtitle: null, enabled: true }));
  } else {
    sections = sections.map((section, index) => {
      const raw = typeof section === "string" ? { key: section } : section || {};
      const key = String(raw.key || "").trim().toLowerCase();
      if (!SECTION_KEYS.includes(key)) {
        const error = new Error(
          `sections[${index}].key "${raw.key}" is not one of: ${SECTION_KEYS.join(", ")}`
        );
        error.statusCode = 400;
        throw error;
      }
      return {
        key,
        title: raw.title ? String(raw.title).trim() : null,
        subtitle: raw.subtitle ? String(raw.subtitle).trim() : null,
        enabled: raw.enabled !== false,
      };
    });
  }

  return {
    name,
    slug: slugify(body.slug || name),
    category,
    description: body.description ? String(body.description).trim() : "",
    palette: {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent || "#FFFFFF",
      background: palette.background || "#FFFFFF",
      surface: palette.surface || "#F7F7F7",
      text: palette.text || "#111111",
      muted: palette.muted || "#666666",
    },
    layout: {
      heroStyle: body.layout?.heroStyle || "split",
      navStyle: body.layout?.navStyle || "classic",
      serviceStyle: body.layout?.serviceStyle || "cards",
      galleryStyle: body.layout?.galleryStyle || "grid",
      radius: body.layout?.radius || "10px",
      density: body.layout?.density || "cozy",
      headingFont: body.layout?.headingFont || "Georgia, serif",
      bodyFont: body.layout?.bodyFont || "system-ui, sans-serif",
    },
    sections,
    previewImage: body.previewImage ? String(body.previewImage).trim() : "",
    tags: Array.isArray(body.tags) ? body.tags.map((tag) => String(tag).trim()).filter(Boolean) : [],
    isActive: body.isActive !== false,
  };
}
