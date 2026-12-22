// ============================================================
// apifyService.js — ask OUR API for the business data
//
// WHAT CHANGED AND WHY:
// This used to call Apify directly from the browser, with the token compiled
// into the JavaScript. Vite inlines every VITE_* variable at build time, so
// that token was public on any deployed site. Scraping now happens on the
// server (server/services/businessDataService.js) and the token lives in
// server/.env.
//
// The client keeps its own behaviour: no keys, and if the API is unreachable
// it falls back to the built-in demo business so a demo never shows a blank
// screen. The server pipeline is unchanged: Apify -> Gemini search -> mock.
// ============================================================

import { API_BASE, fetchWithTimeout } from "./apiClient";

// A cold Apify run plus a Gemini retry can take a couple of minutes.
const SCRAPE_TIMEOUT_MS = 6 * 60 * 1000;

// Last-resort demo business, kept client-side on purpose.
const MOCK_APIFY_RESPONSE = {
  __demoFallback: true,
  title: "Spice Garden Restaurant",
  subTitle: "North Indian Restaurant",
  description:
    "Authentic North Indian cuisine in the heart of Andheri. Famous for our signature butter chicken, dal makhani, and hand-crafted breads from the tandoor. Family dining since 2008.",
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
    { day: "Friday", hours: "11:30 AM – 11:30 PM" },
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
// MAIN EXPORT: fetchBusinessData — same signature as before.
// ============================================================
export async function fetchBusinessData(googleMapsUrl, onStatusUpdate) {
  const update = onStatusUpdate || (() => {});

  try {
    update("🔍 Asking the server to scrape this business…");

    const response = await fetchWithTimeout(
      `${API_BASE}/api/scrape`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mapsUrl: googleMapsUrl }),
      },
      SCRAPE_TIMEOUT_MS
    );

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (body?.error) detail = body.error;
      } catch (_) {
        /* the error body was not JSON; the status is enough */
      }
      throw new Error(detail);
    }

    const data = await response.json();
    if (!data?.business?.title) {
      throw new Error("The API returned no business data");
    }

    const label =
      {
        apify: "🎯 Live data from the Google Maps scraper",
        "gemini-search": "🎯 Business found through Gemini search",
        mock: "⚠️ Live scraping unavailable — using demo data",
      }[data.source] || "Business data received";

    update(label);
    console.log(`✅ [API] business data (${data.source}) for:`, data.business.title);

    return data.business;
  } catch (error) {
    console.warn("⚠️ Could not get business data from the API:", error.message);
    update("⚠️ Using demo data (the scraping API is unavailable)…");
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { ...MOCK_APIFY_RESPONSE };
  }
}
