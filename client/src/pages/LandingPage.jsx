// ============================================================
// LandingPage.jsx — The Public Agency Homepage
//
// This is the FIRST page anyone sees when they visit Mapsite.
// It's the "face" of our agency. It shows:
//   1. Hero section — Interactive URL Input + Auto-typing simulator + CTA
//   2. How It Works — 3-step process with connected timeline
//   3. Before / After Tabbed Showcase — Google Maps Profile vs. Live Generated Site
//   4. Example websites — 3 demo businesses (restaurant, salon, shop)
//   5. Features — What makes Mapsite special
//   6. CTA Banner — Push users to sign up
// ============================================================

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logoIcon from "../assets/logo_icon.png";
import "./LandingPage.css";

// ============================================================
// HARDCODED EXAMPLE DATA
// These 3 businesses appear in the "Examples" section to show
// what kind of websites Mapsite can generate. Fully fake/mock data.
// ============================================================
const EXAMPLE_SITES = [
  {
    id: 1,
    category: "Restaurant",
    businessName: "Spice Garden",
    tagline: "Authentic North Indian Flavors in the Heart of Mumbai",
    rating: 4.5,
    reviewCount: 1248,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600",
    color: "#c0392b",
    emoji: "🍛",
    address: "Andheri West, Mumbai",
  },
  {
    id: 2,
    category: "Beauty Salon",
    businessName: "Glamour Studio",
    tagline: "Where Beauty Meets Perfection — Your Transformation Awaits",
    rating: 4.8,
    reviewCount: 843,
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600",
    color: "#8e44ad",
    emoji: "💇",
    address: "Koregaon Park, Pune",
  },
  {
    id: 3,
    category: "Electronics Shop",
    businessName: "TechZone Store",
    tagline: "Your One-Stop Destination for All Things Tech",
    rating: 4.3,
    reviewCount: 567,
    image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600",
    color: "#2980b9",
    emoji: "💻",
    address: "Connaught Place, Delhi",
  },
];

// ============================================================
// HOW IT WORKS STEPS
// ============================================================
const STEPS = [
  {
    step: "01",
    icon: "🔗",
    title: "Paste Your Google Maps URL",
    description:
      "Just copy your business profile URL from Google Maps and paste it into Mapsite. That's your only input.",
  },
  {
    step: "02",
    icon: "⚡",
    title: "We Scrape & Analyze Everything",
    description:
      "Our AI engine instantly reads your reviews, photos, hours, services, location, and every piece of data from your Google profile.",
  },
  {
    step: "03",
    icon: "🌐",
    title: "Your Website Goes Live",
    description:
      "In seconds, a fully designed, professional website for your business is generated and ready for a live preview.",
  },
];

// ============================================================
// FEATURE LIST
// ============================================================
const FEATURES = [
  { icon: "🤖", title: "AI-Powered Generation", desc: "Gemini AI reads your Google Maps data and writes professional copy for your entire website." },
  { icon: "📸", title: "Auto Photo Import", desc: "All your Google Maps photos are automatically pulled and beautifully laid out in a gallery." },
  { icon: "⭐", title: "Reviews Showcased", desc: "Your best customer reviews are highlighted as testimonials to build instant trust." },
  { icon: "🕐", title: "Live Hours & Info", desc: "Opening hours, phone number, and location are all pulled in and displayed automatically." },
  { icon: "📱", title: "Fully Responsive", desc: "Every generated website looks stunning on mobile, tablet, and desktop screens." },
  { icon: "⚡", title: "Ready in 30 Seconds", desc: "From URL to full website in under a minute. No forms, no design skills needed." },
];

