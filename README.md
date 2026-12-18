# algoren.github.io

Portfolio site for Jerome Stephenson: full-stack, AI, and automation developer in Orlando, FL.

Live at **https://algoren.github.io**

## Stack
Next.js (App Router, static export) · TypeScript · Tailwind CSS · GitHub Pages via GitHub Actions

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site written to ./out
```

## Where things live
| Path | What |
|---|---|
| `src/content/site.ts` | All site copy: bio, project cards, links, skills |
| `src/app/page.tsx` | Home page layout |
| `.github/workflows/deploy.yml` | CI on every PR; deploy to Pages on merge to `main` |

## Workflow
1. Branch from `main`, open a pull request.
2. CI must pass (lint, type-check, build).
3. Merge into `main` → GitHub Actions builds and publishes to Pages.

The 2020 version of this site is preserved at the `legacy-2020-portfolio` tag.
