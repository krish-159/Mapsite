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
// WHAT CHANGED FOR THE TEMPLATE FEATURE:
// The chosen template is now part of that state. It arrives either from
// the gallery (via ?template=<id>) or from localStorage, and it is
// handed to AgencyPreview, which draws the website in that design.
//
// Props received: { currentUser }
// - currentUser: the logged-in business owner object
// ============================================================

import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AgencyForm from "../components/builder/AgencyForm";
import AgencyPreview from "../components/builder/AgencyPreview";
import { saveUserWebsite } from "../services/authService";
import { saveSite } from "../services/siteService";
import { loadTemplate, loadTemplates } from "../services/templateService";
import { SELECTED_TEMPLATE_KEY } from "./TemplateGalleryPage";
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

  // ---- NEW: the chosen design, fetched from the database ----
  // selectedTemplate = the template document (palette + layout + sections)
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  // Where it came from: "api" (MongoDB) or "local" (bundled fallback).
  // The header shows this, so nobody is misled about the source.
  const [templateSource, setTemplateSource] = useState("");
  const [templateMessage, setTemplateMessage] = useState("");

  // The gallery sends the choice in the URL: /builder?template=<id>
  const [searchParams] = useSearchParams();
  const templateIdFromUrl = searchParams.get("template");

  // ============================================================
  // useEffect: Load saved data + the chosen template on first render
  // ============================================================
  useEffect(() => {
    const savedKey = `mapsite_builder_${currentUser.id}`;
    const savedRaw = localStorage.getItem(savedKey);
    const saved = savedRaw ? JSON.parse(savedRaw) : null;

    // Check if we have a temporary URL from the homepage first
    const tempUrl = localStorage.getItem("mapsite_temp_url");
    if (tempUrl) {
      setMapsUrl(tempUrl);
      setApifyData(null);
      setWebsiteContent(null);
      localStorage.removeItem("mapsite_temp_url");
      console.log("✅ Loaded new temporary URL from landing page:", tempUrl);
    } else if (saved) {
      // Restore the previous session's data
      setMapsUrl(saved.mapsUrl || "");
      setApifyData(saved.apifyData || null);
      setWebsiteContent(saved.websiteContent || null);
      console.log("✅ Restored saved builder data from localStorage");
    }

    // ---- Work out which template to draw with ----
    // Priority: the URL (just picked in the gallery) → the stored choice
    // → whatever the last saved session used → the first template.
    const wantedTemplateId =
      templateIdFromUrl ||
      localStorage.getItem(SELECTED_TEMPLATE_KEY) ||
      saved?.templateId ||
      null;

    let cancelled = false;

    async function resolveTemplate() {
      if (wantedTemplateId) {
        const result = await loadTemplate(wantedTemplateId);
        if (cancelled) return;
        if (result.template) {
          setSelectedTemplate(result.template);
          setTemplateSource(result.source);
          setTemplateMessage(result.message);
          return;
        }
      }

      // Nothing chosen (or the chosen id is gone): fall back to the
      // first template so the builder is never left without a design.
      const list = await loadTemplates();
      if (cancelled || list.templates.length === 0) return;
      setSelectedTemplate(list.templates[0]);
      setTemplateSource(list.source);
      setTemplateMessage(list.message);
    }

    resolveTemplate();

    return () => {
      cancelled = true;
    };
  }, []); // Empty array = only run on first render

  // ============================================================
  // useEffect: Save data to localStorage whenever it changes
  // ============================================================
  useEffect(() => {
    // Only save if there's actual data to save
    if (websiteContent || apifyData) {
      const savedKey = `mapsite_builder_${currentUser.id}`;
      const dataToSave = {
        mapsUrl,
        apifyData,
        websiteContent,
        // Remember the design too, so a refresh keeps the same look
        templateId: selectedTemplate?.id || null,
      };
      localStorage.setItem(savedKey, JSON.stringify(dataToSave));
      console.log("💾 Builder data saved to localStorage");
    }
  }, [websiteContent, apifyData, mapsUrl, selectedTemplate]);

  // ============================================================
  // handleWebsiteGenerated: Called by AgencyForm when done
  //
  // This is an example of "lifting state up":
  // AgencyForm does the API work, then calls THIS function
  // to update the state in the parent (BuilderPage).
  // ============================================================
  function handleWebsiteGenerated(apifyResult, geminiResult) {
    // Update the state with the new data
    setApifyData(apifyResult);
    setWebsiteContent(geminiResult);
    setErrorMessage("");

    // Also save this to the user's account in localStorage
    // so the Manager Dashboard can see it
    saveUserWebsite(currentUser.id, geminiResult, apifyResult, selectedTemplate);

    // Also store the site in the database, through the API. This is
    // best-effort: if the API is down the website still lives in
    // localStorage, so nothing breaks in a demo.
    saveSite({
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      websiteContent: geminiResult,
      apifyData: apifyResult,
      template: selectedTemplate,
    });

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

        <div className="builder-header-right">
          {/* ---- Which template is in use, and where it came from ---- */}
          {selectedTemplate && (
            <div className="builder-template">
              <span className="builder-template-label">Template</span>
              <strong className="builder-template-name">{selectedTemplate.name}</strong>
              <span className={`builder-template-source ${templateSource === "local" ? "is-local" : "is-api"}`}>
                {templateSource === "local" ? "local copy" : "database"}
              </span>
              <Link to="/templates" className="builder-template-change">Change</Link>
            </div>
          )}

          {/* Status indicator */}
          {websiteContent && (
            <div className="builder-status">
              <span className="status-dot"></span>
              Website Generated — <strong>{websiteContent.businessName}</strong>
            </div>
          )}
        </div>
      </div>

      {/* ---- Warning when the template API is unreachable ---- */}
      {templateSource === "local" && (
        <div className="builder-template-warning">
          ⚠️ {templateMessage || "Showing a bundled template — the template API is unreachable."}
        </div>
      )}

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
            template={selectedTemplate}                    // The chosen design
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
            template={selectedTemplate}
          />
        </div>

      </div>
    </div>
  );
}

export default BuilderPage;
