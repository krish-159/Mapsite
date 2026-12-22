// ============================================================
// AgencyPreview.jsx — The Fully Functional Generated Website
//
// THIS IS THE "OUTPUT" — what the business owner sees.
// It renders a complete, real-looking business website using:
//   - websiteContent: AI-generated content (tagline, about, services)
//   - apifyData: Raw scraped data (reviews, photos, hours, phone, address)
//   - template: the design document fetched from MongoDB
//
// WHAT THE TEMPLATE CHANGES (this is the new part):
//   - palette     → every colour on the page comes from the template,
//                   not from a hardcoded stylesheet
//   - layout      → hero style, nav style, services style, gallery style,
//                   corner radius, spacing density and fonts
//   - sections    → WHICH sections appear and in WHAT ORDER
//   - title/subtitle overrides for each section heading
//
// If no template is passed (older saved data, the landing page examples)
// the component falls back to the AI's own colours, so nothing breaks.
//
// PROPS RECEIVED:
//   websiteContent → from Gemini (null until generated)
//   apifyData      → from Apify (null until generated)
//   isLoading      → boolean, true while generating
//   loadingStep    → string, the current step message
//   template       → the chosen template document (or null)
// ============================================================

import "./AgencyPreview.css";

// The order used when there is no template to ask. Same order the
// original hardcoded website used, so old previews look unchanged.
const DEFAULT_SECTIONS = [
  { key: "hero", enabled: true },
  { key: "about", enabled: true },
  { key: "services", enabled: true },
  { key: "gallery", enabled: true },
  { key: "video", enabled: true },
  { key: "reviews", enabled: true },
  { key: "hours", enabled: true },
  { key: "contact", enabled: true },
];

