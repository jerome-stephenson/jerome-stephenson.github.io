// Content for the 3D tour (/tour). Project facts come from site.ts so the
// tour and the standard site never drift apart.

export type PersonaId = "hire" | "invest" | "collab";

export type Persona = {
  id: PersonaId;
  door: string; // label on the door
  prompt: string; // who this door is for
  roomOrder: string[]; // room slugs, most relevant first
};

export const personas: Persona[] = [
  {
    id: "hire",
    door: "Hire Me",
    prompt: "Hiring for a full-stack, AI, or automation role",
    roomOrder: ["crc-event-management", "preonlyi", "zbk26", "3abn-pools", "project-nrc", "galaxy-raider-remake"],
  },
  {
    id: "invest",
    door: "Invest",
    prompt: "Interested in backing one of my products",
    roomOrder: ["preonlyi", "zbk26", "project-nrc", "galaxy-raider-remake", "crc-event-management", "3abn-pools"],
  },
  {
    id: "collab",
    door: "Work With Me",
    prompt: "Looking to build something together",
    roomOrder: ["project-nrc", "galaxy-raider-remake", "zbk26", "crc-event-management", "preonlyi", "3abn-pools"],
  },
];

export type Artwork = {
  id: string;
  title: string;
  medium: "Digital art" | "Photography";
  src: string;
  width: number;
  height: number;
  room: string; // room slug, or "lobby" / "contact"
};

// Original artwork by Jerome Stephenson, one variation per series.
// Placards in the rooms keep the artist a mystery; Level 2 reveals it.
export const artworks: Artwork[] = [
  { id: "mountain-win", title: "Mountain Win", medium: "Digital art", src: "/art/mountain-win.webp", width: 1600, height: 1600, room: "lobby" },
  { id: "yokyo-love", title: "YokyoLove", medium: "Digital art", src: "/art/yokyo-love.webp", width: 1600, height: 1067, room: "crc-event-management" },
  { id: "ducks-on-a-pond", title: "Ducks On A Pond", medium: "Photography", src: "/art/ducks-on-a-pond.webp", width: 1600, height: 900, room: "3abn-pools" },
  { id: "thrive", title: "Thrive", medium: "Digital art", src: "/art/thrive.webp", width: 1598, height: 1600, room: "preonlyi" },
  { id: "silver-foil", title: "Silver Foil", medium: "Digital art", src: "/art/silver-foil.webp", width: 1080, height: 1080, room: "project-nrc" },
  { id: "feelin-peachy-planet", title: "Feelin Peachy Planet", medium: "Digital art", src: "/art/feelin-peachy-planet.webp", width: 1600, height: 533, room: "galaxy-raider-remake" },
  { id: "bumper-01", title: "Bumper 01", medium: "Digital art", src: "/art/collaborate.webp", width: 1600, height: 1600, room: "contact" },
];

// Level 2 reveal: picture lights come up one at a time, then the panel text fades in.
export const revealTiming = { start: 0.5, step: 0.4, panelPause: 0.2 } as const;

export const placardCredit = "Artist revealed at the end of the tour";

// Level 2: the reveal, and the ask that fits each door.
export const finale = {
  setting: "The Gallery Office",
  reveal: "Every piece of art you passed tonight was made by me.",
  revealDetail:
    "Digital art and photography, made over the last few years. Design is where I started, and it's still how I think about the software I build.",
  artAsk: "Want a piece for your wall, or something made just for you?",
  feedbackAsk: "How was the tour? I'm building this in public, and honest feedback helps.",
  contactAsk: {
    hire: { label: "Talk to me about the role", subject: "Hiring: let's talk" },
    invest: { label: "Talk to me about investing", subject: "Investing: let's talk" },
    collab: { label: "Tell me what you want to build", subject: "Let's build something" },
  } satisfies Record<PersonaId, { label: string; subject: string }>,
};

export const artFor = (room: string) => artworks.find((a) => a.room === room);

export type RoomMeta = { slug: string; setting: string };

// Every project gets a room.
export const rooms: RoomMeta[] = [
  { slug: "crc-event-management", setting: "The Ballroom" },
  { slug: "3abn-pools", setting: "The Poolside Terrace" },
  { slug: "zbk26", setting: "The Rooftop" },
  { slug: "preonlyi", setting: "The Library" },
  { slug: "galaxy-raider-remake", setting: "The Observatory" },
  { slug: "project-nrc", setting: "The Screening Room" },
];

// What each visitor type should notice in a room.
export const whyItMatters: Record<string, Record<PersonaId, string>> = {
  "crc-event-management": {
    hire: "A real business runs on this every day: a password-protected admin area, a lead CRM, a stats dashboard for traffic and lead sources, tests, and a CI gate on every deploy.",
    invest: "Proof I can ship for a paying client and keep it running: live in production, auto-deployed, with the owner using the CRM day to day.",
    collab: "A good template for small-business work: marketing site plus the back-office tools the owner actually needs.",
  },
  "3abn-pools": {
    hire: "My first paid client project, designed and hand-coded for a non-technical owner. It shows where I started.",
    invest: "Where I started shipping for real businesses: a hand-built site for a local contractor, written before AI coding tools existed.",
    collab: "If you run a local service business, this is the starting point: a clear, trustworthy site your customers can actually use.",
  },
  zbk26: {
    hire: "Production backend work: three Node.js services, Postgres, Redis caching, JWT auth, rate limiting and CI, plus a Python multi-agent AI system.",
    invest: "Two products on one platform: a weather-scoring app for skaters, riders and skiers, and 01SA, an AI outreach engine that finds trends and sponsors.",
    collab: "The 01SA agents are the place to plug in new automation ideas. If you think in workflows, there's a lot to build here.",
  },
  preonlyi: {
    hire: "Security built in from day one: passwordless sign-in, TOTP two-factor, row-level security so every user only sees their own data, and Stripe billing.",
    invest: "A subscription product with billing, trials and referrals already wired up, on an architecture meant to scale with a small team.",
    collab: "A journaling app that connects your ideas over time. If you care about tools for thinking, I'd love help shaping it.",
  },
  "galaxy-raider-remake": {
    hire: "A test of how far one developer can go with AI across a whole studio's jobs: art, animation, audio, level design and QA, logged in a dev diary.",
    invest: "A browser game that doubles as a public experiment in AI-assisted production. The dev diary is the story.",
    collab: "The original was a team project. The remake has room for artists, musicians and playtesters.",
  },
  "project-nrc": {
    hire: "A planned Python AI pipeline: transcripts, embeddings, overlap detection and an LLM judge, with cost limits and evaluations. Coming soon.",
    invest: "A tool for anyone who learns from YouTube: it points you to the videos worth your time and skips the repeats. Coming soon.",
    collab: "It's early, so this is the best time to shape it. Tell me what you'd want it to do.",
  },
};
