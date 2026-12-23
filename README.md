# jerome-stephenson.github.io

Portfolio of **Jerome Stephenson**: full-stack developer building web apps, automations, and AI tools for growing businesses. Based in Orlando, FL.

**[Visit the site](https://jerome-stephenson.github.io)** · **[Take the 3D tour](https://jerome-stephenson.github.io/tour/)**

The site comes in two versions:

- **Standard site:** fast, plain, and easy to skim on a phone. Every project, service, and contact link is on one page.
- **The 3D tour:** an optional walk through a 1930s-noir club, with one room per project.

Both read their text from the same file, so they always match.

---

## The 3D tour

![The lobby: three doors labelled Hire Me, Invest and Work With Me, on a checkered floor](.github/readme/tour-lobby.webp)

**Level 0 · The Lobby.** Visitors pick the door that matches why they're here: *Hire Me*, *Invest*, or *Work With Me*. The door decides which rooms come first and what each room says about the project.

**Level 1 · The Projects.** Each project has its own room. Every room has a side panel covering the project and why it matters to that visitor, plus a **Next** button and a clickable route. **Hide panel** (or the **H** key) clears the screen so you can look around the room.

**Level 2 · Contact.** The tour ends with a reveal and a way to get in touch. Every room also has a framed piece of original artwork. Take the tour to find out the rest.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/tour-ballroom.webp" alt="The Ballroom: chandelier, stage and candlelit tables, with the CRC Event Management panel"><br><b>The Ballroom</b> · CRC Event Management</td>
    <td width="50%"><img src=".github/readme/tour-rooftop.webp" alt="The Rooftop: a night city skyline, a neon Skate Score sign and a skate ramp"><br><b>The Rooftop</b> · ZBK26</td>
  </tr>
  <tr>
    <td><img src=".github/readme/tour-library.webp" alt="The Library: bookshelf walls, armchairs and a reading desk with a green banker's lamp"><br><b>The Library</b> · PreOnlyi</td>
    <td><img src=".github/readme/tour-terrace.webp" alt="The Poolside Terrace: a lit pool, lounge chairs and string lights at night"><br><b>The Poolside Terrace</b> · 3ABN Pools</td>
  </tr>
  <tr>
    <td><img src=".github/readme/tour-observatory.webp" alt="The Observatory: an open starfield with orbiting planets and a brass telescope"><br><b>The Observatory</b> · Galaxy Raider Remake</td>
    <td><img src=".github/readme/tour-screening-room.webp" alt="The Screening Room: a wall of twelve TVs, one glowing gold, above cinema seats"><br><b>The Screening Room</b> · Project NRC (coming soon)</td>
  </tr>
</table>

**How it's built**
- Three.js through React Three Fiber and drei. Every room is made from simple shapes and textures drawn in code, with no 3D model files to download.
- The 3D code only loads when someone opens `/tour`, so the standard site stays fast.
- Browsers without WebGL get a link to the standard site instead.
- If a visitor has reduced motion turned on, camera movement and animations are switched off.

---

## Featured projects

### CRC Event Management
**An event-planning company's website, with a blog, a lead CRM, and a stats dashboard.** · [Live site](https://www.crceventmanagement.com/) · Repo access available on request

![The CRC Event Management home page: "Save time, reduce stress, get professional expertise."](.github/readme/crc.webp)

- Marketing site and Markdown blog (tags, author pages, pagination) for an Orlando and Tampa event planner.
- Contact and newsletter forms store leads in Postgres (Supabase) and email the owner.
- Password-protected admin CRM: a lead table with attribution on every lead, and a stats dashboard. The dashboard shows Umami traffic (page views, visitors, bounce rate) and where leads come from.
- Jest tests and a GitHub Actions gate on every change. It auto-deploys to DigitalOcean behind Cloudflare.

`Next.js` `TypeScript` `Tailwind CSS` `Supabase / Postgres` `GitHub Actions` `DigitalOcean`

### ZBK26
**A weather app for skaters, riders, and skiers, plus 01SA, a team of AI agents that run outreach.** · [Landing page](https://zeusbekind.com/) · [Live app](https://app.zeusbekind.com/) · Repo access available on request

<table>
  <tr>
    <td width="68%"><img src=".github/readme/tour-rooftop.webp" alt="ZBK26's room in the tour: the Rooftop"></td>
    <td width="32%"><img src=".github/readme/zbk-signin.webp" alt="The live ZBK app's sign-in screen on a phone"><br><sub>The live app (phone sign-in)</sub></td>
  </tr>
</table>

- React Native (Expo) app backed by three Node.js services for users, weather, and parks. A five-factor score says when conditions are right.
- Redis caching, Postgres, rate limiting, and JWT auth, deployed on DigitalOcean App Platform.
- 01SA: Python agents built with CrewAI, LangGraph, and AutoGen that find trends, write content, and handle sponsor outreach. A test mode runs them without API keys.
- Separate CI pipelines for the backend, the app, and the agents in GitHub Actions.

`React Native` `Node.js` `Python` `PostgreSQL` `Redis` `Docker` `CrewAI` `LangGraph`

### PreOnlyi
**A private journaling app that maps how your thinking connects over time.** · [Landing page](https://preonlyi.com/) · [Live app](https://preonlyi.app/) · Repo access available on request

<table>
  <tr>
    <td width="60%"><img src=".github/readme/tour-library.webp" alt="PreOnlyi's room in the tour: the Library"></td>
    <td width="40%"><img src=".github/readme/preonlyi-signin.webp" alt="The live PreOnlyi sign-in screen: 'A private place for thinking.' with an email field and a Send code button"><br><sub>The live app (passwordless sign-in)</sub></td>
  </tr>
</table>

- Passwordless sign-in by emailed code, with optional TOTP two-factor and hashed backup codes.
- Row-level security in Postgres, so every user only ever sees their own entries.
- Stripe subscriptions, trial codes, and a referral program.
- Similarity search (`pg_trgm`) links related entries. Docker builds deploy with health checks and roll back automatically.

`Next.js` `TypeScript` `Supabase / Postgres` `Stripe` `Capacitor` `Docker`

The site also covers **3ABN Pools** (my first paid client site, hand-coded before AI tools), the **Galaxy Raider Remake**, and **Project NRC** (coming soon).

---

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS 4 · Three.js with React Three Fiber and drei · GitHub Pages via GitHub Actions. No server and no paid hosting.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000 (the tour is at /tour)
npm run build      # static site written to ./out
```

## Where things live

| Path | What |
|---|---|
| `src/content/site.ts` | All site text: bio, project cards, links, skills |
| `src/content/tour.ts` | Tour text: doors, room order, per-door notes, artwork, Level 2 |
| `src/app/page.tsx` | Standard site layout |
| `src/app/tour/` and `src/components/tour/` | The 3D tour: scenes, rooms, panels |
| `public/art/` | Original artwork shown in the tour |
| `.github/readme/` | Screenshots used in this README (not deployed) |
| `.github/workflows/deploy.yml` | CI on every PR; deploys to Pages on merge to `main` |

## Workflow

1. Branch from `main` and open a pull request.
2. CI must pass (lint and build).
3. Merge into `main`. GitHub Actions builds the site and publishes it to Pages.