function AgencyPreview({ websiteContent, apifyData, isLoading, loadingStep, template }) {

  // ============================================================
  // STATE 1: Show the loading screen
  // ============================================================
  if (isLoading) {
    return (
      <div className="preview-loading-screen">
        <div className="preview-loading-inner">
          <div className="preview-loading-orb"></div>
          <div className="spinner" style={{ width: "60px", height: "60px", borderWidth: "4px" }}></div>
          <h2 className="preview-loading-title">Building Your Website</h2>
          <p className="preview-loading-step">{loadingStep}</p>
          <div className="preview-loading-bars">
            <div className="loading-bar"></div>
            <div className="loading-bar"></div>
            <div className="loading-bar"></div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // STATE 2: Nothing generated yet — show an empty state
  // ============================================================
  if (!websiteContent || !apifyData) {
    return (
      <div className="preview-empty-state">
        <div className="preview-empty-icon">🌐</div>
        <h2 className="preview-empty-title">Your Website Will Appear Here</h2>
        <p className="preview-empty-desc">
          Pick a template, paste your Google Maps URL on the left, and click
          "Generate My Website". In seconds, a fully designed website for your
          business will appear here — drawn in the template you chose.
        </p>
        {template && (
          <div className="preview-empty-template">
            Template ready: <strong>{template.name}</strong>
          </div>
        )}
        <div className="preview-empty-features">
          <div className="empty-feature">📸 Auto Photo Gallery</div>
          <div className="empty-feature">⭐ Reviews Showcase</div>
          <div className="empty-feature">🕐 Live Opening Hours</div>
          <div className="empty-feature">📍 Contact & Map</div>
        </div>
      </div>
    );
  }

  // ============================================================
  // STATE 3: Website is generated — render the full business website
  // ============================================================

  // ---- Content from Gemini ----
  const {
    businessName,
    tagline,
    aboutText,
    services,
    primaryColor,
    secondaryColor,
    heroImage,
    aboutImage,
    galleryImages,
    videos,
    hasVideo,
    videoSectionTitle,
    videoSectionSubtitle,
    whyChooseUs,
    callToAction,
  } = websiteContent;

  // ---- Raw data from Apify ----
  const {
    totalScore,
    reviewsCount,
    reviews,
    phone,
    address,
    openingHours,
    imageUrls,
    categories,
    additionalInfo,
  } = apifyData;

  // ============================================================
  // THEME: every colour now comes from the template.
  //
  // We set CSS variables once on the wrapper and let the stylesheet
  // read them. That means adding a template is a database change, not
  // a code change.
  //
  // When no template is selected we keep the old behaviour: the AI's
  // primary/secondary colours, on a light page.
  // ============================================================
  const palette = template?.palette || {};
  const layout = template?.layout || {};

  const theme = {
    primary: palette.primary || primaryColor || "#c0392b",
    secondary: palette.secondary || secondaryColor || "#e67e22",
    accent: palette.accent || "#FFFFFF",
    background: palette.background || "#FFFFFF",
    surface: palette.surface || "#F7F7F7",
    text: palette.text || "#1a1a1a",
    muted: palette.muted || "#666666",
  };

  const themeStyle = {
    "--biz-primary": theme.primary,
    "--biz-secondary": theme.secondary,
    "--biz-accent": theme.accent,
    "--biz-bg": theme.background,
    "--biz-surface": theme.surface,
    "--biz-text": theme.text,
    "--biz-muted": theme.muted,
    "--biz-radius": layout.radius || "10px",
    "--biz-font-heading": layout.headingFont || "Georgia, serif",
    "--biz-font-body": layout.bodyFont || "system-ui, -apple-system, sans-serif",
  };

  // The classes the stylesheet keys off. Each one is a layout variant
  // stored in the database, so "heroStyle: 'banner'" is all it takes
  // to change the whole top of the page.
  const templateClasses = [
    "generated-website",
    `tpl-hero-${layout.heroStyle || "split"}`,
    `tpl-nav-${layout.navStyle || "classic"}`,
    `tpl-services-${layout.serviceStyle || "cards"}`,
    `tpl-gallery-${layout.galleryStyle || "grid"}`,
    `tpl-density-${layout.density || "cozy"}`,
  ].join(" ");

  // ---- Section list + heading overrides from the template ----
  const sectionList = (template?.sections?.length ? template.sections : DEFAULT_SECTIONS)
    .filter((section) => section.enabled !== false);

  // A quick lookup so each block can ask "did the template rename me?"
  const overrides = {};
  for (const section of template?.sections || []) {
    overrides[section.key] = section;
  }

  // Heading helper: template title if it has one, else our default.
  function heading(key, fallbackTitle, fallbackSubtitle) {
    const override = overrides[key] || {};
    return {
      title: override.title || fallbackTitle,
      subtitle: override.subtitle || fallbackSubtitle || null,
    };
  }

  // Format the star rating as filled/empty stars
  const fullStars = Math.floor(totalScore || 0);
  const starString = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);

  // Gallery images: Gemini's processed list first, raw Apify images after
  const gallerySource =
    galleryImages && galleryImages.length > 0
      ? galleryImages
      : imageUrls && imageUrls.length > 2
        ? imageUrls.slice(2)
        : [];

  // ============================================================
  // SECTION BLOCKS
  // Each one is a function returning JSX. They are rendered in the
  // order the template's sections array says, which is why the same
  // content can produce a different page per template.
  // ============================================================
  const blocks = {

    // ---- HERO ----
    hero: (
      <section className="biz-hero" key="hero">
        {(heroImage || (imageUrls && imageUrls[0])) && (
          <img
            src={heroImage || imageUrls[0]}
            alt={businessName}
            className="biz-hero-bg"
          />
        )}
        <div className="biz-hero-overlay"></div>

        <div className="biz-hero-content">
          {categories && categories[0] && (
            <div className="biz-hero-category">{categories[0]}</div>
          )}

          <h1 className="biz-hero-title">{businessName}</h1>
          <p className="biz-hero-tagline">{tagline}</p>

          <div className="biz-hero-rating">
            <span className="biz-stars">{starString}</span>
            <span className="biz-rating-number">{totalScore}</span>
            <span className="biz-rating-count">
              ({reviewsCount?.toLocaleString()} reviews)
            </span>
          </div>

          <div className="biz-hero-btns">
            <a href="#contact" className="biz-hero-btn-primary">
              {callToAction || "Visit Us Today"}
            </a>
            <a href="#services" className="biz-hero-btn-secondary">
              Our Services ↓
            </a>
          </div>
        </div>
      </section>
    ),

    // ---- ABOUT ----
    about: (() => {
      const text = heading("about", "Our Story");
      return (
        <section id="about" className="biz-section biz-about" key="about">
          <div className="biz-container">
            <div className="biz-about-grid">
              <div className="biz-about-text-col">
                <div className="biz-section-badge">About Us</div>
                <h2 className="biz-section-title">{text.title}</h2>
                {text.subtitle && <p className="biz-section-subtitle">{text.subtitle}</p>}
                <p className="biz-about-text">{aboutText}</p>

                {whyChooseUs && (
                  <ul className="biz-why-list">
                    {whyChooseUs.map((reason, i) => (
                      <li key={i} className="biz-why-item">
                        <span className="biz-why-check">✓</span>
                        {reason}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="biz-about-img-col">
                {(aboutImage || (imageUrls && imageUrls[1])) && (
                  <img
                    src={aboutImage || imageUrls[1]}
                    alt="About"
                    className="biz-about-img"
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      );
    })(),

    // ---- SERVICES ----
    services: (() => {
      const text = heading("services", "Our Services");
      return (
        <section id="services" className="biz-section biz-services" key="services">
          <div className="biz-container">
            <div className="biz-section-header">
              <div className="biz-section-badge">What We Offer</div>
              <h2 className="biz-section-title">{text.title}</h2>
              {text.subtitle && <p className="biz-section-subtitle">{text.subtitle}</p>}
            </div>

            <div className="biz-services-grid">
              {services && services.map((service, i) => (
                <div key={i} className="biz-service-card">
                  <div className="biz-service-icon">{service.icon}</div>
                  <div className="biz-service-body">
                    <h3 className="biz-service-name">{service.name}</h3>
                    <p className="biz-service-desc">{service.description}</p>
                  </div>
                  <span className="biz-service-index">{String(i + 1).padStart(2, "0")}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    })(),

    // ---- GALLERY ----
    gallery: gallerySource.length > 0 ? (() => {
      const text = heading("gallery", "A Glimpse Inside");
      return (
        <section className="biz-section biz-gallery" key="gallery">
          <div className="biz-container">
            <div className="biz-section-header">
              <div className="biz-section-badge">Gallery</div>
              <h2 className="biz-section-title">{text.title}</h2>
              {text.subtitle && <p className="biz-section-subtitle">{text.subtitle}</p>}
            </div>
            <div className="biz-gallery-grid">
              {gallerySource.slice(0, 9).map((imgUrl, i) => (
                <div key={i} className="biz-gallery-item">
                  <img
                    src={imgUrl}
                    alt={`${businessName} photo ${i + 1}`}
                    className="biz-gallery-img"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    })() : null,

    // ---- VIDEO ----
    video: hasVideo && videos && videos.length > 0 ? (
      <section className="biz-section biz-videos" key="video">
        <div className="biz-container">
          <div className="biz-section-header">
            <div className="biz-section-badge">In Action</div>
            <h2 className="biz-section-title">
              {videoSectionTitle || "See Us In Action"}
            </h2>
            <p className="biz-videos-subtitle">
              {videoSectionSubtitle || "Watch and experience what makes us special."}
            </p>
          </div>

          <div className="biz-videos-grid">
            {videos.slice(0, 2).map((videoUrl, i) => (
              <div key={i} className="biz-video-card">
                <video
                  className="biz-video-player"
                  controls
                  muted
                  loop
                  playsInline
                  poster={heroImage || ""}
                >
                  <source src={videoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                <div className="biz-video-caption">
                  {businessName} — Video {i + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    // ---- REVIEWS ----
    reviews: reviews && reviews.length > 0 ? (() => {
      const text = heading("reviews", "What Our Customers Say");
      return (
        <section id="reviews" className="biz-section biz-reviews" key="reviews">
          <div className="biz-container">
            <div className="biz-section-header">
              <div className="biz-section-badge">Google Reviews</div>
              <h2 className="biz-section-title">{text.title}</h2>
              {text.subtitle && <p className="biz-section-subtitle">{text.subtitle}</p>}
              <div className="biz-overall-rating">
                <span className="biz-big-rating">{totalScore}</span>
                <div>
                  <div className="biz-stars-large">{starString}</div>
                  <div className="biz-reviews-count">
                    Based on {reviewsCount?.toLocaleString()} Google Reviews
                  </div>
                </div>
              </div>
            </div>

            <div className="biz-reviews-grid">
              {reviews.slice(0, 4).map((review, i) => (
                <div key={i} className="biz-review-card">
                  <div className="biz-reviewer-header">
                    <div className="biz-reviewer-avatar">
                      {review.name ? review.name[0].toUpperCase() : "G"}
                    </div>
                    <div>
                      <div className="biz-reviewer-name">{review.name || "Google User"}</div>
                      <div className="biz-review-stars">
                        {"★".repeat(review.stars || 5)}
                      </div>
                    </div>
                  </div>
                  <p className="biz-review-text">"{review.text}"</p>
                  {review.publishedAtDate && (
                    <div className="biz-review-date">
                      {new Date(review.publishedAtDate).toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    })() : null,

    // ---- OPENING HOURS ----
    hours: openingHours && openingHours.length > 0 ? (() => {
      const text = heading("hours", "Opening Hours");
      return (
        <section className="biz-section biz-hours" key="hours">
          <div className="biz-container">
            <div className="biz-hours-grid">
              <div className="biz-hours-text">
                <div className="biz-section-badge">Timings</div>
                <h2 className="biz-section-title">{text.title}</h2>
                <p className="biz-hours-note">
                  {text.subtitle || "We're here to serve you. Walk in or call ahead."}
                </p>
              </div>

              <div className="biz-hours-table-wrap">
                <table className="biz-hours-table">
                  <tbody>
                    {openingHours.map((item, i) => (
                      <tr key={i} className="biz-hours-row">
                        <td className="biz-hours-day">{item.day}</td>
                        <td className="biz-hours-time">{item.hours}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      );
    })() : null,

    // ---- CONTACT ----
    contact: (() => {
      const text = heading("contact", "Visit or Contact Us");
      return (
        <section id="contact" className="biz-section biz-contact" key="contact">
          <div className="biz-container">
            <div className="biz-section-header">
              <div className="biz-section-badge">Find Us</div>
              <h2 className="biz-section-title">{text.title}</h2>
              {text.subtitle && <p className="biz-section-subtitle">{text.subtitle}</p>}
            </div>

            <div className="biz-contact-grid">
              <div className="biz-contact-cards">
                {phone && (
                  <a href={`tel:${phone}`} className="biz-contact-card">
                    <div className="biz-contact-icon">📞</div>
                    <div>
                      <div className="biz-contact-label">Phone</div>
                      <div className="biz-contact-value">{phone}</div>
                    </div>
                  </a>
                )}

                {address && (
                  <div className="biz-contact-card">
                    <div className="biz-contact-icon">📍</div>
                    <div>
                      <div className="biz-contact-label">Address</div>
                      <div className="biz-contact-value">{address}</div>
                    </div>
                  </div>
                )}

                {additionalInfo?.amenities && (
                  <div className="biz-contact-card">
                    <div className="biz-contact-icon">✓</div>
                    <div>
                      <div className="biz-contact-label">Amenities</div>
                      <div className="biz-contact-value">
                        {additionalInfo.amenities.join(" · ")}
                      </div>
                    </div>
                  </div>
                )}

                {additionalInfo?.payments && (
                  <div className="biz-contact-card">
                    <div className="biz-contact-icon">💳</div>
                    <div>
                      <div className="biz-contact-label">Payment</div>
                      <div className="biz-contact-value">
                        {additionalInfo.payments.join(" · ")}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {address && (
                <div className="biz-map-embed">
                  <iframe
                    title="Business Location"
                    width="100%"
                    height="300"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                    allowFullScreen
                  ></iframe>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    })(),
  };

  // ============================================================
  // THE FULL WEBSITE RENDER
  // All styles are scoped under .generated-website to avoid
  // conflicting with the Mapsite agency styles.
  //
  // Sections render in template order. The nav and footer are always
  // present; they are the frame around whatever sections exist.
  // ============================================================
  return (
    <div className={templateClasses} style={themeStyle}>

      {/* Say plainly when this is the built-in sample business rather than
          the business the user asked for. */}
      {apifyData.__demoFallback && (
        <div className="biz-demo-notice">
          Demo data — live scraping was unavailable for this run, so this preview
          shows the built-in sample business, not your Google Maps listing.
        </div>
      )}

      {/* NAVIGATION BAR */}
      <nav className="biz-nav">
        <div className="biz-nav-inner">
          <div className="biz-logo">{businessName}</div>
          <div className="biz-nav-links">
            {sectionList.some((s) => s.key === "about") && (
              <a href="#about" className="biz-nav-link">About</a>
            )}
            {sectionList.some((s) => s.key === "services") && (
              <a href="#services" className="biz-nav-link">Services</a>
            )}
            {sectionList.some((s) => s.key === "reviews") && (
              <a href="#reviews" className="biz-nav-link">Reviews</a>
            )}
            {sectionList.some((s) => s.key === "contact") && (
              <a href="#contact" className="biz-nav-link">Contact</a>
            )}
          </div>
          <a href={`tel:${phone}`} className="biz-cta-btn">
            📞 {callToAction || "Call Now"}
          </a>
        </div>
      </nav>

      {/* SECTIONS — in the order the template asked for */}
      {sectionList.map((section) => blocks[section.key] || null)}

      {/* FOOTER */}
      <footer className="biz-footer">
        <div className="biz-container">
          <div className="biz-footer-inner">
            <div className="biz-footer-name">{businessName}</div>
            {address && <div className="biz-footer-address">📍 {address}</div>}
            {phone && <div className="biz-footer-phone">📞 {phone}</div>}
            <div className="biz-footer-built">
              Website built by <strong>⚡ MapSite</strong>
              {template ? ` · Template: ${template.name}` : ""}
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default AgencyPreview;
