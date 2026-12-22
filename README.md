# Mapsite

Mapsite takes a Google Maps business link, pulls the business data, has Gemini
write the website copy, and renders a complete website preview the manager can
hand to the business.

This version adds the feature the mentor asked for: **website templates are
stored in MongoDB and fetched from the database**, instead of being hardcoded in
the frontend. You pick a template first, and the generated website is drawn in
that template's colours, layout and section order.

---

## 1. Repository layout

```
client/                      the React app (Vite)
  src/pages/TemplateGalleryPage.jsx   the template picker (new screen)
  src/components/builder/AgencyPreview.jsx  renders a site in the chosen template
  src/services/templateService.js     reads templates from the API
  src/services/siteService.js         saves a generated site to the API
  src/services/apifyService.js        Apify -> Gemini Search -> mock data
  src/services/geminiService.js       Gemini -> website JSON -> fallback content
  src/data/templateFallback.js        the bundled templates used when the API is down

server/                      the API (Node + Express + Mongoose)
  index.js                   app, health check, error handling
  config/database.js         THE one connection, reading MONGODB_URI from .env
  repositories/              THE only code that queries a collection
    templateRepository.js      listTemplates, getTemplateByIdOrSlug, createTemplate, ...
    siteRepository.js          createSite, listSitesByOwner, getSiteById
  models/Template.js         template schema (palette, layout, sections)
  models/Site.js             a saved generated website
  routes/templates.js        the template endpoints (HTTP only)
  routes/sites.js            the saved-site endpoints (HTTP only)
  seed/seedTemplates.js      writes the five starter templates into MongoDB

shared/templates.json        the five starter templates, used by both sides
```

### The layers, and why

```
routes/         HTTP only: read the request, call the repository, shape the response
repositories/   the only code that queries a collection
models/         Mongoose schemas
config/         the single database connection, reading MONGODB_URI from .env
```

Nothing outside `server/config/database.js` reads `MONGODB_URI`, and nothing
outside `server/repositories/` builds a query. The database choice for this
project is still being compared, so swapping engines should mean rewriting those
files, not the routes, the seed script or the frontend.

---

## 2. Run it locally

Two terminals, one per folder.

**Terminal 1 — the API**

```bash
cd server
npm install
cp .env.example .env      # then paste your Atlas connection string
npm run seed              # writes the five templates into MongoDB (safe to re-run)
npm run dev               # http://localhost:5000
```

**Terminal 2 — the app**

```bash
cd client
npm install
cp .env.example .env      # leave VITE_API_URL empty for local development
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:5000`, so no CORS setup
is needed locally.

Log in as the seeded manager (`Nitinpatel.myname10@gmail.com`) to see the
dashboard, or sign up as a business owner to reach **Templates** and **My Website**.

### The flow

1. **Templates** — five designs loaded from MongoDB. Each card shows the real
   palette and layout stored in that document.
2. **Use this template** — the choice goes to `/builder?template=<id>`.
3. **Paste a Google Maps link → Generate My Website** — Apify scrapes, Gemini
   writes, and the preview renders in the chosen template.

---

