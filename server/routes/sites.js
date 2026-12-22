// ============================================================
// server/routes/sites.js — Saved generated websites
//
//   POST /api/sites              save a website the builder just generated
//   GET  /api/sites?ownerId=...  list that owner's saved sites
//   GET  /api/sites/:id          one site in full
//
// The builder calls POST after a successful generation. If this API is
// down the builder ignores the failure: localStorage still holds the
// website, so the demo keeps working offline.
// ============================================================

import { Router } from "express";
import {
  createSite,
  listSitesByOwner,
  getSiteById,
} from "../repositories/siteRepository.js";

const router = Router();

// ------------------------------------------------------------
// POST /api/sites
// ------------------------------------------------------------
router.post("/", async (req, res, next) => {
  try {
    const site = await createSite(req.body);
    res.status(201).json({ site });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// GET /api/sites?ownerId=owner-123
// ------------------------------------------------------------
router.get("/", async (req, res, next) => {
  try {
    if (!req.query.ownerId) {
      return res.status(400).json({ error: "ownerId query parameter is required" });
    }

    const sites = await listSitesByOwner(req.query.ownerId);
    res.json({ count: sites.length, sites });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// GET /api/sites/:id
// ------------------------------------------------------------
router.get("/:id", async (req, res, next) => {
  try {
    const site = await getSiteById(req.params.id);
    if (!site) {
      return res.status(404).json({ error: `No site found for "${req.params.id}"` });
    }
    res.json({ site });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "That is not a valid site id" });
    }
    next(error);
  }
});

export default router;
