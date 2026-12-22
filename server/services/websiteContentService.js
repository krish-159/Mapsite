// ============================================================
// websiteContentService.js — AI website content (SERVER SIDE)
//
// Moved behind POST /api/generate so the Gemini key stays in server/.env.
// The browser now sends the scraped business object and receives the JSON.
//
// WHAT THIS FILE DOES:
// Takes ALL the raw business data from Apify (name, reviews,
// images, videos, hours, phone, address, category, etc.) and
// sends it to the Gemini API with a detailed prompt.
//
// Gemini reads all this data and returns structured JSON that
// our AgencyPreview component uses to render a full website.
// ============================================================

import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL, readResponseText } from "./geminiConfig.js";

// The Gemini key lives in server/.env and is read here, on the server. The
// client only ever receives the generated JSON.
//
// The client is built on FIRST USE rather than at import time, because
// @google/genai throws when the key is missing. A missing key means "AI
// unavailable", and generateWebsiteContent() drops to its local fallback.
let ai = null;

function getGeminiClient() {
  if (ai) return ai;
  if (!process.env.GEMINI_KEY) return null;
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });
  return ai;
}

// Gemini answers 503 / "high demand" and sometimes 429 for a few seconds at a
// time. One short retry turns that into a working demo instead of a fallback.
const TRANSIENT = /50[0-9]|429|UNAVAILABLE|overloaded|high demand|quota/i;
const RETRY_DELAY_MS = 1500;

async function generateWithRetry(client, request, attempts = 2) {
  let lastError = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await client.models.generateContent(request);
    } catch (error) {
      lastError = error;
      const message = String(error?.message || error);
      if (attempt === attempts || !TRANSIENT.test(message)) throw error;
      console.warn(`⚠️ Gemini busy (attempt ${attempt}), retrying in ${RETRY_DELAY_MS}ms`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }

  throw lastError;
}

// ============================================================
// FALLBACK DATA: If Gemini API fails during the viva,
// we show this pre-generated content so the demo doesn't break.
// Now includes galleryImages, aboutImage, videos fields.
// ============================================================
const FALLBACK_WEBSITE_CONTENT = {
  businessName: "Spice Garden Restaurant",
  tagline: "Where Every Meal Tells a Story of Authentic Flavors",
  aboutText:
    "For over 15 years, Spice Garden has been Mumbai's beloved destination for authentic North Indian cuisine. Our chefs bring generations of culinary tradition to every dish, from our signature slow-cooked Dal Makhani to our perfectly charred Tandoori specialties. We believe great food is the foundation of great memories.",
  services: [
    { name: "Signature Thali", description: "A royal spread of 12 dishes — the complete North Indian experience", icon: "🍛" },
    { name: "Tandoori Platter", description: "Hand-marinated meats and vegetables, cooked in our authentic clay oven", icon: "🍢" },
    { name: "Biryani Specials", description: "Slow-cooked dum biryanis with aromatic basmati rice and whole spices", icon: "🍚" },
    { name: "Desserts & Sweets", description: "Traditional Indian desserts including Gulab Jamun, Rasgulla, and Kheer", icon: "🍮" },
  ],
  primaryColor: "#c0392b",
  secondaryColor: "#e67e22",
  heroImage: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200",
  aboutImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
  galleryImages: [
    "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800",
    "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800",
    "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800",
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800",
    "https://images.unsplash.com/photo-1627662168223-7df99068099a?w=800",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
  ],
  videos: [
    "https://www.w3schools.com/html/mov_bbb.mp4",
    "https://www.w3schools.com/html/movie.mp4",
  ],
  hasVideo: true,
  videoSectionTitle: "Experience The Ambiance",
  videoSectionSubtitle: "Take a virtual tour of our kitchen and dining spaces.",
  whyChooseUs: [
    "15+ years of authentic North Indian cooking",
    "Fresh ingredients sourced daily from local markets",
    "Award-winning chefs trained in traditional techniques",
    "Family-friendly ambiance with private dining options",
  ],
  callToAction: "Reserve Your Table",
  seoDescription:
    "Best North Indian restaurant in Andheri Mumbai. Authentic butter chicken, dal makhani, tandoori specialties. Family dining since 2008. Call +91 98765 43210.",
};

