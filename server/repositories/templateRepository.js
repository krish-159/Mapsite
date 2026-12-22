// ============================================================
// server/repositories/templateRepository.js — the templates data layer
//
// THIS IS THE ONLY MODULE THAT TOUCHES THE TEMPLATE COLLECTION.
// Routes call these functions; they never build queries themselves.
//
// WHY: the database engine is still an open decision. When the choice is
// settled, only this file (and its sibling siteRepository.js) should need
// rewriting. The routes, the seed script and the frontend stay the same.
//
// Every function here speaks plain objects in and plain objects out.
// ============================================================

import Template from "../models/Template.js";
import { normalizeTemplateInput } from "../lib/normalizeTemplate.js";

// Mongo ObjectIds are 24 hex characters. Anything else is a slug.
const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

/**
 * A Mongoose subdocument -> a plain object, so it can be spread.
 */
function plain(subdoc) {
  if (!subdoc) return {};
  return typeof subdoc.toObject === "function" ? subdoc.toObject() : { ...subdoc };
}

/**
 * Every active template, oldest first (so the seed order is the gallery order).
 * Options: { includeInactive, category }
 */
export async function listTemplates(options = {}) {
  const filter = {};

  if (!options.includeInactive) filter.isActive = true;
  if (options.category) filter.category = options.category;

  return Template.find(filter).sort({ createdAt: 1 }).lean();
}

/**
 * One template by Mongo id OR by slug. Returns null when nothing matches.
 */
export async function getTemplateByIdOrSlug(idOrSlug) {
  if (!idOrSlug) return null;

  if (OBJECT_ID.test(idOrSlug)) {
    const byId = await Template.findById(idOrSlug);
    if (byId) return byId;
  }

  return Template.findOne({ slug: String(idOrSlug).toLowerCase() });
}

/**
 * Create a template from loose JSON. Throws a 400-tagged error when the
 * payload is unusable, and lets a duplicate slug bubble up as Mongo's 11000.
 */
export async function createTemplate(payload) {
  const normalized = normalizeTemplateInput(payload);
  return Template.create(normalized);
}

/**
 * Partial update: the incoming fields are merged over the stored document,
 * then the whole thing is validated again.
 */
export async function updateTemplate(idOrSlug, changes) {
  const existing = await getTemplateByIdOrSlug(idOrSlug);
  if (!existing) return null;

  const merged = normalizeTemplateInput({
    ...existing.toObject(),
    ...changes,
    palette: { ...plain(existing.palette), ...(changes.palette || {}) },
    layout: { ...plain(existing.layout), ...(changes.layout || {}) },
  });

  Object.assign(existing, merged);
  await existing.save();

  return existing;
}

/**
 * Insert or update by slug. This is what the seed script uses, so running
 * it twice updates the five starter templates instead of duplicating them.
 */
export async function upsertTemplateBySlug(payload) {
  const normalized = normalizeTemplateInput(payload);
  const existing = await Template.findOne({ slug: normalized.slug });

  if (existing) {
    Object.assign(existing, normalized);
    await existing.save();
    return { template: existing, created: false };
  }

  const created = await Template.create(normalized);
  return { template: created, created: true };
}

/**
 * Delete by id or slug. Returns the deleted document, or null.
 */
export async function deleteTemplate(idOrSlug) {
  const existing = await getTemplateByIdOrSlug(idOrSlug);
  if (!existing) return null;

  await existing.deleteOne();
  return existing;
}

/**
 * How many templates are stored (used by the health check).
 */
export async function countTemplates() {
  return Template.countDocuments();
}

/**
 * The distinct category names in use.
 */
export async function listCategories() {
  return Template.distinct("category", { isActive: true });
}
