// ============================================================
// server/seed/seedTemplates.js — Write the starter templates
//
// Reads shared/templates.json (the same file the frontend bundles as its
// offline fallback) and upserts each template by slug through the
// repository. Running it twice is safe: existing templates are updated,
// not duplicated.
//
//   npm run seed
// ============================================================

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { connectToDatabase, disconnectFromDatabase } from "../config/database.js";
import { upsertTemplateBySlug, countTemplates } from "../repositories/templateRepository.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const seedFile = path.join(here, "..", "..", "shared", "templates.json");

async function seed() {
  const raw = await fs.readFile(seedFile, "utf8");
  const templates = JSON.parse(raw);

  const connection = await connectToDatabase();
  console.log(`🌱 Seeding ${templates.length} templates into "${connection.name}"`);

  let created = 0;
  let updated = 0;

  for (const template of templates) {
    const result = await upsertTemplateBySlug(template);

    if (result.created) {
      created += 1;
      console.log(`   + created ${result.template.slug}`);
    } else {
      updated += 1;
      console.log(`   ↻ updated ${result.template.slug}`);
    }
  }

  const total = await countTemplates();
  console.log(`✅ Seed complete — ${created} created, ${updated} updated, ${total} in the collection`);

  await disconnectFromDatabase();
}

seed().catch(async (error) => {
  console.error("❌ Seed failed:", error.message);
  await disconnectFromDatabase().catch(() => {});
  process.exit(1);
});
