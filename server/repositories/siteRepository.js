// ============================================================
// server/repositories/siteRepository.js — the generated-sites data layer
//
// Same rule as the template repository: this is the only module that
// queries the sites collection. Routes call these functions.
// ============================================================

import Site from "../models/Site.js";

/**
 * Save a generated website.
 *
 * Input is loose JSON from the builder, so we pick the fields we trust
 * instead of storing whatever arrives.
 */
export async function createSite(payload = {}) {
  const businessName =
    payload.businessName ||
    payload.websiteContent?.businessName ||
    payload.apifyData?.title ||
    "";

  if (!businessName) {
    const error = new Error("businessName is required");
    error.statusCode = 400;
    throw error;
  }

  if (!payload.websiteContent) {
    const error = new Error("websiteContent is required");
    error.statusCode = 400;
    throw error;
  }

  if (!payload.ownerId) {
    const error = new Error("ownerId is required");
    error.statusCode = 400;
    throw error;
  }

  return Site.create({
    ownerId: String(payload.ownerId),
    ownerName: payload.ownerName ? String(payload.ownerName) : "",
    businessName: String(businessName),
    templateId: payload.templateId ? String(payload.templateId) : null,
    templateSlug: payload.templateSlug ? String(payload.templateSlug) : null,
    templateName: payload.templateName ? String(payload.templateName) : null,
    websiteContent: payload.websiteContent,
    apifyData: payload.apifyData || null,
  });
}

/**
 * Every site built by one owner, newest first (without the heavy fields).
 */
export async function listSitesByOwner(ownerId) {
  return Site.find({ ownerId: String(ownerId) })
    .sort({ createdAt: -1 })
    .select("-websiteContent -apifyData")
    .lean();
}

/**
 * One site in full, including the render inputs.
 */
export async function getSiteById(id) {
  return Site.findById(id);
}

/**
 * How many sites are stored (used by the health check).
 */
export async function countSites() {
  return Site.countDocuments();
}
