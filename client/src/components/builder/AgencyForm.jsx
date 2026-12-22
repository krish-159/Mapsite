// ============================================================
// AgencyForm.jsx — The Control Panel (Left Side)
//
// This component receives props from BuilderPage (parent).
// It's responsible for:
//   1. Letting the user input their Google Maps URL
//   2. Calling the Apify service to scrape business data
//   3. Calling the Gemini service to generate website content
//   4. Reporting back to the parent via onWebsiteGenerated()
//
// PROPS RECEIVED:
//   mapsUrl, setMapsUrl        → The Google Maps URL state
//   isLoading, setIsLoading    → Loading state
//   loadingStep, setLoadingStep→ Current loading step message
//   errorMessage, setErrorMessage → Error state
//   onWebsiteGenerated         → Callback to update parent state
//   currentUser                → The logged-in user
//   template                   → The design chosen in the gallery
// ============================================================

import { fetchBusinessData } from "../../services/apifyService";
import { generateWebsiteContent } from "../../services/geminiService";
import "./AgencyForm.css";

function AgencyForm({
  mapsUrl,
  setMapsUrl,
  isLoading,
  setIsLoading,
  loadingStep,
  setLoadingStep,
  errorMessage,
  setErrorMessage,
  onWebsiteGenerated,
  currentUser,
  template,
}) {

  // ============================================================
  // handleGenerate: The main function that runs the full pipeline
  //   Step 1: Validate the URL
  //   Step 2: Call Apify to scrape Google Maps
  //   Step 3: Send scraped data to Gemini
  //   Step 4: Call parent's onWebsiteGenerated with the results
  // ============================================================
  async function handleGenerate() {
    // Basic URL validation
    if (!mapsUrl.trim()) {
      setErrorMessage("Please paste a Google Maps URL first.");
      return;
    }

    // A maps.app.goo.gl short link redirects to the real place URL, but the
    // scraper needs the place URL itself: given the short one it returns no
    // place and the run is wasted. Catch it here and say what to paste.
    if (mapsUrl.includes("maps.app.goo.gl") || mapsUrl.includes("goo.gl/maps")) {
      setErrorMessage(
        "That is a shortened Google Maps link. Open it once in your browser, then copy the full URL from the address bar (it should contain /maps/place/...) and paste that here."
      );
      return;
    }

    if (!mapsUrl.includes("google.com/maps")) {
      setErrorMessage("This doesn't look like a Google Maps URL. Please paste a valid Google Maps business link.");
      return;
    }

    // Reset errors and start loading
    setErrorMessage("");
    setIsLoading(true);

    try {
      // ---- STEP 1: Scrape the Google Maps business data via Apify ----
      // We pass setLoadingStep so Apify can update the message every 5 seconds
      // showing "Scraping... 5s elapsed", "...10s elapsed", etc.
      setLoadingStep("🔍 Connecting to Google Maps scraper...");
      const apifyResult = await fetchBusinessData(mapsUrl, setLoadingStep);

      if (!apifyResult) {
        throw new Error("Could not fetch business data. Please try again.");
      }

      // ---- STEP 2: Send ALL the Apify data to Gemini to generate website content ----
      setLoadingStep("🤖 Gemini AI is crafting your website...");
      const geminiResult = await generateWebsiteContent(apifyResult);

      if (!geminiResult) {
        throw new Error("Could not generate website content. Please try again.");
      }

      // ---- STEP 3: Report success back to the parent (BuilderPage) ----
      // This is "Lifting State Up" in action:
      // The child (AgencyForm) calls the parent's function to update state.
      setLoadingStep("✨ Almost ready...");
      await new Promise((resolve) => setTimeout(resolve, 500)); // Small delay for UX
      onWebsiteGenerated(apifyResult, geminiResult);

    } catch (error) {
      console.error("Generation failed:", error);
      setErrorMessage(`Something went wrong: ${error.message}`);
    } finally {
      // Always turn off loading, regardless of success or failure
      setIsLoading(false);
      setLoadingStep("");
    }
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="agency-form">

      {/* ---- Welcome Header ---- */}
      <div className="form-header">
        <div className="form-user-greeting">
          👋 Hello, <strong>{currentUser.name}</strong>
        </div>
        <h2 className="form-panel-title">Generate Your Website</h2>
        <p className="form-panel-desc">
          Paste your Google Maps business profile URL below. Our AI will read your entire profile and build a complete website for you.
        </p>

        {/* The design this website will be built in, chosen in the gallery
            and fetched from the templates collection. */}
        {template && (
          <div className="form-template-line">
            <span className="form-template-dot" style={{ background: template.palette.primary }}></span>
            Design: <strong>{template.name}</strong>
            <span className="form-template-cat">· {template.category}</span>
          </div>
        )}
      </div>

      {/* ---- URL Input Area ---- */}
      <div className="form-section">
        <label className="form-label" htmlFor="maps-url-input">
          📍 Google Maps Business URL
        </label>
        <textarea
          id="maps-url-input"
          className="form-textarea"
          placeholder="Paste your Google Maps URL here...&#10;&#10;Example:&#10;https://www.google.com/maps/place/Your+Business+Name/..."
          value={mapsUrl}
          onChange={(e) => setMapsUrl(e.target.value)}  // Update parent state via prop
          disabled={isLoading}
          rows={5}
        />
        <p className="form-hint">
          💡 Find your URL by searching your business on Google Maps → Click "Share" → Copy link
        </p>
      </div>

      {/* ---- Error Message ---- */}
      {errorMessage && (
        <div className="form-error">
          ⚠️ {errorMessage}
        </div>
      )}

      {/* ---- Loading State ---- */}
      {isLoading && (
        <div className="form-loading">
          <div className="form-loading-spinner">
            <div className="spinner"></div>
          </div>
          <div className="form-loading-text">{loadingStep}</div>
          <div className="form-loading-steps">
            <div className={`loading-step ${loadingStep.includes("Scanning") ? "active" : loadingStep ? "done" : ""}`}>
              1. Scraping Google Maps Profile (~30–60s)
            </div>
            <div className={`loading-step ${loadingStep.includes("Gemini") ? "active" : loadingStep.includes("Almost") ? "done" : ""}`}>
              2. AI Writing Website Content
            </div>
            <div className={`loading-step ${loadingStep.includes("Almost") ? "active" : ""}`}>
              3. Rendering Your Website
            </div>
          </div>
        </div>
      )}

      {/* ---- Generate Button ---- */}
      <button
        className="btn-primary form-generate-btn"
        onClick={handleGenerate}
        disabled={isLoading || !mapsUrl.trim()}
      >
        {isLoading ? "⏳ Generating..." : "⚡ Generate My Website"}
      </button>

      {/* ---- What we extract section ---- */}
      <div className="form-what-we-use">
        <p className="form-what-title">📦 What we extract from your profile:</p>
        <ul className="form-what-list">
          <li>✓ Business Name & Category</li>
          <li>✓ All Photos & Images</li>
          <li>✓ Customer Reviews & Ratings</li>
          <li>✓ Opening Hours</li>
          <li>✓ Phone Number & Address</li>
          <li>✓ Business Description</li>
          <li>✓ Services & Amenities</li>
        </ul>
      </div>

    </div>
  );
}

export default AgencyForm;
