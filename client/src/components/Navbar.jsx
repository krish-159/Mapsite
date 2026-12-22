// ============================================================
// Navbar.jsx — Top Navigation Bar
//
// This component shows different links depending on whether
// the user is logged in and what their role is.
//
// Props received: { currentUser, onLogout }
// - currentUser: the logged-in user object (or null if not logged in)
// - onLogout: the function to call when "Logout" is clicked
// ============================================================

import { Link, useNavigate } from "react-router-dom";
import logoIcon from "../assets/logo_icon.png";
import "./Navbar.css";

function Navbar({ currentUser, onLogout }) {
  const navigate = useNavigate(); // Used to redirect after logout

  // Called when the user clicks the Logout button
  function handleLogout() {
    onLogout();           // Clears the session in App.jsx state + localStorage
    navigate("/");        // Redirect to the public landing page
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* --- Logo --- */}
        <Link to="/" className="navbar-logo">
          <img src={logoIcon} alt="MapSite Logo" className="logo-image" />
          <span className="logo-text">Map<span className="logo-accent">Site</span></span>
        </Link>

        {/* --- Navigation Links --- */}
        <div className="navbar-links">
          {/* Always visible links */}
          <Link to="/" className="nav-link">Home</Link>

          {/* Show different options based on login state */}
          {currentUser ? (
            /* ---- USER IS LOGGED IN ---- */
            <>
              {/* Show Dashboard link only for agency managers */}
              {currentUser.role === "manager" && (
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              )}

              {/* Show Builder link only for business owners */}
              {currentUser.role === "owner" && (
                <>
                  <Link to="/templates" className="nav-link">Templates</Link>
                  <Link to="/builder" className="nav-link">My Website</Link>
                </>
              )}

              {/* User's name display */}
              <span className="nav-user-name">👋 {currentUser.name}</span>

              {/* Logout button */}
              <button className="btn-primary nav-btn" onClick={handleLogout}>
                Log Out
              </button>
            </>
          ) : (
            /* ---- USER IS NOT LOGGED IN ---- */
            <>
              <Link to="/login" className="nav-link">Log In</Link>
              <Link to="/signup" className="btn-primary nav-btn">
                Get Started Free
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
