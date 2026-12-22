// ============================================================
// ManagerDashboard.jsx — Agency Manager's Control Panel
//
// WHAT THIS PAGE DOES:
// This page is ONLY accessible to users with role="manager".
// It reads all registered users from localStorage and shows:
//   - Summary stats (total users, websites generated, etc.)
//   - A table of all business owners and their status
//
// Props received: { currentUser }
// ============================================================

import { useState, useEffect } from "react";
import { getAllUsers } from "../services/authService";
import "./ManagerDashboard.css";

function ManagerDashboard({ currentUser }) {
  // State to hold the list of all users (read from localStorage)
  const [allUsers, setAllUsers] = useState([]);

  // ============================================================
  // useEffect: Load all users when the page first opens
  // The empty [] means this only runs once on mount
  // ============================================================
  useEffect(() => {
    const users = getAllUsers();
    
    // Filter out manager accounts — we only want to show business owners
    const businessOwners = users.filter((u) => u.role === "owner");
    setAllUsers(businessOwners);
  }, []);

  // ============================================================
  // Calculate stats for the summary cards
  // ============================================================
  const totalOwners = allUsers.length;
  const websitesGenerated = allUsers.filter((u) => u.websiteData !== null).length;
  const pendingWebsites = totalOwners - websitesGenerated;

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="dashboard-page page-enter">
      <div className="container">

        {/* ---- Dashboard Header ---- */}
        <div className="dashboard-header">
          <div>
            <div className="badge">Agency Manager</div>
            <h1 className="dashboard-title">
              Welcome back, <span className="gradient-text">{currentUser.name}</span>
            </h1>
            <p className="dashboard-subtitle">
              Here's an overview of all Mapsite clients and their generated websites.
            </p>
          </div>
          <div className="dashboard-date">
            📅 {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        {/* ---- Summary Stat Cards ---- */}
        <div className="stats-grid">
          <div className="stat-card glass-card">
            <div className="stat-icon">👥</div>
            <div className="stat-number">{totalOwners}</div>
            <div className="stat-label">Total Business Owners</div>
          </div>

          <div className="stat-card glass-card">
            <div className="stat-icon">🌐</div>
            <div className="stat-number">{websitesGenerated}</div>
            <div className="stat-label">Websites Generated</div>
          </div>

          <div className="stat-card glass-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-number">{pendingWebsites}</div>
            <div className="stat-label">Pending (No Website Yet)</div>
          </div>

          <div className="stat-card glass-card">
            <div className="stat-icon">📈</div>
            <div className="stat-number">
              {totalOwners > 0
                ? Math.round((websitesGenerated / totalOwners) * 100)
                : 0}%
            </div>
            <div className="stat-label">Conversion Rate</div>
          </div>
        </div>

        {/* ---- Clients Table ---- */}
        <div className="dashboard-table-section glass-card">
          <div className="table-header">
            <h2 className="table-title">All Registered Business Owners</h2>
            <span className="table-count">{totalOwners} clients</span>
          </div>

          {allUsers.length === 0 ? (
            /* Empty state: no users signed up yet */
            <div className="table-empty">
              <div className="table-empty-icon">📭</div>
              <h3>No clients yet</h3>
              <p>Business owners will appear here once they sign up for Mapsite.</p>
            </div>
          ) : (
            /* The actual table */
            <div className="table-wrap">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Owner Name</th>
                    <th>Email</th>
                    <th>Business Name</th>
                    <th>Joined On</th>
                    <th>Website Status</th>
                    <th>Generated On</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((user, index) => (
                    <tr key={user.id} className="table-row">
                      <td className="table-index">{index + 1}</td>

                      {/* Owner's name */}
                      <td>
                        <div className="table-name-cell">
                          {/* Avatar: first letter of their name */}
                          <div className="table-avatar">
                            {user.name[0].toUpperCase()}
                          </div>
                          <span className="table-name">{user.name}</span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="table-email">{user.email}</td>

                      {/* Business name (set after website generation) */}
                      <td className="table-business">
                        {user.businessName ? (
                          <span className="biz-name-tag">{user.businessName}</span>
                        ) : (
                          <span className="table-muted">Not generated yet</span>
                        )}
                      </td>

                      {/* Date they signed up */}
                      <td className="table-date">
                        {new Date(user.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* Website status badge */}
                      <td>
                        {user.websiteData ? (
                          <span className="status-badge status-done">✓ Generated</span>
                        ) : (
                          <span className="status-badge status-pending">⏳ Pending</span>
                        )}
                      </td>

                      {/* Date website was generated */}
                      <td className="table-date">
                        {user.websiteGeneratedAt ? (
                          new Date(user.websiteGeneratedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        ) : (
                          <span className="table-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ---- Info Note ---- */}
        <div className="dashboard-note">
          💡 <strong>Note:</strong> All data is stored locally in this browser's localStorage.
          In a production app, this would connect to a live database.
        </div>

      </div>
    </div>
  );
}

export default ManagerDashboard;