// ============================================================
// MAIN FUNCTION: generateWebsiteContent
//
// Input: the raw businessData object from Apify
// Output: a structured content object for building the website
// ============================================================
export async function generateWebsiteContent(businessData) {
  try {
    console.log("🤖 Calling Gemini API to generate website content...");

    const client = getGeminiClient();
    if (!client) {
      throw new Error("No Gemini API key configured (GEMINI_KEY)");
    }

    const prompt = buildGeminiPrompt(businessData);

    const response = await generateWithRetry(client, {
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = readResponseText(response);
    console.log("✅ Gemini response received.");

    const cleanedText = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const websiteContent = JSON.parse(cleanedText);
    return websiteContent;

  } catch (error) {
    console.warn("⚠️ Gemini API failed, using dynamic fallback content. Reason:", error.message);
    // If Gemini hits a rate limit (429) or fails, we generate a template dynamically 
    // from the REAL Apify data instead of falling back to Spice Garden.
    return generateFallbackContent(businessData);
  }
}

// ============================================================
// HELPER: generateFallbackContent
// If the Gemini API is rate-limited, we build a generic website
// using the actual scraped data from Apify, so the user still
// gets their real business website instead of the mock.
// ============================================================
function generateFallbackContent(data) {
  // Extract categories for services
  const categories = data.categories || ["Services"];
  const services = categories.map((cat, index) => ({
    name: cat,
    description: `Professional ${cat.toLowerCase()} tailored to your needs.`,
    icon: index === 0 ? "🌟" : index === 1 ? "✨" : "🔥"
  }));

  // Ensure we have at least 3 services for layout
  while (services.length < 3) {
    services.push({ name: "Premium Service", description: "High quality service for our customers.", icon: "💎" });
  }

  // Extract reviews for "Why Choose Us"
  const validReviews = data.reviews ? data.reviews.filter(r => r.text) : [];
  const whyChooseUs = validReviews.length > 0
    ? validReviews.slice(0, 4).map(r => r.text.substring(0, 80) + "...")
    : [
        "Commitment to highest quality standards",
        "Dedicated to customer satisfaction",
        "Professional and experienced team",
        "Convenient location and hours"
      ];

  const images = data.imageUrls || [];
  
  return {
    // Marks this as locally built content, not the model's answer.
    __fallback: true,
    businessName: data.title || "Your Business Name",
    tagline: data.subTitle || "Delivering excellence every day.",
    aboutText: data.description || `Welcome to ${data.title || "our business"}. We pride ourselves on delivering excellent service and quality to our customers. Visit us to experience it yourself.`,
    services: services.slice(0, 4),
    primaryColor: "#2c3e50",
    secondaryColor: "#3498db",
    heroImage: images[0] || FALLBACK_WEBSITE_CONTENT.heroImage,
    aboutImage: images[1] || images[0] || FALLBACK_WEBSITE_CONTENT.aboutImage,
    galleryImages: images.slice(2, 11).length > 0 ? images.slice(2, 11) : FALLBACK_WEBSITE_CONTENT.galleryImages,
    videos: data.videoUrls || [],
    hasVideo: !!(data.videoUrls && data.videoUrls.length > 0),
    videoSectionTitle: "See Us In Action",
    videoSectionSubtitle: "Take a look at what we do.",
    whyChooseUs: whyChooseUs,
    callToAction: "Contact Us Today",
    seoDescription: `${data.title || "Business"}. ${data.description || "Visit us today."}`
  };
}

// ============================================================
// HELPER: buildGeminiPrompt
// Creates the detailed instruction prompt for Gemini.
// We send ALL data from Apify including images and videos.
// ============================================================
function buildGeminiPrompt(businessData) {
  const businessDataString = JSON.stringify(businessData, null, 2);

  return `You are a senior web designer and professional copywriter working for Mapsite, a premium AI website agency.

Your task: Analyze the complete Google Maps business data below and produce a highly professional, realistic, and compelling website content object in JSON format.

IMPORTANT RULES:
- USE EVERY piece of data provided: name, category, description, rating, reviews, images, videos, hours, location, phone, price range, and any extras.
- If imageUrls array exists, use the FIRST image as heroImage. Use the SECOND image (if any) as aboutImage.
- If videoUrls array exists and has entries, include them in a "videos" array in your output (copy the URLs as-is).
- Write copy like a real agency — warm, specific, trust-building, not generic.
- Services should be based on the actual business type and any clues in the data. Generate 4–6 services.
- whyChooseUs points must be grounded in the actual reviews or description, not generic filler phrases.
- Pick a primaryColor that feels authentic to the business type.

Here is the complete business data scraped from Google Maps:
${businessDataString}

Return ONLY a single valid JSON object with this EXACT structure (no markdown, no extra text):

{
  "businessName": "Exact business name from the data",
  "tagline": "A punchy, memorable tagline specific to THIS business (max 12 words)",
  "aboutText": "A compelling 3-4 sentence About Us paragraph using actual details from the data",
  "services": [
    {
      "name": "Service name",
      "description": "One specific sentence about this service based on real context from the data",
      "icon": "A single relevant emoji"
    }
  ],
  "primaryColor": "#hexcode",
  "secondaryColor": "#hexcode",
  "heroImage": "The FIRST URL from imageUrls array, or empty string if none",
  "aboutImage": "The SECOND URL from imageUrls array, or empty string if none",
  "galleryImages": ["array of remaining image URLs from index 2 onwards, max 9 items"],
  "videos": ["copy all URLs from videoUrls exactly as-is, or empty array [] if none"],
  "hasVideo": true,
  "videoSectionTitle": "A short engaging heading for the video section e.g. 'See Us In Action'",
  "videoSectionSubtitle": "One sentence inviting visitors to watch the videos",
  "whyChooseUs": [
    "Point 1 backed by reviews or description",
    "Point 2 backed by reviews or description",
    "Point 3 backed by reviews or description",
    "Point 4 backed by reviews or description"
  ],
  "callToAction": "Business-specific CTA phrase e.g. 'Book a Table', 'Shop Now'",
  "seoDescription": "1-2 sentence meta description with business name, services, location, phone"
}`;
}
