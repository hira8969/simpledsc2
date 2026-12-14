# SimplDSC — SEO Deployment & Operations Guide

## 1. Environment Variables (Frontend — Vercel)
Configure these optional environment variables in Vercel Project Settings when ready to activate measurement and webmaster verification:
- `REACT_APP_BACKEND_URL=https://simpledsc-3.onrender.com`
- `REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX` (optional GA4 measurement ID)
- `REACT_APP_GTM_ID=GTM-XXXXXXX` (optional Google Tag Manager container ID)
- `REACT_APP_GSC_VERIFICATION=<google-site-verification-token>` (optional)
- `REACT_APP_BING_VERIFICATION=<bing-msvalidate-token>` (optional)

> Note: Analytics helpers in [frontend/src/lib/analytics.js](file:///d:/simpledsc2/frontend/src/lib/analytics.js) safely no-op if IDs are unset and strip PII fields before dispatching events.

## 2. Backend Deployment (Render)
- Deploy `backend/` (`server.py` + `blog_routes.py`).
- On startup, `on_startup()` automatically:
  1. Creates unique index on `db.blogs.slug`.
  2. Seeds the **10 initial DSC blog articles in `draft` status** via `seed_draft_blogs()` (non-destructive; only inserts missing slugs).
- Confirm live endpoints after deploy:
  - `GET https://simpledsc-3.onrender.com/api/sitemap.xml`
  - `GET https://simpledsc-3.onrender.com/api/robots.txt`
  - `GET https://simpledsc-3.onrender.com/api/blogs`

## 3. Frontend Deployment (Vercel)
- Deploy `frontend/` (or repo root using [vercel.json](file:///d:/simpledsc2/vercel.json)).
- Build runs `craco build && node scripts/generate-static-pages.js`, outputting 39 pre-rendered HTML routes in `frontend/build/`.
- Verify production rewrites after deploy:
  - `https://www.simpldsc.com/sitemap.xml` returns `application/xml` from Render backend.
  - `https://www.simpldsc.com/robots.txt` returns updated disallow rules + sitemap URL.

## 4. Publishing Draft Blog Articles
1. Sign in to `https://www.simpldsc.com/admin`.
2. Open **Blog & SEO** (`/admin/blogs`).
3. Review, edit, and click **Publish** on any of the 10 seeded draft articles.
4. Published posts immediately appear on `/blog`, `/blog/:slug`, and `/sitemap.xml`.

