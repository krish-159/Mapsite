// ============================================================
// ProtectedRoute.jsx — Route Guard Component
//
// WHAT THIS DOES:
// Some pages should only be visible to logged-in users.
// Some pages should only be visible to specific roles.
//
// This component wraps around those pages. If the user doesn't
// have access, it redirects them to the correct place.
//
// HOW TO USE IT (in App.jsx):
//   <ProtectedRoute currentUser={user} allowedRole="owner">
//     <BuilderPage />
//   </ProtectedRoute>
// ============================================================

import { Navigate } from "react-router-dom";

function ProtectedRoute({ currentUser, allowedRole, children }) {
  // CASE 1: User is not logged in at all
  // Send them to the login page
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // CASE 2: User is logged in, but doesn't have the right role
  // A "manager" trying to access the Builder page → send to dashboard
  // An "owner" trying to access the Manager Dashboard → send to builder
  if (allowedRole && currentUser.role !== allowedRole) {
    // If they're a manager going somewhere wrong, send to dashboard
    if (currentUser.role === "manager") {
      return <Navigate to="/dashboard" replace />;
    }
    // If they're an owner going somewhere wrong, send to builder
    if (currentUser.role === "owner") {
      return <Navigate to="/builder" replace />;
    }
  }

  // CASE 3: All checks passed — show the protected page
  return children;
}

export default ProtectedRoute;
