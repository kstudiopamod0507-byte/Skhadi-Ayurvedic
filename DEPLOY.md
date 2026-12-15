# Skhadi Ayurvedic — Deployment Guide (Cloudflare Workers, Pages & GitHub)

## Option 1: Cloudflare Workers (GitHub Integration or CLI — Includes `/admin` SPA Routing)
1. Push the contents of `skhadi-ayurvedic-project.zip` to your GitHub repository (`main` branch).
2. In **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
3. `wrangler.toml` configures `directory = "./dist"` and `not_found_handling = "single-page-application"`, and `.nvmrc` / `.node-version` pin **Node 22** with `package-lock.json` for deterministic `npm ci` builds. Direct navigation and refresh on `/admin` work with zero 404 errors.

## Option 2: Cloudflare Pages (Direct Upload or Git)
- **Direct Upload**: Upload `skhadi-ayurvedic-dist.zip` (or the `dist/` folder) in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload**. `dist/_redirects` handles `/admin` SPA routing automatically.
- **Git Integration (Pages)**: Set **Build command** to `npm run build` and **Build output directory** to `dist` (note: remove `wrangler.toml` if creating a Cloudflare Pages Git project instead of a Cloudflare Worker).

## Option 3: GitHub Pages
1. Push the contents of `skhadi-ayurvedic-project.zip` to your GitHub repository (`main` branch).
2. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` runs on Node 22 (`npm ci`, `npm run lint`, `npm run build`) and publishes automatically (access admin on GitHub Pages via `#/admin`). If GitHub Pages is not enabled (e.g. repo is used only for Cloudflare), the workflow still runs CI build checks cleanly without failing.
