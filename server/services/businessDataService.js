// ============================================================
// businessDataService.js — Google Maps business data (SERVER SIDE)
//
// This is the same pipeline the browser used to run, moved behind the API
// so the Apify token stays in server/.env instead of being compiled into
// the JavaScript the public downloads:
//   1. Apify Google Maps Scraper (real structured data)
//   2. Gemini + Google Search (fallback when Apify fails or is blocked)
//   3. Mock data (last resort for a demo)
//
// PIPELINE (in order of priority):
//   1. Try Apify Google Maps Scraper (real structured data)
//   2. If Apify fails → use Gemini + Google Search (reliable fallback)
//   3. If both fail → use mock data (viva safety net)
//
// WHY TWO APPROACHES?
//   Apify is ideal (photos, reviews, structured data) but can be
//   blocked by CORS or be slow from a browser. Gemini search is
//   a reliable fallback that uses our already-working API key.
// ============================================================

import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL, readResponseText } from "./geminiConfig.js";

// Keys are read from server/.env only. This module runs on the server, so the
// Apify token and the Gemini key never reach the browser or the bundle.
const APIFY_TOKEN = process.env.APIFY_TOKEN || "";
const GEMINI_KEY = process.env.GEMINI_KEY || "";

const ACTOR_ID = "compass~crawler-google-places";
const BASE_URL = "https://api.apify.com/v2";

// ============================================================
// MOCK DATA — last resort fallback
// ============================================================
const MOCK_APIFY_RESPONSE = {
  // Marks this object as demo data so the preview can say so on screen.
  __demoFallback: true,
  title: "Spice Garden Restaurant",
  subTitle: "North Indian Restaurant",
  description: "Authentic North Indian cuisine in the heart of Andheri. Famous for our signature butter chicken, dal makhani, and hand-crafted breads from the tandoor. Family dining since 2008.",
  price: "₹₹",
  totalScore: 4.5,
  reviewsCount: 1248,
  phone: "+91 98765 43210",
  address: "Shop 4, Lokhandwala Complex, Andheri West, Mumbai, Maharashtra 400053",
  city: "Mumbai",
  state: "Maharashtra",
  countryCode: "IN",
  categories: ["North Indian Restaurant", "Family Restaurant", "Vegetarian Friendly"],
  openingHours: [
    { day: "Monday", hours: "11:00 AM – 11:00 PM" },
    { day: "Tuesday", hours: "11:00 AM – 11:00 PM" },
    { day: "Wednesday", hours: "11:00 AM – 11:00 PM" },
    { day: "Thursday", hours: "11:00 AM – 11:00 PM" },
    { day: "Friday", hours: "11:00 AM – 11:30 PM" },
    { day: "Saturday", hours: "11:00 AM – 11:30 PM" },
    { day: "Sunday", hours: "12:00 PM – 11:00 PM" },
  ],
  imageUrls: [
    "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800",
    "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800",
    "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800",
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800",
  ],
  videoUrls: [],
  reviews: [
    { name: "Priya Sharma", stars: 5, text: "Absolutely the best butter chicken in Mumbai! The ambiance is cozy and staff is super friendly.", publishedAtDate: "2024-11-15" },
    { name: "Rohit Mehra", stars: 4, text: "Great food and quick service. Dal makhani and garlic naan are outstanding.", publishedAtDate: "2024-10-22" },
    { name: "Ananya Gupta", stars: 5, text: "Perfect family restaurant! Celebrated my parents' anniversary here. The paneer dishes are divine.", publishedAtDate: "2024-09-30" },
    { name: "Vikram Singh", stars: 4, text: "Consistent quality over many visits. Tandoori platter is a must-try.", publishedAtDate: "2024-08-18" },
  ],
  additionalInfo: {
    amenities: ["Dine-in", "Takeaway", "Home Delivery", "Parking Available"],
    payments: ["Cash", "Cards Accepted", "UPI"],
  },
};

