# SimplDSC — Verification & Test Report

**Verification Date:** 2026-12-14

## 1. Frontend Production Build & Static Pre-Rendering
- **Command:** `npm --prefix frontend run build` (`craco build && node scripts/generate-static-pages.js`)
- **Result:** Exit code `0` (`Compiled successfully.`)
- **Bundle Size Improvement:** Main gzipped JS reduced to `196.68 kB` (`-82.84 kB`), split across `38` lazy route chunk files in `frontend/build/static/js/`.
- **Static Pre-Rendering:** `39` canonical routes generated in `frontend/build/`, including `/`, `/products`, 6 `/products/:slug` routes, `/blog`, `/shipping`, 6 `noindex` portal routes, and all 13 SEO landing pages.

## 2. Generated HTML & Config Spot Checks
Verified via Node inspection script on built artifacts:
- `frontend/build/index.html`: Title `"Buy Digital Signature Certificate Online | SimplDSC"`, canonical `"https://www.simpldsc.com/"`, `checkout.razorpay.com` absent (`false`).
- `frontend/build/class-3-dsc/index.html`: Title `"Buy Class 3 Digital Signature Certificate Online | SimplDSC"`, canonical `"https://www.simpldsc.com/class-3-dsc"`, `robots: index, follow...`.
- `frontend/build/products/class-3-dsc/index.html`: Contains `/products/product-class-3-dsc-card.webp` in product metadata/schema (`hasWebp: true`).
- `frontend/build/blog/index.html`: Canonical `"https://www.simpldsc.com/blog"`.
- `frontend/build/shipping/index.html`: Canonical `"https://www.simpldsc.com/shipping"`.
- `frontend/build/admin/index.html`: `robots: noindex, nofollow`.
- `vercel.json` and `frontend/vercel.json`: Both parsed cleanly as valid JSON.

## 3. Backend Checks
- **Python Syntax (`py_compile`) & AST Verification:**
  - Verified with `cpython-3.12.16`: `backend/server.py`, `backend/blog_routes.py`, `backend/admin_routes.py`, `backend/agent_routes.py`, and `backend/seed.py` all passed `py_compile` and `ast.parse` with exit code `0`.
- **`blog_routes.py` Helper Verification:**
  - Verified `slugify("Class 3 DSC Price!") == "class-3-dsc-price"`.
  - Verified `sanitize_blog_html(...)` strips `<script>` tags, inline `on*` event handlers, and `javascript:` URIs.
  - Verified `DRAFT_ARTICLES` contains `10` articles with `10` unique slugs.
- **Note on Full FastAPI Integration Tests:** `backend/venv` contains Windows Python 3.13 compiled `.pyd` binaries (`cp313`), while only `cpython-3.12.16` is present on this host; full live FastAPI/MongoDB runtime tests should be executed in the Python 3.13 Render/CI environment.

