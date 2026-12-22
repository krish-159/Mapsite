// ============================================================
// server/models/Site.js — A generated website
//
// The builder produces a website from a business link. Saving it here
// means generated sites live with the templates in the database instead
// of only in the browser's localStorage.
//
// The localStorage copy stays: the login model was not changed, and the
// manager dashboard still reads it. This collection is the durable record.
// ============================================================

import mongoose from "mongoose";

const siteSchema = new mongoose.Schema(
  {
    // The localStorage user id of the owner who built the site.
    ownerId: { type: String, required: true, index: true },
    ownerName: { type: String, default: "" },

    businessName: { type: String, required: true, trim: true },

    // Which template document was used. Stored as both id and slug so the
    // record survives the template being edited or removed.
    templateId: { type: String, default: null },
    templateSlug: { type: String, default: null },
    templateName: { type: String, default: null },

    // The full render inputs, exactly as the frontend used them.
    websiteContent: { type: mongoose.Schema.Types.Mixed, required: true },
    apifyData: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        return ret;
      },
    },
  }
);

const Site = mongoose.models.Site || mongoose.model("Site", siteSchema);

export default Site;