// ============================================================
// MAIN EXPORT: fetchBusinessData
// ============================================================
export async function fetchBusinessData(googleMapsUrl, onStatusUpdate) {
  const update = onStatusUpdate || (() => {});

  // Why the live paths failed, so the API can say it instead of only
  // "unavailable". Empty string means that path was not the problem.
  const diagnostics = { apify: null, geminiSearch: null };

  // ---- ATTEMPT 1: Apify Google Maps Scraper ----
  try {
    update("🔍 Connecting to Google Maps scraper (Apify)...");
    console.log("▶️ [Apify] Starting run for:", googleMapsUrl);

    const runId = await startApifyRun(googleMapsUrl);
    console.log("✅ [Apify] Run started:", runId);

    update("⏳ Scraping Google Maps profile... (~30s)");
    const datasetId = await pollUntilComplete(runId, update);

    update("📦 Fetching scraped data...");
    const results = await fetchDatasetItems(datasetId);

    if (results && results.length > 0 && results[0].title) {
      console.log("🎯 [Apify] SUCCESS — got data for:", results[0].title);
      return results[0];
    }
    throw new Error("Apify returned empty dataset");

  } catch (apifyError) {
    diagnostics.apify = apifyError.message;
    console.warn("⚠️ [Apify] Failed:", apifyError.message);
    console.log("🔄 Switching to Gemini Search fallback...");
  }

  // ---- ATTEMPT 2: Gemini + Google Search ----
  try {
    update("🤖 Gemini is searching for your business online...");
    const geminiData = await fetchViaGeminiSearch(googleMapsUrl, update);
    if (geminiData && geminiData.title) {
      console.log("🎯 [Gemini Search] SUCCESS — got data for:", geminiData.title);
      return { ...geminiData, __source: "gemini-search" };
    }
    throw new Error("Gemini search returned no usable data");
  } catch (geminiError) {
    diagnostics.geminiSearch = geminiError.message;
    console.warn("⚠️ [Gemini Search] Failed:", geminiError.message);
  }

  // ---- ATTEMPT 3: Mock data ----
  console.warn("🎭 All methods failed — using mock data as last resort");
  update("⚠️ Using demo data (live scraping unavailable)...");
  await sleep(1000);
  return { ...MOCK_APIFY_RESPONSE, __demoFallback: true, __diagnostics: diagnostics };
}

// ============================================================
// GEMINI SEARCH FALLBACK
// Uses Gemini's built-in Google Search tool to find real
// business information from the Maps URL, then structures
// it into the same format as Apify would return.
// ============================================================
async function fetchViaGeminiSearch(googleMapsUrl, update) {
  // No key means no Gemini search. Fail fast so fetchBusinessData() moves
  // on to the mock data instead of throwing an unclear SDK error.
  if (!GEMINI_KEY) {
    throw new Error("No Gemini API key configured (GEMINI_KEY)");
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_KEY });

  // ---- Step A: Extract business name from the URL ----
  // Google Maps URLs contain the business name like:
  // /maps/place/DENTACURE+DENTAL+CLINIC/@...
  let businessHint = "";
  try {
    const match = googleMapsUrl.match(/\/maps\/place\/([^/@]+)/);
    if (match) {
      businessHint = decodeURIComponent(match[1].replace(/\+/g, " "));
    }
  } catch (_) {}

  const searchTarget = businessHint || googleMapsUrl;
  update(`🔍 Searching for "${searchTarget}" on Google...`);

  // ---- Step B: Use Gemini with Google Search to find business info ----
  const searchPrompt = `You are a business researcher. Search for information about this business from Google Maps.

Google Maps URL: ${googleMapsUrl}
Business hint from URL: "${searchTarget}"

Search for this business online and gather ALL available information including:
- Full business name
- Type/category of business
- Description/about
- Phone number
- Full address
- Google rating and number of reviews
- Opening hours for each day
- Any customer reviews
- Services offered

Be thorough and specific. Provide everything you find.`;

  const searchResponse = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: searchPrompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const businessInfo = readResponseText(searchResponse);
  console.log("[Gemini Search] Got business info:", (businessInfo || "").substring(0, 200));

  if (!businessInfo || businessInfo.length < 50) {
    throw new Error("Gemini search returned insufficient data");
  }

  update("🧠 Structuring business data...");

  // ---- Step C: Structure the text into our data schema ----
  const structureResponse = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Convert the following business research into a structured JSON object.