## 3. Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/health` | API status, database name, template and site counts |
| GET | `/api/templates` | every active template (optional `?category=`, `?all=true`) |
| GET | `/api/templates/meta/categories` | the category names in use |
| GET | `/api/templates/:idOrSlug` | one template, by Mongo id **or** slug |
| POST | `/api/templates` | create a template |
| PUT | `/api/templates/:idOrSlug` | partial update |
| DELETE | `/api/templates/:idOrSlug` | delete |
| POST | `/api/sites` | save a generated website |
| GET | `/api/sites?ownerId=...` | that owner's saved sites, newest first |
| GET | `/api/sites/:id` | one saved site in full |

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/templates
curl http://localhost:5000/api/templates/midnight-luxe
```

Add a template without touching the frontend:

```bash
curl -X POST http://localhost:5000/api/templates \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Look","category":"Test","palette":{"primary":"#0B5FFF","secondary":"#00A3A3"}}'
```

It appears in the gallery on the next page load, because the gallery reads the
database rather than a constant.

---

## 4. The template document

```json
{
  "name": "Midnight Luxe",
  "slug": "midnight-luxe",
  "category": "Fine Dining",
  "palette": { "primary": "#C9A227", "secondary": "#7A5C12", "accent": "#F3E4B3",
               "background": "#0E1013", "surface": "#171A20",
               "text": "#F4F1EA", "muted": "#9BA1AC" },
  "layout":  { "heroStyle": "split", "navStyle": "minimal", "serviceStyle": "list",
               "galleryStyle": "masonry", "radius": "4px", "density": "spacious",
               "headingFont": "'Playfair Display', Georgia, serif",
               "bodyFont": "'Inter', system-ui, sans-serif" },
  "sections": [
    { "key": "hero", "title": null, "subtitle": null, "enabled": true },
    { "key": "services", "title": "Signature Offerings", "subtitle": null, "enabled": true }
  ],
  "previewImage": "/templates/midnight-luxe.svg",
  "tags": ["dark", "premium"],
  "isActive": true
}
```

- `sections` order **is** the render order. Set `enabled: false` to drop a section.
- `title` / `subtitle` override the renderer's default heading for that section.
- Allowed values: hero `split | centered | banner | offset`, nav `classic | minimal | pill`,
  services `cards | list | bento`, gallery `grid | masonry | strip`,
  density `compact | cozy | spacious`.

The five starter templates are deliberately different: dark gold fine dining,
airy teal salon, hard-edged editorial studio, warm terracotta cafe, and a clean
indigo professional-services look.

---

## 5. When the API is not available

Two cases, both handled, both visible in the UI:

**The API answers slowly (free hosting waking up).** The gallery waits, then
retries once, and says "The template API is waking up. Retrying once…" with a
note that free hosting sleeps when idle.

**The API never answers.** The gallery and the builder fall back to
`client/src/data/templateFallback.js` (the same JSON that was seeded) and say so:

- gallery: an amber banner — "Showing local templates — the template API did not
  answer… These are the copies bundled with the app, not the ones in the database."
- builder: a `local copy` tag next to the template name, plus a warning strip.

Saving a generated site is best-effort for the same reason: if the API is down,
the site still saves to localStorage and the dashboard still works.

---

## 6. Deploy (free tiers)

Three pieces: **Atlas** (database), **Render** (API), **Vercel** (app).
Do Render first, because Vercel needs the API URL.

### 6a. Render — the API

1. Sign in at <https://dashboard.render.com> with the GitHub account that owns the repository.
2. Click the **New** button at the top right.
3. Click **Web Service** in the menu that opens.
4. On the "Create a new Web Service" page, find the Mapsite repository and click **Connect**.
5. In the **Name** field, type `mapsite-api`.
6. In the **Root Directory** field, type `server`.
7. In the **Build Command** field, type `npm install`.
8. In the **Start Command** field, type `npm start`.
9. In the **Instance Type** list, keep **Free** selected.
10. Click **Add Environment Variable**.
11. In the **Key** field type `MONGODB_URI`.
12. In the **Value** field paste your Atlas connection string (the one from `server/.env`), then click **Add**.
13. Click **Add Environment Variable** again.
14. In the **Key** field type `CORS_ORIGIN`, and in the **Value** field type `*` for now. Click **Add**.
15. Click the **Deploy Web Service** button.
16. Wait until the log shows `🚀 API listening on`. The service URL is at the top of the page, like `https://mapsite-api.onrender.com`. Copy it.

### 6b. Vercel — the app

1. Sign in at <https://vercel.com> with the same GitHub account.
2. Click the **Add New** button at the top right.
3. Click **Project** in the menu.
4. On the "Import Git Repository" screen, find the Mapsite repository and click **Import**.
5. On the "Configure Project" screen, click **Edit** next to **Root Directory**.
6. Choose `client` in the list and click **Continue**.
7. Leave **Framework Preset** as `Vite`, **Build Command** as `npm run build`, **Output Directory** as `dist`.
8. Click **Environment Variables** to open that section.
9. In the **Key** field type `VITE_API_URL`.
10. In the **Value** field paste the Render URL from step 6a.16, then click **Add**.
11. Click the **Deploy** button.
12. When the deployment finishes, click **Visit**. The browser opens your live site; copy its URL from the address bar.

### 6c. Close the loop on Render

1. Go back to the Render dashboard and open the `mapsite-api` service.
2. Click **Environment** in the left sidebar.
3. Click **Edit** next to `CORS_ORIGIN`.
4. Replace `*` with your Vercel URL from step 6b.12 (for example `https://mapsite.vercel.app`).
5. Click **Save Changes**. Render redeploys automatically.
6. When the log shows `🚀 API listening on` again, open the Vercel site, log in, and open **Templates**. The green banner should read "5 templates loaded from the database (mapsite)."

### Atlas

Nothing to do if you are reusing the cluster this project was built on: its
network access already allows `0.0.0.0/0`, which is what Render needs.

For a brand new cluster: sign in at <https://cloud.mongodb.com>, open
**Network Access** in the left sidebar, click **Add IP Address**, click
**Allow Access From Anywhere**, and confirm with **Confirm**. Then copy the
connection string from **Database** → **Connect** → **Drivers** and put it in
`server/.env` locally and in Render's `MONGODB_URI`.

### Free-tier behaviour to expect

- The Render service sleeps after about 15 minutes of no traffic. The next
  request takes 30–60 seconds to answer; the gallery shows the waking-up state
  and retries once, then falls back to the bundled templates with a banner if it
  still is not up.
- After a cold start the gallery loads from Atlas again on the next refresh.

---

## 7. Notes

- `.env` files are git-ignored in both folders. `server/.env` holds the database
  password; `client/.env` holds the API URL and optional scraper keys.
- The login is still the original localStorage demo (`client/src/services/authService.js`)
  with a seeded manager. It was not changed.
- After a successful generation the builder also posts the site to
  `POST /api/sites`, so the record lives in MongoDB next to the templates.
- `client/src/App.jsx` waits for the saved session before rendering routes.
  Without that, refreshing `/templates` or `/builder` bounced a logged-in user to
  the login screen.
- Apify and Gemini keys are optional. Without them the scraper chain ends at the
  built-in mock business, which is what a demo uses anyway.
- Template fonts use system fallbacks, so the app needs no font CDN.
