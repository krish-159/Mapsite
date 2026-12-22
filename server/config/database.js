// ============================================================
// server/config/database.js — The ONLY place that knows the database
//
// WHY THIS FILE EXISTS:
// The project may switch database engines later (the database choice is
// still being compared), so the connection lives in one small config
// module. Nothing else in the codebase reads MONGODB_URI, and nothing
// else calls mongoose.connect(). Swapping engines means editing this
// file and the repository modules, not the routes or the frontend.
//
// The connection string comes from .env, so it never lives in git.
// ============================================================

import "dotenv/config";
import mongoose from "mongoose";

// How long Mongoose waits for the cluster before giving up. Atlas free
// clusters can be asleep, so we allow a little patience on the first
// connect but still fail loudly instead of hanging.
const CONNECT_TIMEOUT_MS = 20000;

/**
 * The connection string, read in exactly one place.
 * Throws a readable error when .env was not set up.
 */
export function getDatabaseUri() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env and paste your Atlas connection string."
    );
  }

  return uri;
}

/**
 * Connect to the database named in MONGODB_URI.
 * Safe to call more than once: an open connection is reused.
 */
export async function connectToDatabase() {
  const uri = getDatabaseUri();

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS,
  });

  console.log(
    `✅ MongoDB connected — db "${mongoose.connection.name}" on ${mongoose.connection.host}`
  );

  return mongoose.connection;
}

/**
 * Close the connection (used by the seed script so the process exits).
 */
export async function disconnectFromDatabase() {
  await mongoose.disconnect();
}

/**
 * A small, safe summary of the connection for /api/health.
 * We never return the URI itself: it contains the database password.
 */
export function describeConnection() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return {
    database: states[mongoose.connection.readyState] || "unknown",
    dbName: mongoose.connection.name || null,
    host: mongoose.connection.host || null,
  };
}

/**
 * Is the database usable right now?
 */
export function isConnected() {
  return mongoose.connection.readyState === 1;
}
