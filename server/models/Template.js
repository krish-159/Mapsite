// ============================================================
// server/models/Template.js — The Template document
//
// THIS IS THE WHOLE POINT OF THE FEATURE.
// Before this, the look of a generated website was hardcoded in the
// frontend. Now a template is a real document in MongoDB: its palette,
// its layout knobs and the sections it wants are stored once and
// fetched by id, so the frontend renders whatever the database says.
//
// SHAPE OF A TEMPLATE:
//   name         "Midnight Luxe"
//   slug         "midnight-luxe"          (human-readable id, unique)
//   category     "Fine Dining"
//   palette      { primary, secondary, accent, background, surface, text, muted }
//   layout       { heroStyle, navStyle, serviceStyle, galleryStyle, radius, density, headingFont, bodyFont }
//   sections     [ { key, title, subtitle, enabled } ]   ← order = render order
//   previewImage "/templates/midnight-luxe.svg"
//   tags         ["dark", "premium"]
//   isActive     true
//   createdAt / updatedAt   (added by timestamps: true)
// ============================================================

import mongoose from "mongoose";

// The only section types the website renderer knows how to draw.
// Keeping this list here (and in the frontend) means a typo in a
// template is rejected by the database instead of silently rendering
// a blank gap on the page.
export const SECTION_KEYS = [
  "hero",
  "about",
  "services",
  "gallery",
  "video",
  "reviews",
  "hours",
  "contact",
];

// A colour must be a hex value like #1A2B3C, otherwise CSS breaks quietly.
const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const paletteSchema = new mongoose.Schema(
  {
    primary: { type: String, required: true, match: [HEX_COLOR, "primary must be a hex colour"] },
    secondary: { type: String, required: true, match: [HEX_COLOR, "secondary must be a hex colour"] },
    accent: { type: String, default: "#FFFFFF", match: [HEX_COLOR, "accent must be a hex colour"] },
    background: { type: String, default: "#FFFFFF", match: [HEX_COLOR, "background must be a hex colour"] },
    surface: { type: String, default: "#F7F7F7", match: [HEX_COLOR, "surface must be a hex colour"] },
    text: { type: String, default: "#111111", match: [HEX_COLOR, "text must be a hex colour"] },
    muted: { type: String, default: "#666666", match: [HEX_COLOR, "muted must be a hex colour"] },
  },
  { _id: false }
);

// The layout knobs. Each one maps to a CSS class the preview knows:
//   heroStyle   → .tpl-hero-split | -centered | -banner | -offset
//   serviceStyle→ .tpl-services-cards | -list | -bento
//   galleryStyle→ .tpl-gallery-grid | -masonry | -strip
//   navStyle    → .tpl-nav-classic | -minimal | -pill
//   radius/density/fonts → CSS variables
const layoutSchema = new mongoose.Schema(
  {
    heroStyle: { type: String, enum: ["split", "centered", "banner", "offset"], default: "split" },
    navStyle: { type: String, enum: ["classic", "minimal", "pill"], default: "classic" },
    serviceStyle: { type: String, enum: ["cards", "list", "bento"], default: "cards" },
    galleryStyle: { type: String, enum: ["grid", "masonry", "strip"], default: "grid" },
    radius: { type: String, default: "10px", match: [/^\d{1,2}px$/, "radius must look like 10px"] },
    density: { type: String, enum: ["compact", "cozy", "spacious"], default: "cozy" },
    headingFont: { type: String, default: "Georgia, serif" },
    bodyFont: { type: String, default: "system-ui, sans-serif" },
  },
  { _id: false }
);

const sectionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, enum: SECTION_KEYS },
    // title/subtitle are optional overrides. When they are null the
    // renderer falls back to its own default heading for that section.
    title: { type: String, default: null },
    subtitle: { type: String, default: null },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, "slug may only contain a-z, 0-9 and dashes"],
    },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, default: "", trim: true, maxlength: 400 },
    palette: { type: paletteSchema, required: true },
    layout: { type: layoutSchema, default: () => ({}) },
    sections: {
      type: [sectionSchema],
      default: [],
      // A template without a hero cannot render a website at all.
      validate: {
        validator: (list) => list.some((s) => s.key === "hero" && s.enabled !== false),
        message: "a template needs an enabled hero section",
      },
    },
    previewImage: { type: String, default: "" },
    tags: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true, // adds createdAt and updatedAt for free
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        return ret;
      },
    },
  }
);

// Listing the gallery is always "active templates, newest first",
// so index the field we filter on.
templateSchema.index({ isActive: 1, createdAt: -1 });

const Template = mongoose.models.Template || mongoose.model("Template", templateSchema);

export default Template;
