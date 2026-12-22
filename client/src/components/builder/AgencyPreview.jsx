// ============================================================
// AgencyPreview.jsx — The Fully Functional Generated Website
//
// THIS IS THE "OUTPUT" — what the business owner sees.
// It renders a complete, real-looking business website using:
//   - websiteContent: AI-generated content (tagline, about, services, colors)
//   - apifyData: Raw scraped data (reviews, photos, hours, phone, address)
//
// It looks like a REAL business website with multiple sections:
//   1. Navigation Bar
//   2. Hero Section
//   3. About Us
//   4. Services / Menu
//   5. Photo Gallery
//   6. Customer Reviews
//   7. Opening Hours
//   8. Contact & Location
//   9. Footer
//
// PROPS RECEIVED:
//   websiteContent → from Gemini (null until generated)
//   apifyData      → from Apify (null until generated)
//   isLoading      → boolean, true while generating
//   loadingStep    → string, the current step message
// ============================================================

import "./AgencyPreview.css";

function AgencyPreview({ websiteContent, apifyData, isLoading, loadingStep }) {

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
          Paste your Google Maps URL on the left and click "Generate My Website".
          In seconds, a fully designed website for your business will appear here.
        </p>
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

  // Extract all the data we'll use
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

  // Create a CSS style object to use the AI-selected primary color
  const themeStyle = {
    "--biz-primary": primaryColor || "#c0392b",
    "--biz-secondary": secondaryColor || "#e67e22",
  };

  // Format the star rating as filled/empty stars
  const fullStars = Math.floor(totalScore || 0);
  const starString = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);

  // ============================================================
  // THE FULL WEBSITE RENDER
  // All styles are scoped under .generated-website to avoid
  // conflicting with the Mapsite agency styles
  // ============================================================
  return (
    <div className="generated-website" style={themeStyle}>

      {/* ============================================================
          SECTION 1: WEBSITE NAVIGATION BAR
          ============================================================ */}
      <nav className="biz-nav">
        <div className="biz-nav-inner">
          <div className="biz-logo">
            {businessName}
          </div>
          <div className="biz-nav-links">
            <a href="#about" className="biz-nav-link">About</a>
            <a href="#services" className="biz-nav-link">Services</a>
            <a href="#reviews" className="biz-nav-link">Reviews</a>
            <a href="#contact" className="biz-nav-link">Contact</a>
          </div>
          <a href={`tel:${phone}`} className="biz-cta-btn">
            📞 {callToAction || "Call Now"}
          </a>
        </div>
      </nav>

      {/* ============================================================
          SECTION 2: HERO
          ============================================================ */}
      <section className="biz-hero">
        {/* Background: use the first Apify image if available */}
        {(heroImage || (imageUrls && imageUrls[0])) && (
          <img
            src={heroImage || imageUrls[0]}
            alt={businessName}
            className="biz-hero-bg"
          />
        )}
        <div className="biz-hero-overlay"></div>

        <div className="biz-hero-content">
          {/* Category pill */}
          {categories && categories[0] && (
            <div className="biz-hero-category">
              {categories[0]}
            </div>
          )}

          <h1 className="biz-hero-title">{businessName}</h1>
          <p className="biz-hero-tagline">{tagline}</p>

          {/* Rating from Google Maps */}
          <div className="biz-hero-rating">
            <span className="biz-stars">{starString}</span>
            <span className="biz-rating-number">{totalScore}</span>
            <span className="biz-rating-count">({reviewsCount?.toLocaleString()} reviews)</span>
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

      {/* ============================================================
          SECTION 3: ABOUT US
          ============================================================ */}
      <section id="about" className="biz-section biz-about">
        <div className="biz-container">
          <div className="biz-about-grid">
            <div className="biz-about-text-col">
              <div className="biz-section-badge">About Us</div>
              <h2 className="biz-section-title">Our Story</h2>
              <p className="biz-about-text">{aboutText}</p>

              {/* Why Choose Us bullets */}
              {whyChooseUs && (
                <ul className="biz-why-list">
                  {whyChooseUs.map((reason, i) => (
                    <li key={i} className="biz-why-item">
                      <span className="biz-why-check" style={{ color: primaryColor }}>✓</span>
                      {reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Second image: use aboutImage from Gemini, fallback to imageUrls[1] */}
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

      {/* ============================================================
          SECTION 4: SERVICES / OFFERINGS
          ============================================================ */}
      <section id="services" className="biz-section biz-services">
        <div className="biz-container">
          <div className="biz-section-header">
            <div className="biz-section-badge">What We Offer</div>
            <h2 className="biz-section-title">Our Services</h2>
          </div>

          <div className="biz-services-grid">
            {services && services.map((service, i) => (
              <div key={i} className="biz-service-card">
                <div className="biz-service-icon">{service.icon}</div>
                <h3 className="biz-service-name">{service.name}</h3>
                <p className="biz-service-desc">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: PHOTO GALLERY (using all Apify image URLs)
          ============================================================ */}
      {/* ============================================================
          SECTION 5: PHOTO GALLERY
          Uses galleryImages from Gemini (already sliced from index 2+),
          with fallback to imageUrls from Apify
          ============================================================ */}
      {(() => {
        // Prefer Gemini-processed galleryImages, fall back to raw Apify images
        const imgs = (galleryImages && galleryImages.length > 0)
          ? galleryImages
          : (imageUrls && imageUrls.length > 2 ? imageUrls.slice(2) : []);
        return imgs.length > 0 ? (
          <section className="biz-section biz-gallery">
            <div className="biz-container">
              <div className="biz-section-header">
                <div className="biz-section-badge">Gallery</div>
                <h2 className="biz-section-title">A Glimpse Inside</h2>
              </div>
              <div className="biz-gallery-grid">
                {imgs.slice(0, 9).map((imgUrl, i) => (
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
        ) : null;
      })()}

      {/* ============================================================
          SECTION 6B: VIDEO SHOWCASE
          Renders embedded autoplay-muted videos if Gemini/Apify found any
          ============================================================ */}
      {hasVideo && videos && videos.length > 0 && (
        <section className="biz-section biz-videos">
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
      )}

      {/* ============================================================
          SECTION 7: CUSTOMER REVIEWS (from Apify)
          ============================================================ */}
      {reviews && reviews.length > 0 && (
        <section id="reviews" className="biz-section biz-reviews">
          <div className="biz-container">
            <div className="biz-section-header">
              <div className="biz-section-badge">Google Reviews</div>
              <h2 className="biz-section-title">
                What Our Customers Say
              </h2>
              <div className="biz-overall-rating">
                <span className="biz-big-rating">{totalScore}</span>
                <div>
                  <div className="biz-stars-large" style={{ color: "#f59e0b" }}>
                    {starString}
                  </div>
                  <div className="biz-reviews-count">Based on {reviewsCount?.toLocaleString()} Google Reviews</div>
                </div>
              </div>
            </div>

            <div className="biz-reviews-grid">
              {reviews.slice(0, 4).map((review, i) => (
                <div key={i} className="biz-review-card">
                  {/* Reviewer avatar (initials) */}
                  <div className="biz-reviewer-header">
                    <div
                      className="biz-reviewer-avatar"
                      style={{ background: primaryColor }}
                    >
                      {review.name ? review.name[0].toUpperCase() : "G"}
                    </div>
                    <div>
                      <div className="biz-reviewer-name">{review.name || "Google User"}</div>
                      <div className="biz-review-stars" style={{ color: "#f59e0b" }}>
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
      )}

      {/* ============================================================
          SECTION 7: OPENING HOURS (from Apify)
          ============================================================ */}
      {openingHours && openingHours.length > 0 && (
        <section className="biz-section biz-hours">
          <div className="biz-container">
            <div className="biz-hours-grid">
              <div className="biz-hours-text">
                <div className="biz-section-badge">Timings</div>
                <h2 className="biz-section-title">Opening Hours</h2>
                <p style={{ color: "#888", fontSize: "14px" }}>
                  We're here to serve you. Walk in or call ahead.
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
      )}

      {/* ============================================================
          SECTION 8: CONTACT INFORMATION (from Apify)
          ============================================================ */}
      <section id="contact" className="biz-section biz-contact">
        <div className="biz-container">
          <div className="biz-section-header">
            <div className="biz-section-badge">Find Us</div>
            <h2 className="biz-section-title">Visit or Contact Us</h2>
          </div>

          <div className="biz-contact-grid">
            {/* Contact info cards */}
            <div className="biz-contact-cards">
              {phone && (
                <a href={`tel:${phone}`} className="biz-contact-card">
                  <div className="biz-contact-icon" style={{ background: primaryColor }}>📞</div>
                  <div>
                    <div className="biz-contact-label">Phone</div>
                    <div className="biz-contact-value">{phone}</div>
                  </div>
                </a>
              )}

              {address && (
                <div className="biz-contact-card">
                  <div className="biz-contact-icon" style={{ background: primaryColor }}>📍</div>
                  <div>
                    <div className="biz-contact-label">Address</div>
                    <div className="biz-contact-value">{address}</div>
                  </div>
                </div>
              )}

              {/* Amenities from Apify's additionalInfo */}
              {additionalInfo?.amenities && (
                <div className="biz-contact-card">
                  <div className="biz-contact-icon" style={{ background: primaryColor }}>✓</div>
                  <div>
                    <div className="biz-contact-label">Amenities</div>
                    <div className="biz-contact-value">
                      {additionalInfo.amenities.join(" · ")}
                    </div>
                  </div>
                </div>
              )}

              {/* Payment methods */}
              {additionalInfo?.payments && (
                <div className="biz-contact-card">
                  <div className="biz-contact-icon" style={{ background: primaryColor }}>💳</div>
                  <div>
                    <div className="biz-contact-label">Payment</div>
                    <div className="biz-contact-value">
                      {additionalInfo.payments.join(" · ")}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Google Maps embed */}
            {address && (
              <div className="biz-map-embed">
                <iframe
                  title="Business Location"
                  width="100%"
                  height="300"
                  frameBorder="0"
                  style={{ border: 0, borderRadius: "12px" }}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                  allowFullScreen
                ></iframe>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 9: FOOTER
          ============================================================ */}
      <footer className="biz-footer" style={{ background: primaryColor }}>
        <div className="biz-container">
          <div className="biz-footer-inner">
            <div className="biz-footer-name">{businessName}</div>
            {address && <div className="biz-footer-address">📍 {address}</div>}
            {phone && <div className="biz-footer-phone">📞 {phone}</div>}
            <div className="biz-footer-built">
              Website built by <strong>⚡ MapSite</strong> — Autonomous Website Builder
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default AgencyPreview;
