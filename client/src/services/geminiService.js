// ============================================================
// geminiService.js — ask OUR API to write the website content
//
// WHAT CHANGED AND WHY:
// This used to call Gemini straight from the browser with a VITE_ key, which
// Vite inlines into the shipped JavaScript: a public key, billable by anyone
// who opens devtools. The prompt and the model call now live in
// server/services/websiteContentService.js, and the key stays in server/.env.
//
// The client keeps its safety net: if the API is unreachable it builds a
// website from the real business data locally, so a demo still works.
// ============================================================

import { API_BASE, fetchWithTimeout } from "./apiClient";

// Content generation plus one retry can take a minute.
const GENERATE_TIMEOUT_MS = 90 * 1000;

// ============================================================
// FALLBACK CONTENT — built locally from the scraped data when the API
// is down, so the demo never shows an empty page.
// ============================================================
function generateFallbackContent(data) {
  const categories = data.categories || ["Services"];
  const services = categories.map((cat, index) => ({
    name: cat,
    description: `Professional ${cat.toLowerCase()} tailored to your needs.`,
    icon: index === 0 ? "🌟" : index === 1 ? "✨" : "🔥",
  }));

  while (services.length < 3) {
    services.push({ name: "Premium Service", description: "High quality service for our customers.", icon: "💎" });
  }

  const validReviews = data.reviews ? data.reviews.filter((r) => r.text) : [];
  const whyChooseUs =
    validReviews.length > 0
      ? validReviews.slice(0, 4).map((r) => r.text.substring(0, 80) + "...")
      : [
          "Commitment to highest quality standards",
          "Dedicated to customer satisfaction",
          "Professional and experienced team",
          "Convenient location and hours",
        ];

  const images = data.imageUrls || [];

  return {
    __fallback: true,
    businessName: data.title || "Your Business Name",
    tagline: data.subTitle || "Delivering excellence every day.",
    aboutText:
      data.description ||
      `Welcome to ${data.title || "our business"}. We pride ourselves on delivering excellent service and quality to our customers. Visit us to experience it yourself.`,
    services: services.slice(0, 4),
    primaryColor: "#2c3e50",
    secondaryColor: "#3498db",
    heroImage: images[0] || "",
    aboutImage: images[1] || images[0] || "",
    galleryImages: images.slice(2, 11),
    videos: data.videoUrls || [],
    hasVideo: !!(data.videoUrls && data.videoUrls.length > 0),
    videoSectionTitle: "See Us In Action",
    videoSectionSubtitle: "Take a look at what we do.",
    whyChooseUs,
    callToAction: "Contact Us Today",
    seoDescription: `${data.title || "Business"}. ${data.description || "Visit us today."}`,
  };
}

// ============================================================
// MAIN FUNCTION: generateWebsiteContent — same signature as before.
// ============================================================
export async function generateWebsiteContent(businessData) {
  try {
    console.log("🤖 Asking the server to write the website content…");

    const response = await fetchWithTimeout(
      `${API_BASE}/api/generate`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business: businessData }),
      },
      GENERATE_TIMEOUT_MS
    );

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (body?.error) detail = body.error;
      } catch (_) {
        /* non-JSON error body */
      }
      throw new Error(detail);
    }

    const data = await response.json();
    if (!data?.content?.businessName) {
      throw new Error("The API returned no website content");
    }

    console.log(`✅ Content received from the API (${data.source}).`);
    return data.content;
  } catch (error) {
    console.warn("⚠️ Content API unavailable, building the website locally:", error.message);
    return generateFallbackContent(businessData);
  }
}
