// All portfolio copy lives here so the design pass can restyle the site
// without touching content, and content edits never touch layout code.

export type LinkButton = { label: string; href?: string; note?: string };

export type Entry = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links: LinkButton[];
  status?: string;
};

export const profile = {
  name: "Jerome Stephenson",
  handle: "AlgoRen",
  location: "Orlando, FL",
  headline: "Full-stack developer building web apps, automations, and AI tools for growing businesses.",
  bio: [
    "I build and run production software for small and mid-size businesses: client-facing websites with their own CRM, secure web apps with two-factor sign-in and billing, and multi-agent AI systems that take repetitive work off people's plates.",
    "Before writing code full time I spent years in software sales, technical support, and print design. That's why I build for how clients and teams actually work, and why I can explain a technical tradeoff in plain language.",
  ],
  email: "jstephenson96@live.com",
  github: "https://github.com/AlgoRen",
};

export const services: Entry[] = [
  {
    slug: "crc-event-management",
    name: "CRC Event Management",
    tagline: "Event planning company site with a blog, lead CRM and stats dashboard",
    summary:
      "Marketing site and blog for an Orlando and Tampa event planner, extended with lead capture and a password-protected admin area where the owner manages leads and sees site traffic and which channels bring in business.",
    highlights: [
      "Blog written in Markdown, with tags, author pages, and pagination",
      "Contact and newsletter APIs that store leads in Postgres (Supabase) and email the owner",
      "Admin CRM with a lead table and attribution tracking on every lead",
      "Stats dashboard: page views, unique visitors, visits, and bounce rate from Umami, plus a breakdown of where leads come from",
      "Jest tests and a GitHub Actions gate on every change; auto-deploys to DigitalOcean behind Cloudflare",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase / Postgres", "GitHub Actions", "DigitalOcean"],
    links: [
      { label: "Visit live site", href: "https://www.crceventmanagement.com/" },
      { label: "View repo", note: "Repo access available on request" },
      { label: "Design decisions", note: "Write-up coming soon" },
    ],
  },
  {
    slug: "3abn-pools",
    name: "3ABN Pools",
    tagline: "The original website for a Central Florida pool contractor",
    summary:
      "My first paid client site, hand-built for a pool construction business owner who needed a professional online presence their customers could trust and use easily. Written from scratch with no AI assistance.",
    highlights: [
      "Designed and built end to end for a non-technical owner",
      "Hand-written HTML, CSS, and JavaScript with a responsive layout",
      "Contact page so customers can request quotes",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Bootstrap"],
    links: [
      { label: "Visit live site", href: "https://3abnpools.com/" },
      { label: "View original code", href: "https://github.com/AlgoRen/Pool-Service-Website" },
    ],
  },
];

export const projects: Entry[] = [
  {
    slug: "zbk26",
    name: "ZBK26",
    tagline: "Weather intelligence app + 01SA, a multi-agent AI outreach platform",
    summary:
      "A monorepo holding two products. ZBK tells skaters, riders, and skiers when conditions are right, using a five-factor scoring algorithm. 01SA (OutreachOS) is a team of Python AI agents that find trends, write content, and run sponsor outreach.",
    highlights: [
      "React Native (Expo) app backed by three Node.js services for users, weather, and parks",
      "Redis caching, Postgres, rate limiting, and JWT auth; deployed on DigitalOcean App Platform",
      "Python agents orchestrated with CrewAI, LangGraph, and AutoGen, with a test mode that runs without API keys",
      "CI pipelines for backend, frontend, and AI agents in GitHub Actions",
    ],
    stack: ["React Native", "Node.js", "Python", "PostgreSQL", "Redis", "Docker", "CrewAI", "LangGraph"],
    links: [
      { label: "Visit landing page", href: "https://zeusbekind.com/" },
      { label: "Open the app", href: "https://app.zeusbekind.com/" },
      { label: "View repo", note: "Repo access available on request" },
      { label: "Design decisions", note: "Write-up coming soon" },
    ],
  },
  {
    slug: "preonlyi",
    name: "PreOnlyi",
    tagline: "A private journaling app that maps how your thinking connects over time",
    summary:
      "A subscription web and Android app that finds patterns across journal entries and links related ideas together. Built with a feature-module architecture meant to scale with a small team.",
    highlights: [
      "Passwordless sign-in with optional TOTP two-factor and hashed backup codes",
      "Row-level security in Postgres so every user only ever sees their own data",
      "Stripe subscriptions, trial codes, and a referral program",
      "Similarity search (pg_trgm) to connect related entries; Docker build with health-checked, auto-rollback deploys",
    ],
    stack: ["Next.js", "TypeScript", "Supabase / Postgres", "Stripe", "Capacitor", "Docker"],
    links: [
      { label: "Visit landing page", href: "https://preonlyi.com/" },
      { label: "Open the app", href: "https://preonlyi.app/" },
      { label: "View repo", note: "Repo access available on request" },
      { label: "Design decisions", note: "Write-up coming soon" },
    ],
  },
];

export const games: Entry[] = [
  {
    slug: "galaxy-raider-remake",
    name: "Galaxy Raider Remake",
    tagline: "Bringing a bootcamp team game back as a full 3D game, using AI in place of a studio",
    summary:
      "Galaxy Raider started in 2020 as a UCF bootcamp team project: travel between planets, gather resources for your home world, and risk being captured by hostile planets. The remake turns that concept into a full 3D game and tests how much of a game studio's work (3D art, animation, audio, level design, QA) one developer can cover with AI.",
    highlights: [
      "Playable in the browser, no download",
      "A dev diary that records which studio roles AI handled and where a person still had to step in",
    ],
    stack: ["Three.js", "TypeScript", "AI asset generation"],
    status: "In development",
    links: [{ label: "See the 2020 original", href: "https://github.com/AlgoRen/Galaxy-Raider" }],
  },
];

export const tools: Entry[] = [
  {
    slug: "project-nrc",
    name: "Project NRC",
    tagline: "No Repeat Content: stop watching the same video five times",
    summary:
      "Drop in the YouTube videos on a topic and tell NRC what you're trying to learn. It shows you which videos actually teach something new, which ones repeat each other, and which are padding for the algorithm, down to the minutes worth watching.",
    highlights: [],
    stack: ["Python", "FastAPI", "AWS Lambda", "Postgres + pgvector", "Claude"],
    status: "Coming soon",
    links: [{ label: "Get notified at launch", href: "mailto:jstephenson96@live.com?subject=Project%20NRC%20launch" }],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Front end", items: ["React", "Next.js", "React Native", "TypeScript", "Tailwind CSS"] },
  { group: "Back end", items: ["Node.js / Express", "Python", "REST APIs", "Auth & 2FA", "Stripe"] },
  { group: "Data", items: ["PostgreSQL", "Supabase (RLS)", "Redis", "MySQL", "MongoDB"] },
  { group: "AI & automation", items: ["CrewAI", "LangGraph", "AutoGen", "LLM APIs", "Agent workflows"] },
  { group: "DevOps", items: ["Git & GitHub Actions", "Docker", "DigitalOcean", "Cloudflare", "Netlify"] },
];
