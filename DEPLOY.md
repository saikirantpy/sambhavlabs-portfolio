# Deployment Guide

All static hosts use SPA fallback so `/projects/:slug` works on refresh.

- **Vercel:** Connect repo — `vercel.json` handles SPA rewrites automatically.
- **Netlify / Cloudflare Pages:** Build command `npm run build`, output directory `dist`. `public/_redirects` handles SPA rewrites automatically.
- **GitHub Pages:** Set `base: '/<repo-name>/'` in `vite.config.ts` and switch `BrowserRouter` to `HashRouter` (or add a `404.html` redirect).
- **AWS S3 + CloudFront:** Upload `dist/` to a private S3 bucket fronted by CloudFront (OAC), and map 403/404 error responses to `/index.html` with HTTP 200.
- **Docker + Nginx:**
  ```bash
  docker build -t sambhavlabs-portfolio .
  docker run -p 80:80 sambhavlabs-portfolio
  ```
