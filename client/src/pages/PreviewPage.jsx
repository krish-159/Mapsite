// ============================================================
// PreviewPage.jsx — Fullscreen Live Website Preview Page
//
// This page is a dedicated route that allows visitors to view
// any generated website example in full screen, simulating
// how the site would look on its own domain.
// ============================================================

import { useParams, Link } from "react-router-dom";
import AgencyPreview from "../components/builder/AgencyPreview";
import { MOCK_EXAMPLES } from "../data/mockExamples";
import { LOCAL_TEMPLATES } from "../data/templateFallback";
import "./PreviewPage.css";

// Each landing-page example is rendered in a different template, so a
// visitor clicking through them sees the same renderer producing
// genuinely different designs.
const EXAMPLE_TEMPLATE = {
  1: "midnight-luxe",
  2: "coastal-fresh",
  3: "editorial-bold",
};

function PreviewPage() {
  const { id } = useParams();
  const example = MOCK_EXAMPLES[id];

  // The template for this example, matched by slug from the bundled list.
  const templateSlug = EXAMPLE_TEMPLATE[id];
  const template = LOCAL_TEMPLATES.find((item) => item.slug === templateSlug) || null;

  if (!example) {
    return (
      <div className="preview-error-page">
        <div className="error-card glass-card">
          <span className="error-icon">⚠️</span>
          <h2>Preview Not Found</h2>
          <p>The requested website preview could not be found or doesn't exist.</p>
          <Link to="/" className="btn-primary">
            Back to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-page-container">
      {/* Floating Header Back Bar */}
      <div className="preview-back-bar">
        <div className="preview-back-left">
          <span className="preview-indicator-dot"></span>
          <span className="preview-indicator-text">
            Live Preview — <strong>{example.websiteContent.businessName}</strong>
          </span>
        </div>
        
        <div className="preview-back-right">
          <Link to="/" className="btn-secondary preview-back-btn">
            ← Back to Mapsite
          </Link>
          <Link to="/signup" className="btn-primary preview-signup-btn">
            Claim This Website
          </Link>
        </div>
      </div>

      {/* Renders the actual generated website template */}
      <div className="preview-page-body">
        <AgencyPreview
          websiteContent={example.websiteContent}
          apifyData={example.apifyData}
          isLoading={false}
          template={template}
        />
      </div>
    </div>
  );
}

export default PreviewPage;
