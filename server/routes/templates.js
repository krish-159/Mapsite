// ============================================================
// server/routes/templates.js — The template endpoints
//
//   GET    /api/templates                  list every active template
//   GET    /api/templates/meta/categories  the category names in use
//   GET    /api/templates/:idOrSlug        one template (id OR slug)
//   POST   /api/templates                  create a template
//   PUT    /api/templates/:idOrSlug        update a template
//   DELETE /api/templates/:idOrSlug        remove a template
//
// These handlers do HTTP only: read the request, call the repository,
// shape the response. They never talk to Mongoose directly, so the
// database can be swapped behind the repository without touching them.
// ============================================================

import { Router } from "express";
import {
  listTemplates,
  getTemplateByIdOrSlug,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  listCategories,
} from "../repositories/templateRepository.js";
import { describeConnection } from "../config/database.js";

const router = Router();

// ------------------------------------------------------------
// GET /api/templates
// Optional query: ?category=Fine%20Dining  &all=true (include inactive)
// ------------------------------------------------------------
router.get("/", async (req, res, next) => {
  try {
    const templates = await listTemplates({
      includeInactive: req.query.all === "true",
      category: req.query.category,
    });

    res.json({
      count: templates.length,
      source: "database",
      database: describeConnection().dbName,
      templates,
    });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// GET /api/templates/meta/categories
// Declared BEFORE /:idOrSlug or Express would treat "meta" as an id.
// ------------------------------------------------------------
router.get("/meta/categories", async (_req, res, next) => {
  try {
    const categories = await listCategories();
    res.json({ count: categories.length, categories });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// GET /api/templates/:idOrSlug
// ------------------------------------------------------------
router.get("/:idOrSlug", async (req, res, next) => {
  try {
    const template = await getTemplateByIdOrSlug(req.params.idOrSlug);
    if (!template) {
      return res.status(404).json({ error: `No template found for "${req.params.idOrSlug}"` });
    }
    res.json({ template });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// POST /api/templates
// ------------------------------------------------------------
router.post("/", async (req, res, next) => {
  try {
    const template = await createTemplate(req.body);
    res.status(201).json({ template });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A template with that slug already exists" });
    }
    next(error);
  }
});

// ------------------------------------------------------------
// PUT /api/templates/:idOrSlug — partial update
// ------------------------------------------------------------
router.put("/:idOrSlug", async (req, res, next) => {
  try {
    const template = await updateTemplate(req.params.idOrSlug, req.body);
    if (!template) {
      return res.status(404).json({ error: `No template found for "${req.params.idOrSlug}"` });
    }
    res.json({ template });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A template with that slug already exists" });
    }
    next(error);
  }
});

// ------------------------------------------------------------
// DELETE /api/templates/:idOrSlug
// ------------------------------------------------------------
router.delete("/:idOrSlug", async (req, res, next) => {
  try {
    const deleted = await deleteTemplate(req.params.idOrSlug);
    if (!deleted) {
      return res.status(404).json({ error: `No template found for "${req.params.idOrSlug}"` });
    }
    res.json({ deleted: true, slug: deleted.slug });
  } catch (error) {
    next(error);
  }
});

export default router;
