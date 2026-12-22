// ============================================================
// App.jsx — The Root Component (Application Shell)
//
// WHAT THIS FILE DOES:
// 1. Sets up React Router with all the routes/pages
// 2. Holds the "currentUser" state (who is logged in)
// 3. Checks localStorage on startup to restore sessions
// 4. Passes currentUser and the logout function to Navbar
// 5. Wraps protected pages with ProtectedRoute
//
// THIS IS THE TOP-LEVEL COMPONENT — everything else lives inside it.
// ============================================================

import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// ---- Import all our components and pages ----
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import BuilderPage from "./pages/BuilderPage";
import ManagerDashboard from "./pages/ManagerDashboard";
import PreviewPage from "./pages/PreviewPage";

// ---- Import auth service ----
import { getCurrentUser, logOut } from "./services/authService";

// ---- Global styles ----
import "./index.css";

function App() {
  // ============================================================
  // currentUser STATE
  // This is the most important state in the whole app.
  // null = no one is logged in
  // { id, name, email, role, ... } = someone is logged in
  // ============================================================
  const [currentUser, setCurrentUser] = useState(null);

  // ============================================================
  // useEffect: Check localStorage for an existing session
  // This runs ONCE when the app first loads.
  // If a user was previously logged in, restore their session.
  // ============================================================
  useEffect(() => {
    const savedUser = getCurrentUser(); // From authService.js
    if (savedUser) {
      setCurrentUser(savedUser);
      console.log("✅ Session restored for:", savedUser.name);
    }
  }, []);

  // ============================================================
  // handleAuthSuccess: Called after successful login or signup
  // Updates the currentUser state so the whole app knows
  // ============================================================
  function handleAuthSuccess(user) {
    setCurrentUser(user);
  }

  // ============================================================
  // handleLogout: Called when the user clicks "Log Out"
  // ============================================================
  function handleLogout() {
    logOut();            // Clear localStorage session
    setCurrentUser(null); // Reset the state
  }

  // ============================================================
  // RENDER: The App Shell with Router + Navbar + Routes
  // ============================================================
  return (
    <BrowserRouter>
      {/* Navbar is ALWAYS visible on every page */}
      <Navbar currentUser={currentUser} onLogout={handleLogout} />

      {/* Routes: Only ONE route renders at a time based on the URL */}
      <Routes>

        {/* PUBLIC ROUTES — anyone can visit these */}
        <Route path="/" element={<LandingPage currentUser={currentUser} />} />
        <Route path="/preview/:id" element={<PreviewPage />} />
        <Route
          path="/login"
          element={<AuthPage onAuthSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/signup"
          element={<AuthPage onAuthSuccess={handleAuthSuccess} />}
        />

        {/* PROTECTED ROUTE: Only "owner" role can access the builder */}
        <Route
          path="/builder"
          element={
            <ProtectedRoute currentUser={currentUser} allowedRole="owner">
              <BuilderPage currentUser={currentUser} />
            </ProtectedRoute>
          }
        />

        {/* PROTECTED ROUTE: Only "manager" role can access the dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute currentUser={currentUser} allowedRole="manager">
              <ManagerDashboard currentUser={currentUser} />
            </ProtectedRoute>
          }
        />

        {/* CATCH-ALL: Any unknown URL redirects to home */}
        <Route path="*" element={<LandingPage currentUser={currentUser} />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
