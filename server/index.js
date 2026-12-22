// ============================================================
// server/index.js — The Mapsite API
//
// WHY THIS SERVER EXISTS:
// Mapsite used to be frontend-only, and the look of every generated
// website was hardcoded in React. The mentor asked for template
// selection stored in a database, so this small Express server owns the
// templates (and the saved sites): the gallery reads them from MongoDB
// instead of from a constant in the bundle.
//
// LAYERS, top to bottom:
//   routes/         HTTP only — read the request, shape the response
//   repositories/   the only place that queries a collection
//   models/         Mongoose schemas
//   config/         the one connection, from .env
//
// That split is deliberate: the database engine is still being compared,
// so a swap should be a repository + config change, not a rewrite.
//
// WHAT IT DOES NOT DO (on purpose):
// - It does not touch the Apify or Gemini calls. Those still run in the
//   browser, exactly as before, so the scraping pipeline is unchanged.
// - It has no auth. Mapsite's login is still the localStorage demo in
//   src/services/authService.js. Adding real auth is a separate job.
//
// RUN IT:
//   npm run server      (the API)
//   npm run seed        (write the five starter templates into Atlas)
// ============================================================

import "dotenv/config";
import express from "express";
import cors from "cors";

import { connectToDatabase, describeConnection, isConnected } from "./config/database.js";
import { countTemplates } from "./repositories/templateRepository.js";
import { countSites } from "./repositories/siteRepository.js";
import templateRoutes from "./routes/templates.js";
import siteRoutes from "./routes/sites.js";
import businessRoutes from "./routes/business.js";

const PORT = process.env.PORT || 5000;

const app = express();

// ------------------------------------------------------------
// MIDDLEWARE
// ------------------------------------------------------------
// CORS: during development Vite runs on :5173 and this API on :5000.
// In production the frontend is served from anywhere, so we allow the
// origin list from .env, or everything when it is not set.
const allowedOrigins = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins.includes("*") ? true : allowedOrigins }));

// The scrape and generate endpoints accept the scraped business object, which
// includes reviews, photos and hours, so the body limit is generous.
app.use(express.json({ limit: "2mb" }));

// A one-line log per request. Useful during a viva when the examiner
// asks "how do you know the frontend actually called the API?".
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl}`);
  next();
});

// ------------------------------------------------------------
// ROUTES
// ------------------------------------------------------------
// Health check: reports whether the database is actually connected and
// how much data is stored, so a blank gallery can be diagnosed in one
// request.
app.get("/api/health", async (_req, res) => {
  const connection = describeConnection();

  let templateCount = null;
  let siteCount = null;

  try {
    if (isConnected()) {
      templateCount = await countTemplates();
      siteCount = await countSites();
    }
  } catch (error) {
    templateCount = null;
    siteCount = null;
  }

  res.json({
    status: connection.database === "connected" ? "ok" : "degraded",
    ...connection,
    templateCount,
    siteCount,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.use("/api/templates", templateRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api", businessRoutes);

// Anything else under /api is a 404 in JSON, not an HTML error page.
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Unknown API route" });
});

// ------------------------------------------------------------
// ERROR HANDLER
// Turns Mongoose validation errors into a 400 with the field names,
// so a bad POST from Postman explains itself.
// ------------------------------------------------------------
app.use((error, _req, res, _next) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      error: "Request failed validation",
      details: Object.values(error.errors).map((item) => item.message),
    });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for ${error.path}` });
  }

  console.error("❌ API error:", error);
  res.status(error.statusCode || 500).json({ error: error.message || "Internal server error" });
});

// ------------------------------------------------------------
// START: connect to the database first, then listen.
// If the database refuses us we print the real reason and stop, instead
// of serving an API that answers every request with an empty list.
// ------------------------------------------------------------
async function start() {
  try {
    await connectToDatabase();
  } catch (error) {
    console.error("❌ Could not connect to MongoDB:", error.message);
    console.error(
      "   Check MONGODB_URI in .env, and that your Atlas cluster allows your IP (0.0.0.0/0 for a demo)."
    );
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 API listening on http://localhost:${PORT}`);
    console.log(`   GET http://localhost:${PORT}/api/health`);
    console.log(`   GET http://localhost:${PORT}/api/templates`);
  });
}

start();
