// ============================================================
// BuilderPage.jsx — The Core Feature Page (STATE MANAGER)
//
// THIS IS THE MOST IMPORTANT COMPONENT IN THE PROJECT.
// It demonstrates the "Lifting State Up" pattern from React.
//
// HOW IT WORKS:
//   1. This component HOLDS all the state (the data).
//   2. It passes the state VALUES down to AgencyPreview (to display).
//   3. It passes state UPDATER FUNCTIONS down to AgencyForm (to change data).
//   4. It saves state to localStorage on every change using useEffect.
//
// Props received: { currentUser }
// - currentUser: the logged-in business owner object
// ============================================================

import { useState, useEffect } from "react";
import AgencyForm from "../components/builder/AgencyForm";
import AgencyPreview from "../components/builder/AgencyPreview";
import { saveUserWebsite } from "../services/authService";
import "./BuilderPage.css";

function BuilderPage({ currentUser }) {
  // ============================================================
  // STATE DEFINITIONS
  // These are all the "boxes" of data this parent component manages.
  // ============================================================

  // The Google Maps URL the user pasted
  const [mapsUrl, setMapsUrl] = useState("");

  // Raw data returned from the Apify scraper
  // null means "nothing scraped yet"
  const [apifyData, setApifyData] = useState(null);

  // The structured website content returned by Gemini AI
  // null means "website not generated yet"
  const [websiteContent, setWebsiteContent] = useState(null);

  // Loading state: true while we're waiting for Apify or Gemini
  const [isLoading, setIsLoading] = useState(false);

  // Current loading step message (to show the user what's happening)
  const [loadingStep, setLoadingStep] = useState("");

  // Error message if something fails
  const [errorMessage, setErrorMessage] = useState("");

  // ============================================================
  // useEffect: Load saved data from localStorage when page loads
  //
  // "useEffect with an empty [] array" means: run this code
  // ONCE, when the component first appears on screen.
  // ============================================================
  useEffect(() => {
    // Check if we have a temporary URL from the homepage first
    const tempUrl = localStorage.getItem("mapsite_temp_url");
    if (tempUrl) {
      setMapsUrl(tempUrl);
      setApifyData(null);
      setWebsiteContent(null);
      localStorage.removeItem("mapsite_temp_url");
      console.log("✅ Loaded new temporary URL from landing page:", tempUrl);
      return;
    }

    // Otherwise, restore saved builder data
    const savedKey = `mapsite_builder_${currentUser.id}`;
    const savedData = localStorage.getItem(savedKey);

    if (savedData) {
      // If there's saved data, parse it and restore the state
      const parsed = JSON.parse(savedData);
      setMapsUrl(parsed.mapsUrl || "");
      setApifyData(parsed.apifyData || null);
      setWebsiteContent(parsed.websiteContent || null);
      console.log("✅ Restored saved builder data from localStorage");
    }
  }, []); // Empty array = only run on first render

  // ============================================================
  // useEffect: Save data to localStorage whenever it changes
  //
  // "useEffect with [websiteContent, apifyData, mapsUrl]" means:
  // run this code EVERY TIME any of those values change.
  // ============================================================
  useEffect(() => {
    // Only save if there's actual data to save
    if (websiteContent || apifyData) {
      const savedKey = `mapsite_builder_${currentUser.id}`;
      const dataToSave = { mapsUrl, apifyData, websiteContent };
      localStorage.setItem(savedKey, JSON.stringify(dataToSave));
      console.log("💾 Builder data saved to localStorage");
    }
  }, [websiteContent, apifyData, mapsUrl]); // Run when any of these change

  // ============================================================
  // handleWebsiteGenerated: Called by AgencyForm when done
  //
  // This is an example of "lifting state up":
  // AgencyForm does the API work, then calls THIS function
  // to update the state in the parent (BuilderPage).
  //
  // Input: { apifyResult, geminiResult }
  // ============================================================
  function handleWebsiteGenerated(apifyResult, geminiResult) {
    // Update the state with the new data
    setApifyData(apifyResult);
    setWebsiteContent(geminiResult);
    setErrorMessage("");

    // Also save this to the user's account in localStorage
    // so the Manager Dashboard can see it
    saveUserWebsite(currentUser.id, geminiResult, apifyResult);
    
    console.log("🎉 Website generated and saved for user:", currentUser.name);
  }

  // ============================================================
  // RENDER: Split-screen layout
  // Left side = AgencyForm | Right side = AgencyPreview
  // ============================================================
  return (
    <div className="builder-page">

      {/* ---- Header Bar above the split screen ---- */}
      <div className="builder-header">
        <div className="builder-header-left">
          <h1 className="builder-title">
            ⚡ Website Builder
          </h1>
          <p className="builder-subtitle">
            Paste your Google Maps URL and watch your website come to life.
          </p>
        </div>

        {/* Status indicator */}
        {websiteContent && (
          <div className="builder-status">
            <span className="status-dot"></span>
            Website Generated — <strong>{websiteContent.businessName}</strong>
          </div>
        )}
      </div>

      {/* ---- Main Split Screen ---- */}
      <div className="builder-split">

        {/* ---- LEFT PANEL: The Form ---- */}
        {/* We pass the STATE VALUES and UPDATER FUNCTIONS down as props */}
        <div className="builder-panel builder-panel-form">
          <AgencyForm
            mapsUrl={mapsUrl}
            setMapsUrl={setMapsUrl}                         // Pass updater function
            isLoading={isLoading}
            setIsLoading={setIsLoading}                     // Pass updater function
            loadingStep={loadingStep}
            setLoadingStep={setLoadingStep}                 // Pass updater function
            errorMessage={errorMessage}
            setErrorMessage={setErrorMessage}               // Pass updater function
            onWebsiteGenerated={handleWebsiteGenerated}    // Pass callback function
            currentUser={currentUser}
          />
        </div>

        {/* ---- RIGHT PANEL: The Live Preview ---- */}
        {/* We pass only STATE VALUES (read-only) down as props */}
        <div className="builder-panel builder-panel-preview">
          <AgencyPreview
            websiteContent={websiteContent}
            apifyData={apifyData}
            isLoading={isLoading}
            loadingStep={loadingStep}
          />
        </div>

      </div>
    </div>
  );
}

export default BuilderPage;
