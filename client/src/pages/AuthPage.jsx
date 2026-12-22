// ============================================================
// AuthPage.jsx — Login & Signup Page
//
// This single page handles BOTH login and signup.
// We switch between the two modes by reading the URL:
//   /login  → shows the login form
//   /signup → shows the signup form
//
// After a successful action, the user is redirected based on role:
//   "manager" → /dashboard
//   "owner"   → /builder
//
// Props received: { onAuthSuccess }
// - onAuthSuccess: function from App.jsx that updates the currentUser state
// ============================================================

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { logIn, signUp, doesManagerExist } from "../services/authService";
import logoIcon from "../assets/logo_icon.png";
import "./AuthPage.css";

function AuthPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Check the URL to know if we're in "login" or "signup" mode
  const isSignup = location.pathname === "/signup";

  // ---- Form State ----
  // All the values the user types into the form
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "owner", // Default role is business owner
  });

  // Error message to display if something goes wrong
  const [errorMessage, setErrorMessage] = useState("");

  // Loading state: true while the auth is processing
  const [isLoading, setIsLoading] = useState(false);

  // ============================================================
  // handleChange: runs every time the user types in any field
  // It uses the "name" attribute of the input to know WHICH field to update
  // ============================================================
  function handleChange(e) {
    const { name, value } = e.target;

    // "Spread" the old formData and only update the one field that changed
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear any error message when the user starts typing again
    setErrorMessage("");
  }

  // ============================================================
  // handleSubmit: runs when the form is submitted
  // ============================================================
  async function handleSubmit(e) {
    e.preventDefault(); // Prevent the browser's default form submission
    setIsLoading(true);
    setErrorMessage("");

    let result;

    if (isSignup) {
      // --- SIGNUP MODE ---
      // Basic validation: name can't be empty
      if (!formData.name.trim()) {
        setErrorMessage("Please enter your full name.");
        setIsLoading(false);
        return;
      }
      result = signUp(formData.name, formData.email, formData.password, formData.role);
    } else {
      // --- LOGIN MODE ---
      result = logIn(formData.email, formData.password);
    }

    setIsLoading(false);

    if (result.success) {
      // Tell App.jsx that auth succeeded (this updates the global currentUser state)
      onAuthSuccess(result.user);

      // Redirect based on the user's role
      if (result.user.role === "manager") {
        navigate("/dashboard");
      } else {
        navigate("/builder");
      }
    } else {
      // Show the error message from the auth service
      setErrorMessage(result.message);
    }
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="auth-page page-enter">
      {/* Background decorative orbs */}
      <div className="auth-orb auth-orb-1"></div>
      <div className="auth-orb auth-orb-2"></div>

      <div className="auth-container glass-card">
        {/* --- Logo at the top --- */}
        <Link to="/" className="auth-logo">
          <img src={logoIcon} alt="MapSite Logo" className="logo-image" style={{ height: "36px", width: "auto" }} />
          Map<span className="gradient-text">Site</span>
        </Link>

        {/* --- Page Title --- */}
        <h1 className="auth-title">
          {isSignup ? "Create Your Account" : "Welcome Back"}
        </h1>
        <p className="auth-subtitle">
          {isSignup
            ? "Join Mapsite and get your business website in seconds."
            : "Log in to access your Mapsite account."}
        </p>

        {/* ============================================================
            THE FORM
            ============================================================ */}
        <form className="auth-form" onSubmit={handleSubmit}>

          {/* ---- Name field (only shown on signup) ---- */}
          {isSignup && (
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                id="name"
                className="form-input"
                type="text"
                name="name"               // Must match the key in formData
                placeholder="e.g. Nitin Patel"
                value={formData.name}
                onChange={handleChange}   // Update state on every keystroke
                required
              />
            </div>
          )}

          {/* ---- Email field ---- */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* ---- Password field ---- */}
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              className="form-input"
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={formData.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </div>

          {/* ---- Role selector (only shown on signup) ---- */}
          {isSignup && !doesManagerExist() && (
            <div className="form-group">
              <label className="form-label">I am signing up as a...</label>
              <div className="role-selector">
                {/* Business Owner option */}
                <label
                  className={`role-option ${formData.role === "owner" ? "role-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="owner"
                    checked={formData.role === "owner"}
                    onChange={handleChange}
                  />
                  <span className="role-icon">🏪</span>
                  <div>
                    <div className="role-title">Business Owner</div>
                    <div className="role-desc">I want to generate a website for my business</div>
                  </div>
                </label>

                {/* Agency Manager option */}
                <label
                  className={`role-option ${formData.role === "manager" ? "role-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="manager"
                    checked={formData.role === "manager"}
                    onChange={handleChange}
                  />
                  <span className="role-icon">📊</span>
                  <div>
                    <div className="role-title">Agency Manager</div>
                    <div className="role-desc">I manage Mapsite's clients and track activity</div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {isSignup && doesManagerExist() && (
            <div className="form-group">
              <label className="form-label">Account Type</label>
              <div className="role-selector">
                <label className="role-option role-selected">
                  <input type="radio" name="role" value="owner" checked readOnly />
                  <span className="role-icon">🏪</span>
                  <div>
                    <div className="role-title">Business Owner</div>
                    <div className="role-desc">I want to generate a website for my business</div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* ---- Error message ---- */}
          {errorMessage && (
            <div className="auth-error">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* ---- Submit button ---- */}
          <button
            type="submit"
            className="btn-primary auth-submit-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <><div className="spinner" style={{ width: "18px", height: "18px", borderWidth: "2px" }}></div> Processing...</>
            ) : (
              isSignup ? "🚀 Create Account" : "→ Log In"
            )}
          </button>
        </form>

        {/* ---- Switch between Login and Signup ---- */}
        <p className="auth-switch">
          {isSignup ? (
            <>Already have an account? <Link to="/login" className="auth-switch-link">Log In</Link></>
          ) : (
            <>New to Mapsite? <Link to="/signup" className="auth-switch-link">Create a free account</Link></>
          )}
        </p>
      </div>
    </div>
  );
}

export default AuthPage;
