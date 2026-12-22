// ============================================================
// siteService.js — Save a generated website to the database
//
// After the builder produces a website, this sends it to POST /api/sites
// so the record lives in MongoDB alongside the templates.
//
// IT IS BEST-EFFORT ON PURPOSE:
// The browser's localStorage is still the source the manager dashboard
// reads, and the demo must work with the API switched off. So a failure
// here is logged and ignored, never shown as an error to the user.
// ============================================================

import { API_BASE, fetchWithTimeout } from "./apiClient";

/**
 * Save one generated website.
 *
 * Returns { saved: true, site } or { saved: false, error }.
 * Never throws: the caller does not need a try/catch around it.
 */
export async function saveSite({ ownerId, ownerName, websiteContent, apifyData, template }) {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/api/sites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ownerId,
        ownerName,
        websiteContent,
        apifyData,
        businessName: websiteContent?.businessName || apifyData?.title || "",
        templateId: template?.id || null,
        templateSlug: template?.slug || null,
        templateName: template?.name || null,
      }),
    });

    if (!response.ok) {
      throw new Error(`API answered HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log("💾 Website saved to the database:", data.site?.id);
    return { saved: true, site: data.site };
  } catch (error) {
    // Expected whenever the API is not running. localStorage already has
    // the website, so nothing is lost.
    console.warn("⚠️ Could not save the website to the API (kept in localStorage):", error.message);
    return { saved: false, error: error.message };
  }
}

/**
 * List the sites this owner has built, newest first.
 * Returns [] when the API is unreachable.
 */
export async function listSites(ownerId) {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE}/api/sites?ownerId=${encodeURIComponent(ownerId)}`
    );
    if (!response.ok) throw new Error(`API answered HTTP ${response.status}`);

    const data = await response.json();
    return Array.isArray(data.sites) ? data.sites : [];
  } catch (error) {
    console.warn("⚠️ Could not load saved sites:", error.message);
    return [];
  }
}