Research data:
${businessInfo}

Return ONLY a valid JSON object with this exact structure. Use null for any field you don't have data for:

{
  "title": "Full business name",
  "subTitle": "Type of business (e.g. Dental Clinic, Restaurant)",
  "description": "2-3 sentence description of the business",
  "phone": "phone number as string or null",
  "address": "Full street address or null",
  "city": "City name or null",
  "state": "State name or null",
  "totalScore": rating as a number like 4.5 or null,
  "reviewsCount": total review count as integer or null,
  "categories": ["category1", "category2"],
  "openingHours": [
    {"day": "Monday", "hours": "10:00 AM - 6:00 PM"},
    {"day": "Tuesday", "hours": "10:00 AM - 6:00 PM"}
  ],
  "reviews": [
    {"name": "Reviewer Name", "stars": 5, "text": "Review text", "publishedAtDate": "2024-01-01"}
  ],
  "imageUrls": [],
  "videoUrls": [],
  "additionalInfo": {
    "amenities": ["Amenity 1", "Amenity 2"],
    "payments": ["Cash", "Cards"]
  }
}`,
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = readResponseText(structureResponse);
  const cleanText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
  const structured = JSON.parse(cleanText);

  // Make sure we got a real business name, not empty
  if (!structured.title || structured.title === "null") {
    throw new Error("Could not identify business from URL");
  }

  return structured;
}

// ============================================================
// APIFY HELPERS: Start → Poll → Fetch
// ============================================================
async function startApifyRun(googleMapsUrl) {
  const url = `${BASE_URL}/acts/${ACTOR_ID}/runs?token=${APIFY_TOKEN}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      startUrls: [{ url: googleMapsUrl }],
      maxCrawledPlacesPerSearch: 1,
      language: "en",
      maxReviews: 5,
      maxImages: 12,
      maxVideos: 2,
    }),
  });
  if (!response.ok) {
    // Apify puts the reason in the body ("Invalid token", "monthly usage
    // limit reached", ...). Without it a 401 and a 402 look the same.
    let detail = "";
    try {
      detail = (await response.text()).replace(/\s+/g, " ").slice(0, 300);
    } catch (_) {
      /* body unreadable; the status is still useful */
    }
    throw new Error(`Apify start failed: HTTP ${response.status}${detail ? ` - ${detail}` : ""}`);
  }
  const json = await response.json();
  const runId = json?.data?.id;
  if (!runId) throw new Error("No runId returned from Apify");
  return runId;
}

async function pollUntilComplete(runId, onStatusUpdate) {
  // 60 × 5s = 5 minutes. The actor regularly needs 1-3 minutes for a single
  // place, and the old 2-minute cap turned normal runs into demo data.
  const MAX_POLLS = 60;
  for (let i = 0; i < MAX_POLLS; i++) {
    await sleep(5000);
    const elapsed = (i + 1) * 5;
    onStatusUpdate(`⏳ Scraping Google Maps... ${elapsed}s`);

    const response = await fetch(`${BASE_URL}/actor-runs/${runId}?token=${APIFY_TOKEN}`);
    if (!response.ok) throw new Error(`Apify poll failed: HTTP ${response.status}`);

    const json = await response.json();
    const status = json?.data?.status;
    console.log(`[Apify] Poll ${i + 1}: ${status}`);

    if (status === "SUCCEEDED") return json?.data?.defaultDatasetId;
    if (["FAILED", "ABORTED", "TIMED-OUT"].includes(status)) {
      throw new Error(`Apify run ended with: ${status}`);
    }
  }
  throw new Error("Apify run timed out");
}

async function fetchDatasetItems(datasetId) {
  const url = `${BASE_URL}/datasets/${datasetId}/items?token=${APIFY_TOKEN}&format=json&clean=true`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Dataset fetch failed: HTTP ${response.status}`);
  return await response.json();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
