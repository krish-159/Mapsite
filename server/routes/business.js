// ============================================================
// server/routes/business.js — the AI + scraping endpoints
//
//   POST /api/scrape    { mapsUrl }  ->  { source, business, steps }
//   POST /api/generate  { business } ->  { source, content }
//
// WHY THESE EXIST:
// The Apify token can spend credits and the Gemini key is billable, so neither
// may sit in the browser bundle. Vite inlines every VITE_* variable into the
// JavaScript it ships, which means a key used in the client is a public key.
// Both calls now run here, where the keys live in server/.env.
// ============================================================

import { Router } from "express";
import { fetchBusinessData } from "../services/businessDataService.js";
import { generateWebsiteContent } from "../services/websiteContentService.js";

const router = Router();

// The Apify actor can take a couple of minutes on a cold run. The client waits
// for this request, so keep the response open long enough for that.
const SCRAPE_TIMEOUT_MS = 6 * 60 * 1000;

// ------------------------------------------------------------
// POST /api/scrape
// body: { mapsUrl: "https://www.google.com/maps/place/..." }
// ------------------------------------------------------------
router.post("/scrape", async (req, res, next) => {
  try {
    const mapsUrl = String(req.body?.mapsUrl || "").trim();

    if (!mapsUrl) {
      return res.status(400).json({ error: "mapsUrl is required" });
    }

    // The same validation the form does, repeated here because the API is
    // public and must not be talked into fetching arbitrary URLs.
    if (!/^https:\/\/(www\.)?google\.[a-z.]+\/maps\//i.test(mapsUrl)) {
      return res.status(400).json({ error: "mapsUrl must be a full Google Maps place URL" });
    }

    const steps = [];
    const onStatus = (message) => {
      steps.push(message);
      console.log("   scrape:", message);
    };

    // The service has its own timeouts (5 minutes of polling), so this guard
    // only catches a genuinely stuck request.
    const timer = setTimeout(() => {
      console.warn("⚠️ scrape exceeded the route budget");
    }, SCRAPE_TIMEOUT_MS);

    const business = await fetchBusinessData(mapsUrl, onStatus);
    clearTimeout(timer);

    const source = business?.__demoFallback
      ? "mock"
      : business?.__source === "gemini-search"
        ? "gemini-search"
        : "apify";

    res.json({ source, business, steps });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// POST /api/generate
// body: { business: { ...apify fields... } }
// ------------------------------------------------------------
router.post("/generate", async (req, res, next) => {
  try {
    const business = req.body?.business;

    if (!business || typeof business !== "object" || !business.title) {
      return res.status(400).json({ error: "business with a title is required" });
    }

    const content = await generateWebsiteContent(business);

    // The service returns its own fallback content when Gemini is unavailable;
    // it marks it so the client can say so if it wants to.
    const source = content?.__fallback ? "fallback" : "gemini";

    res.json({ source, content });
  } catch (error) {
    next(error);
  }
});

export default router;