function LandingPage({ currentUser }) {
  const navigate = useNavigate();
  
  // Interactive Hero Demo States
  const [inputUrl, setInputUrl] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [generationStep, setGenerationStep] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Before / After Showcase State
  const [activeBeforeAfterTab, setActiveBeforeAfterTab] = useState("restaurant");

  // Auto-typing Simulator
  const handleAutoType = (type) => {
    if (isTyping || generationStep) return;
    
    setIsTyping(true);
    setInputUrl("");
    
    let targetUrl = "";
    let exampleId = 1;
    
    if (type === "restaurant") {
      targetUrl = "https://www.google.com/maps/place/Spice+Garden+Restaurant+Mumbai";
      exampleId = 1;
    } else if (type === "salon") {
      targetUrl = "https://www.google.com/maps/place/Glamour+Studio+Pune";
      exampleId = 2;
    } else {
      targetUrl = "https://www.google.com/maps/place/TechZone+Electronics+Delhi";
      exampleId = 3;
    }

    let index = 0;
    const interval = setInterval(() => {
      setInputUrl((prev) => prev + targetUrl[index]);
      index++;
      if (index >= targetUrl.length) {
        clearInterval(interval);
        setIsTyping(false);
        // Wait briefly, then trigger the AI builder simulation
        setTimeout(() => {
          triggerSimulation(exampleId);
        }, 600);
      }
    }, 20);
  };

  // Simulated AI Builder Sequence
  const triggerSimulation = (exampleId) => {
    setGenerationStep("connecting");
    setGenerationProgress(15);
    
    const steps = [
      { step: "scraping", text: "📝 Scraping 1,248 reviews & Google Maps photos...", progress: 40, delay: 1000 },
      { step: "gemini", text: "🤖 Gemini AI writing website copy & taglines...", progress: 70, delay: 1200 },
      { step: "design", text: "🎨 Matching color schemes and brand identity...", progress: 85, delay: 1000 },
      { step: "building", text: "⚡ Assembling responsive React layout...", progress: 95, delay: 800 },
      { step: "done", text: "🎉 Website generated successfully!", progress: 100, delay: 600 }
    ];
    
    let currentStepIndex = 0;
    
    const runNextStep = () => {
      if (currentStepIndex >= steps.length) {
        setTimeout(() => {
          setGenerationStep(null);
          setGenerationProgress(0);
          navigate(`/preview/${exampleId}`);
        }, 500);
        return;
      }
      
      const current = steps[currentStepIndex];
      setGenerationStep(current.step);
      setGenerationProgress(current.progress);
      currentStepIndex++;
      
      setTimeout(runNextStep, current.delay);
    };
    
    setTimeout(runNextStep, 800);
  };

  // Submit Handler for Manual Input
  const handleGenerateSubmit = (e) => {
    e.preventDefault();
    if (!inputUrl.trim() || isTyping || generationStep) return;
    
    if (!currentUser) {
      localStorage.setItem("mapsite_temp_url", inputUrl);
      setShowAuthModal(true);
      return;
    }

    if (currentUser.role === "owner") {
      localStorage.setItem("mapsite_temp_url", inputUrl);
      navigate("/builder");
    } else if (currentUser.role === "manager") {
      navigate("/dashboard");
    }
  };

  // Scroll Reveal Intersection Observer
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "0px -50px -50px 0px",
      threshold: 0.1,
    };

    const handleIntersect = (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          // Stop observing once animated
          obs.unobserve(entry.target);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerOptions);
    const elementsToReveal = document.querySelectorAll(".reveal-on-scroll");
    
    elementsToReveal.forEach((el) => observer.observe(el));

    return () => {
      elementsToReveal.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <main className="landing-page page-enter">

      {/* ============================================================
          SECTION 1: HERO
          ============================================================ */}
      <section className="hero-section">
        {/* Background decorative orbs */}
        <div className="hero-orb hero-orb-1"></div>
        <div className="hero-orb hero-orb-2"></div>
        <div className="hero-orb hero-orb-3"></div>

        <div className="container hero-content">
          {/* Small badge */}
          <div className="badge">
            <span className="pulse-dot"></span>
            <img src={logoIcon} alt="Logo" style={{ height: "16px", width: "auto" }} />
            <span>Autonomous Website Builder</span>
          </div>

          {/* Main headline */}
          <h1 className="hero-title">
            Turn Your Google Maps Profile Into a
            <span className="gradient-text"> Professional Website</span>
            <br />— In Seconds.
          </h1>

          {/* Sub-headline */}
          <p className="hero-subtitle">
            Mapsite is the AI-powered agency that reads your entire Google Maps business
            profile and instantly generates a fully functional, beautifully designed website.
            No forms. No designers. Just paste your URL.
          </p>

          {/* Interactive URL Generator Bar */}
          <div className="hero-input-container glass-card">
            <form onSubmit={handleGenerateSubmit} className="hero-generator-form">
              <div className="input-wrapper">
                <span className="input-icon">📍</span>
                <input
                  type="text"
                  placeholder="Paste your Google Maps business profile URL..."
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  disabled={isTyping || !!generationStep}
                  className="hero-url-input"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={!inputUrl.trim() || isTyping || !!generationStep}
                className="btn-primary hero-generate-btn"
              >
                ⚡ Generate Website
              </button>
            </form>
            
            {/* Try Example triggers */}
            <div className="demo-suggestions">
              <span className="suggestion-label">Or try a demo business:</span>
              <button onClick={() => handleAutoType("restaurant")} className="demo-chip">
                🍛 Spice Garden
              </button>
              <button onClick={() => handleAutoType("salon")} className="demo-chip">
                💇 Glamour Studio
              </button>
              <button onClick={() => handleAutoType("electronics")} className="demo-chip">
                💻 TechZone
              </button>
            </div>
          </div>

          {/* Secondary Actions */}
          <div className="hero-subactions">
            <p className="hero-social-proof">
              ⭐⭐⭐⭐⭐ &nbsp; Trusted by <strong>500+</strong> local businesses
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: HOW IT WORKS
          ============================================================ */}
      <section className="section how-it-works-section reveal-on-scroll">
        <div className="container">
          <div className="section-header-center">
            <div className="badge">Simple Process</div>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Three steps. Zero technical skills needed. Your website is ready before your coffee gets cold.
            </p>
          </div>

          <div className="steps-container">
            {/* Connected Timeline Line */}
            <div className="timeline-line">
              <div className="timeline-progress"></div>
            </div>

            <div className="steps-grid">
              {STEPS.map((item, index) => (
                <div key={index} className="step-card glass-card">
                  {/* Step number */}
                  <div className="step-number">{item.step}</div>
                  {/* Step icon */}
                  <div className="step-icon-wrapper">
                    <span className="step-icon">{item.icon}</span>
                  </div>
                  <h3 className="step-title">{item.title}</h3>
                  <p className="step-desc">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: BEFORE / AFTER SHOWCASE
          ============================================================ */}
      <section className="section before-after-section reveal-on-scroll">
        <div className="container">
          <div className="section-header-center">
            <div className="badge">Instant Transformation</div>
            <h2 className="section-title">Google Maps Profile → Pro Website</h2>
            <p className="section-subtitle">
              See how Mapsite extracts raw data from your business listing and turns it into a high-converting landing page.
            </p>
          </div>

          {/* Business Tabs */}
          <div className="before-after-tabs">
            <button 
              className={`tab-btn ${activeBeforeAfterTab === "restaurant" ? "active" : ""}`}
              onClick={() => setActiveBeforeAfterTab("restaurant")}
            >
              🍛 Spice Garden (Restaurant)
            </button>
            <button 
              className={`tab-btn ${activeBeforeAfterTab === "salon" ? "active" : ""}`}
              onClick={() => setActiveBeforeAfterTab("salon")}
            >
              💇 Glamour Studio (Beauty Salon)
            </button>
            <button 
              className={`tab-btn ${activeBeforeAfterTab === "electronics" ? "active" : ""}`}
              onClick={() => setActiveBeforeAfterTab("electronics")}
            >
              💻 TechZone (Electronics Store)
            </button>
          </div>

          {/* Comparison Panel */}
          <div className="comparison-panel glass-card">
            {/* Left Column: The Google Maps Listing Card Mockup */}
            <div className="maps-mockup">
              <div className="mockup-header">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
                <span className="mockup-title">Google Maps Profile</span>
              </div>
              <div className="mockup-body">
                {activeBeforeAfterTab === "restaurant" && (
                  <div className="maps-profile-container">
                    <div className="maps-profile-img" style={{ backgroundImage: `url(https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600)` }}></div>
                    <div className="maps-profile-details">
                      <h3 className="maps-profile-title">Spice Garden Restaurant</h3>
                      <div className="maps-profile-rating">
                        <span className="rating-score">4.5</span>
                        <span className="stars">★★★★★</span>
                        <span className="reviews-count">(1,248 reviews)</span>
                      </div>
                      <p className="maps-profile-cat">Restaurant • North Indian Restaurant</p>
                      <hr className="divider" />
                      <p className="maps-profile-info">📍 Shop 4, Lokhandwala Complex, Andheri West, Mumbai, Maharashtra 400053</p>
                      <p className="maps-profile-info">📞 +91 98765 43210</p>
                      <p className="maps-profile-info">🕐 Open • 11:00 AM – 11:00 PM</p>
                      <hr className="divider" />
                      <div className="maps-recent-reviews">
                        <p className="review-title">Popular Reviews:</p>
                        <p className="review-text">"Best butter chicken in Andheri. Hands down. Dal makhani was exceptionally good." — Rahul S. (5 stars)</p>
                      </div>
                    </div>
                  </div>
                )}
                {activeBeforeAfterTab === "salon" && (
                  <div className="maps-profile-container">
                    <div className="maps-profile-img" style={{ backgroundImage: `url(https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600)` }}></div>
                    <div className="maps-profile-details">
                      <h3 className="maps-profile-title">Glamour Studio</h3>
                      <div className="maps-profile-rating">
                        <span className="rating-score">4.8</span>
                        <span className="stars">★★★★★</span>
                        <span className="reviews-count">(843 reviews)</span>
                      </div>
                      <p className="maps-profile-cat">Beauty Salon • Hair Salon • Nail Salon</p>
                      <hr className="divider" />
                      <p className="maps-profile-info">📍 Lane 6, Koregaon Park, Pune, Maharashtra 411001</p>
                      <p className="maps-profile-info">📞 +91 91234 56789</p>
                      <p className="maps-profile-info">🕐 Open • 10:00 AM – 8:00 PM</p>
                      <hr className="divider" />
                      <div className="maps-recent-reviews">
                        <p className="review-title">Popular Reviews:</p>
                        <p className="review-text">"Absolutely love my new haircut! The stylists here really know what they are doing." — Sneha T. (5 stars)</p>
                      </div>
                    </div>
                  </div>
                )}
                {activeBeforeAfterTab === "electronics" && (
                  <div className="maps-profile-container">
                    <div className="maps-profile-img" style={{ backgroundImage: `url(https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600)` }}></div>
                    <div className="maps-profile-details">
                      <h3 className="maps-profile-title">TechZone Store</h3>
                      <div className="maps-profile-rating">
                        <span className="rating-score">4.3</span>
                        <span className="stars">★★★★★</span>
                        <span className="reviews-count">(567 reviews)</span>
                      </div>
                      <p className="maps-profile-cat">Electronics Store • Computer Store</p>
                      <hr className="divider" />
                      <p className="maps-profile-info">📍 Block A, Connaught Place, New Delhi, Delhi 110001</p>
                      <p className="maps-profile-info">📞 +91 99887 76655</p>
                      <p className="maps-profile-info">🕐 Open • 10:30 AM – 9:00 PM</p>
                      <hr className="divider" />
                      <div className="maps-recent-reviews">
                        <p className="review-title">Popular Reviews:</p>
                        <p className="review-text">"Got a great deal on my new laptop. The staff was very helpful in explaining specs." — Vikram R. (5 stars)</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Glowing Connector Link Icon */}
            <div className="connector-arrow">
              <span className="glowing-connector-line"></span>
              <span className="arrow-badge">⚡ Mapsite AI</span>
            </div>

            {/* Right Column: The Mapsite Generated Website Preview Frame */}
            <div className="site-mockup">
              <div className="mockup-header">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
                <span className="mockup-title">Generated Website Live View</span>
              </div>
              <div className="mockup-body">
                {activeBeforeAfterTab === "restaurant" && (
                  <div className="mock-site-home restaurant-theme">
                    <div className="mock-site-nav">
                      <span className="mock-site-logo">🍛 Spice Garden</span>
                      <span className="mock-site-cta-small">Reserve Table</span>
                    </div>
                    <div className="mock-site-hero">
                      <h4 className="mock-site-title">Authentic North Indian Flavors in Mumbai</h4>
                      <p className="mock-site-subtitle">Crafted by generations of culinary experts. Fresh ingredients, traditional clay oven cooking.</p>
                      <span className="mock-site-btn">Book My Table</span>
                    </div>
                    <div className="mock-site-content">
                      <div className="mock-site-feature">
                        <span>🍛</span>
                        <h5>Signature Thali</h5>
                        <p>12 royal dishes of pure North Indian heritage.</p>
                      </div>
                      <div className="mock-site-feature">
                        <span>🍢</span>
                        <h5>Tandoori Specialties</h5>
                        <p>Perfectly charred meats & kebabs.</p>
                      </div>
                    </div>
                  </div>
                )}
                {activeBeforeAfterTab === "salon" && (
                  <div className="mock-site-home salon-theme">
                    <div className="mock-site-nav">
                      <span className="mock-site-logo">💇 Glamour Studio</span>
                      <span className="mock-site-cta-small">Book Now</span>
                    </div>
                    <div className="mock-site-hero">
                      <h4 className="mock-site-title">Where Beauty Meets Perfection in Pune</h4>
                      <p className="mock-site-subtitle">Your transformation awaits. Precision haircuts, organic facials, and luxury bridal packages.</p>
                      <span className="mock-site-btn">Book Appointment</span>
                    </div>
                    <div className="mock-site-content">
                      <div className="mock-site-feature">
                        <span>✂️</span>
                        <h5>Hair & Balayage</h5>
                        <p>Premium styling & custom locks coloring.</p>
                      </div>
                      <div className="mock-site-feature">
                        <span>💄</span>
                        <h5>Bridal Makeup</h5>
                        <p>Flawless, long-lasting wedding styling.</p>
                      </div>
                    </div>
                  </div>
                )}
                {activeBeforeAfterTab === "electronics" && (
                  <div className="mock-site-home tech-theme">
                    <div className="mock-site-nav">
                      <span className="mock-site-logo">💻 TechZone</span>
                      <span className="mock-site-cta-small">View Products</span>
                    </div>
                    <div className="mock-site-hero">
                      <h4 className="mock-site-title">Your One-Stop Tech Destination in Delhi</h4>
                      <p className="mock-site-subtitle">Connaught Place's most trusted hub for laptops, phones, accessories and repairs.</p>
                      <span className="mock-site-btn">View Specials</span>
                    </div>
                    <div className="mock-site-content">
                      <div className="mock-site-feature">
                        <span>💻</span>
                        <h5>Laptops & PCs</h5>
                        <p>Apple, Dell, HP, Lenovo with full warranty.</p>
                      </div>
                      <div className="mock-site-feature">
                        <span>🔧</span>
                        <h5>Expert Support</h5>
                        <p>On-site diagnosis and repair services.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: EXAMPLE WEBSITES GENERATED BY MAPSITE
          ============================================================ */}
      <section className="section examples-section reveal-on-scroll">
        <div className="container">
          <div className="section-header-center">
            <div className="badge">Real Results</div>
            <h2 className="section-title">Websites Built By Mapsite</h2>
            <p className="section-subtitle">
              Here's a sample of the stunning websites our AI has autonomously generated from Google Maps profiles.
            </p>
          </div>

          <div className="examples-grid">
            {EXAMPLE_SITES.map((site) => (
              <div key={site.id} className="example-card glass-card">
                {/* Business photo */}
                <div className="example-img-wrap">
                  <img
                    src={site.image}
                    alt={site.businessName}
                    className="example-img"
                    loading="lazy"
                  />
                  {/* Category badge overlaid on image */}
                  <span
                    className="example-category-badge"
                    style={{ backgroundColor: site.color }}
                  >
                    {site.emoji} {site.category}
                  </span>
                </div>

                <div className="example-info">
                  <h3 className="example-name">{site.businessName}</h3>
                  <p className="example-tagline">"{site.tagline}"</p>
                  
                  <div className="example-meta">
                    <span className="stars">
                      {"★".repeat(Math.floor(site.rating))}
                    </span>
                    <span className="example-rating">{site.rating}</span>
                    <span className="example-reviews">({site.reviewCount} reviews)</span>
                  </div>

                  <p className="example-address">📍 {site.address}</p>

                  {/* Generated from Google Maps label */}
                  <div className="example-footer">
                    <span className="maps-badge">
                      <span className="maps-dot"></span>
                      Generated from Maps
                    </span>
                    <Link 
                      to={`/preview/${site.id}`}
                      className="example-view-btn"
                    >
                      Live Preview
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: FEATURES GRID
          ============================================================ */}
      <section className="section features-section reveal-on-scroll">
        <div className="container">
          <div className="section-header-center">
            <div className="badge">Why Mapsite</div>
            <h2 className="section-title">Everything Automated. Nothing Manual.</h2>
          </div>

          <div className="features-grid">
            {FEATURES.map((feature, index) => (
              <div key={index} className="feature-card glass-card reveal-on-scroll delay-100">
                <div className="feature-icon-wrapper">
                  <span className="feature-icon">{feature.icon}</span>
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: FINAL CTA BANNER
          ============================================================ */}
      <section className="section cta-banner-section reveal-on-scroll">
        <div className="container">
          <div className="cta-banner glass-card">
            {/* Glow orbs inside the banner */}
            <div className="cta-orb cta-orb-1"></div>
            <div className="cta-orb cta-orb-2"></div>

            <div className="cta-banner-content">
              <h2 className="cta-banner-title">
                Your Business Deserves a Real Website.
                <br />
                <span className="gradient-text">Let Mapsite Build It For You.</span>
              </h2>
              <p className="cta-banner-subtitle">
                Join hundreds of businesses who got their professional website in under a minute. Free to try.
              </p>
              <Link to="/signup" className="btn-primary cta-banner-btn">
                🚀 Get My Free Website Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          FOOTER
          ============================================================ */}
      <footer className="landing-footer">
        <div className="container footer-inner">
          <div className="footer-logo">
            <img src={logoIcon} alt="MapSite Logo" className="footer-logo-image" style={{ height: "30px", verticalAlign: "middle" }} />
            Map<span className="gradient-text">Site</span>
          </div>
          <p className="footer-tagline">Autonomous Website Builder for Google Maps Businesses</p>
          <p className="footer-copy">© 2026 Mapsite Agency. Built with React & Gemini AI.</p>
        </div>
      </footer>


      {/* ============================================================
          SIMULATED AI GENERATION BUILD OVERLAY
          ============================================================ */}
      {generationStep && (
        <div className="generation-overlay">
          <div className="generation-progress-box glass-card">
            <div className="generation-spinner-wrapper">
              <div className="generation-spinner"></div>
              <span className="generation-icon">⚡</span>
            </div>
            <h3 className="generation-title">Building Your Custom Website</h3>
            <p className="generation-desc">
              {generationStep === "connecting" && "🔍 Connecting to Google Maps Business API..."}
              {generationStep === "scraping" && "📝 Scraping 1,248 reviews & Google Maps photos..."}
              {generationStep === "gemini" && "🤖 Gemini AI writing website copy & taglines..."}
              {generationStep === "design" && "🎨 Matching color schemes and brand identity..."}
              {generationStep === "building" && "⚡ Assembling responsive React layout..."}
              {generationStep === "done" && "🎉 Website generated successfully!"}
            </p>
            <div className="progress-bar-container">
              <div className="progress-bar-fill" style={{ width: `${generationProgress}%` }}></div>
            </div>
            <div className="progress-percentage">{generationProgress}%</div>
          </div>
        </div>
      )}

      {/* ============================================================
          SIGN IN / REGISTER PROMPT MODAL
          ============================================================ */}
      {showAuthModal && (
        <div className="generation-overlay auth-prompt-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="generation-progress-box auth-prompt-box glass-card" onClick={(e) => e.stopPropagation()}>
            <button className="auth-prompt-close-btn" onClick={() => setShowAuthModal(false)}>
              ×
            </button>
            <div className="auth-prompt-icon-wrapper">
              <span className="auth-prompt-icon">🔒</span>
            </div>
            <h3 className="generation-title">Sign In Required</h3>
            <p className="generation-desc auth-prompt-desc">
              To generate a custom website from your Google Maps profile, please log in or create a free account.
            </p>
            <div className="auth-prompt-actions">
              <button
                className="btn-primary auth-prompt-btn"
                onClick={() => {
                  setShowAuthModal(false);
                  navigate("/login");
                }}
              >
                Log In
              </button>
              <button
                className="btn-secondary auth-prompt-btn"
                onClick={() => {
                  setShowAuthModal(false);
                  navigate("/signup");
                }}
              >
                Create Free Account
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}

export default LandingPage;
