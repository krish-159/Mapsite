// ============================================================
// TemplateGalleryPage.jsx — Pick a template before building
//
// THIS PAGE IS THE NEW FEATURE.
// Before it, the generated website's design was hardcoded in React.
// Now the design lives in MongoDB as a template document, and this
// gallery is the screen where the business owner picks one.
//
// WHAT HAPPENS HERE:
//   1. Load the template list from the API (templateService.js)
//   2. Show each template with its real colours and layout
//   3. On "Use this template", remember the choice and go to the builder
//
// IF THE API IS DOWN the page still works: it shows the bundled
// templates and a clear banner saying these are the local copies,
// so a viva never ends with an empty screen.
// ============================================================

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loadTemplates } from "../services/templateService";
import "./TemplateGalleryPage.css";

// The key the builder reads to know which template was chosen.
export const SELECTED_TEMPLATE_KEY = "mapsite_template_id";

// ============================================================
// TemplateMiniPreview
// A tiny, honest drawing of the template: the same palette and the
// same hero arrangement the real preview will use. No screenshots to
// get stale.
// ============================================================
function TemplateMiniPreview({ template }) {
  const { palette, layout } = template;

  const shellStyle = {
    background: palette.background,
    color: palette.text,
    fontFamily: layout.bodyFont,
  };

  const heroStyle = {
    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
    alignItems: layout.heroStyle === "centered" ? "center" : "flex-end",
    justifyContent: layout.heroStyle === "centered" ? "center" : "flex-start",
    textAlign: layout.heroStyle === "centered" ? "center" : "left",
  };

  return (
    <div className="tpl-mini" style={shellStyle} aria-hidden="true">
      {/* fake navigation bar */}
      <div
        className="tpl-mini-nav"
        style={{
          background: palette.surface,
          borderBottom: `1px solid ${palette.muted}33`,
          justifyContent: layout.navStyle === "pill" ? "center" : "space-between",
        }}
      >
        <span style={{ background: palette.text, opacity: 0.55 }}></span>
        <span className="tpl-mini-links">
          <i style={{ background: palette.muted }}></i>
          <i style={{ background: palette.muted }}></i>
          <i style={{ background: palette.muted }}></i>
        </span>
      </div>

      {/* fake hero */}
      <div className={`tpl-mini-hero tpl-mini-hero-${layout.heroStyle}`} style={heroStyle}>
        <div className="tpl-mini-hero-lines">
          <b style={{ background: palette.accent }}></b>
          <b style={{ background: palette.accent, opacity: 0.6, width: "62%" }}></b>
        </div>
      </div>

      {/* fake content blocks, shaped by the service style */}
      <div className={`tpl-mini-blocks tpl-mini-blocks-${layout.serviceStyle}`}>
        {[0, 1, 2, 3].map((n) => (
          <span
            key={n}
            style={{
              background: palette.surface,
              border: `1px solid ${palette.muted}2E`,
              borderRadius: layout.radius,
            }}
          ></span>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// TemplateGalleryPage
// ============================================================
function TemplateGalleryPage() {
  const navigate = useNavigate();

  const [templates, setTemplates] = useState([]);
  const [source, setSource] = useState("api");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  // "loading" | "retrying" — shown while we wait for a possibly sleeping API
  const [loadStatus, setLoadStatus] = useState("loading");

  // ---- Load the templates once, when the page opens ----
  useEffect(() => {
    let cancelled = false;

    async function run() {
      const result = await loadTemplates({
        onStatus: (status) => {
          if (!cancelled) setLoadStatus(status);
        },
      });
      if (cancelled) return;

      setTemplates(result.templates);
      setSource(result.source);
      setMessage(result.message);
      setIsLoading(false);
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  // ---- Choosing a template: remember it, then open the builder ----
  function handleUseTemplate(template) {
    localStorage.setItem(SELECTED_TEMPLATE_KEY, template.id);
    navigate(`/builder?template=${encodeURIComponent(template.id)}`);
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="templates-page page-enter">
      <div className="container">

        {/* ---- Header ---- */}
        <div className="templates-header">
          <div className="badge">Step 1 of 2</div>
          <h1 className="templates-title">
            Choose a <span className="gradient-text">template</span>
          </h1>
          <p className="templates-subtitle">
            Every template is a document in the database: its colours, its layout
            and the sections it shows. Pick one, then paste your Google Maps link
            and Mapsite builds the website in that design.
          </p>
        </div>

        {/* ---- Where the templates came from ----
            The user must always know if they are looking at the database
            list or the bundled fallback. */}
        {!isLoading && (
          <div className={`templates-source ${source === "local" ? "templates-source-local" : "templates-source-api"}`}>
            <span className="templates-source-dot"></span>
            <span>{message}</span>
            {source === "local" && (
              <span className="templates-source-hint">
                Start the API with <code>npm run server</code> to load them from MongoDB.
              </span>
            )}
          </div>
        )}

        {/* ---- Loading ---- */}
        {isLoading && (
          <div className="templates-loading">
            <div className="spinner"></div>
            {loadStatus === "retrying" ? (
              <>
                <p>The template API is waking up. Retrying once…</p>
                <p className="templates-loading-hint">
                  Free hosting sleeps when idle, so the first request can take up to a minute.
                </p>
              </>
            ) : (
              <p>Loading templates from the database…</p>
            )}
          </div>
        )}

        {/* ---- The grid ---- */}
        {!isLoading && (
          <div className="templates-grid">
            {templates.map((template) => (
              <article className="template-card glass-card" key={template.id}>
                <TemplateMiniPreview template={template} />

                <div className="template-card-body">
                  <div className="template-card-top">
                    <h2 className="template-name">{template.name}</h2>
                    <span className="template-category">{template.category}</span>
                  </div>

                  <p className="template-desc">{template.description}</p>

                  {/* Palette swatches: the actual colours from the document */}
                  <div className="template-swatches">
                    {["primary", "secondary", "accent", "surface", "background", "text"].map((key) => (
                      <span
                        key={key}
                        className="template-swatch"
                        style={{ background: template.palette[key] }}
                        title={`${key}: ${template.palette[key]}`}
                      ></span>
                    ))}
                  </div>

                  {/* Layout facts, straight from the document */}
                  <ul className="template-facts">
                    <li>Hero: {template.layout.heroStyle}</li>
                    <li>Services: {template.layout.serviceStyle}</li>
                    <li>Gallery: {template.layout.galleryStyle}</li>
                    <li>{template.sections.filter((s) => s.enabled !== false).length} sections</li>
                  </ul>

                  <button
                    className="btn-primary template-use-btn"
                    onClick={() => handleUseTemplate(template)}
                  >
                    Use this template →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* ---- Footer note ---- */}
        <p className="templates-footnote">
          Looking for the builder without choosing? <Link to="/builder">Open the builder</Link> —
          it uses the first template as a default.
        </p>
      </div>
    </div>
  );
}

export default TemplateGalleryPage;
