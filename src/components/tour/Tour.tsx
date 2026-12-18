"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import {
  games,
  profile,
  projects,
  services,
  tools,
  type Entry,
} from "@/content/site";
import { personas, rooms, whyItMatters, type PersonaId } from "@/content/tour";
import { CameraRig, DOOR_X, Gallery, Lobby } from "./scenes";
import { ROOM_SCENES } from "./rooms";
import FinalePanel from "./FinalePanel";

/** "lobby", "contact", or a project room's slug. */
type Stage = string;

const levelLabel = (stage: Stage) =>
  stage === "lobby"
    ? "Level 0 · The Lobby"
    : stage === "contact"
      ? "Level 2 · Contact"
      : "Level 1 · Projects";

const entries: Record<string, Entry> = Object.fromEntries(
  [...services, ...projects, ...games, ...tools].map((e) => [e.slug, e]),
);

const deco = { fontFamily: "var(--font-deco), Georgia, serif" };

const REDUCED = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(REDUCED);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

const barButton =
  "pointer-events-auto rounded border border-[#d8b26e]/60 bg-black/50 px-3 py-1.5 text-sm backdrop-blur hover:bg-[#d8b26e] hover:text-black";

export default function Tour() {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<Stage>("lobby");
  const [persona, setPersona] = useState<PersonaId | null>(null);
  const [walkTo, setWalkTo] = useState<number | null>(null);
  const [fading, setFading] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // "H" hides or shows the info panel (ignored while typing in the guestbook).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "h" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      setPanelOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const goTo = useCallback(
    (next: Stage, walkX: number | null) => {
      if (walkTo !== null || fading) return;
      setWalkTo(walkX);
      const walkMs = reduced || walkX === null ? 0 : 1300;
      later(walkMs, () => setFading(true));
      later(walkMs + 450, () => {
        setStage(next);
        setPanelOpen(true);
        setWalkTo(null);
        setFading(false);
        document.body.style.cursor = "";
      });
    },
    [walkTo, fading, reduced],
  );

  const choose = (id: PersonaId) => {
    setPersona(id);
    const first = personas.find((p) => p.id === id)!.roomOrder[0];
    goTo(first, DOOR_X[id]);
  };

  const onHover = (on: boolean) => {
    document.body.style.cursor = on ? "pointer" : "";
  };

  const chosen = personas.find((p) => p.id === persona);
  const RoomScene = ROOM_SCENES[stage];

  return (
    <div className="fixed inset-0 overflow-hidden bg-black text-[#efe6d2]">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: 55, position: [0, 1.75, 7.6], near: 0.1, far: 120 }}
        gl={{ antialias: true }}
        fallback={<NoWebGL />}
        aria-label="3D tour scene"
      >
        <Suspense fallback={null}>
          <CameraRig
            walkTo={walkTo}
            stage={stage}
            reduced={reduced}
            panelOpen={panelOpen}
          />
          {stage === "lobby" && (
            <Lobby chosen={persona} onChoose={choose} onHover={onHover} />
          )}
          {stage === "contact" && <Gallery reduced={reduced} />}
          {RoomScene && <RoomScene reduced={reduced} />}
        </Suspense>
      </Canvas>

      {/* top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-6">
        <p
          className="pointer-events-auto text-sm tracking-[0.25em] text-[#d8b26e] uppercase"
          style={deco}
        >
          {levelLabel(stage)}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPanelOpen((o) => !o)}
            aria-pressed={!panelOpen}
            aria-keyshortcuts="H"
            title="Shortcut: H"
            className={barButton}
          >
            {panelOpen ? "Hide panel" : "Show panel"}
          </button>
          <Link href="/" className={barButton}>
            Standard site
          </Link>
        </div>
      </header>

      {/* Made invisible rather than removed or display:none: browsers restart CSS animations when an element
          comes back from display:none, which replayed the whole Level 2 reveal on every toggle.
          visibility:hidden also hides it from screen readers and keyboard focus, and keeps guestbook answers. */}
      <div style={{ visibility: panelOpen ? undefined : "hidden" }}>
        {stage === "lobby" ? (
          <section
            aria-labelledby="lobby-title"
            className="absolute inset-x-3 bottom-3 max-w-md rounded-lg border border-[#d8b26e]/40 bg-black/65 p-5 backdrop-blur sm:left-6 sm:bottom-6"
          >
            <h1 id="lobby-title" className="text-2xl text-[#f3d28c]" style={deco}>
              Welcome in.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#d9cfbd]">
              {profile.headline} Pick the door that fits why you&apos;re here,
              and I&apos;ll show you my work in the order that matters most to
              you.
            </p>
            <div className="mt-4 grid gap-2">
              {personas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => choose(p.id)}
                  onMouseEnter={() => setPersona(p.id)}
                  onFocus={() => setPersona(p.id)}
                  className="group flex items-baseline justify-between gap-3 rounded border border-[#d8b26e]/50 px-3 py-2 text-left hover:bg-[#d8b26e] hover:text-black focus-visible:bg-[#d8b26e] focus-visible:text-black focus-visible:outline-none"
                >
                  <span className="tracking-widest uppercase" style={deco}>
                    {p.door}
                  </span>
                  <span className="text-xs opacity-80">{p.prompt}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#a89c88]">
              Tip: you can also click a door in the room. Press H to hide this
              panel.
            </p>
          </section>
        ) : stage === "contact" ? (
          <FinalePanel
            personaId={persona ?? "hire"}
            reduced={reduced}
            onBack={() => goTo("lobby", null)}
          />
        ) : (
          <RoomPanel
            slug={stage}
            personaId={persona ?? "hire"}
            doorLabel={chosen?.door ?? "Hire Me"}
            onBack={() => goTo("lobby", null)}
            onGo={(next) => goTo(next, null)}
          />
        )}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-400"
        style={{ opacity: fading ? 1 : 0 }}
      />
    </div>
  );
}

const outlineButton =
  "rounded border border-[#d8b26e]/60 px-3 py-1.5 text-sm hover:bg-[#d8b26e] hover:text-black";
const solidButton =
  "rounded bg-[#d8b26e] px-3 py-1.5 text-sm font-medium text-black hover:bg-[#f3d28c]";

function RoomPanel({
  slug,
  personaId,
  doorLabel,
  onBack,
  onGo,
}: {
  slug: string;
  personaId: PersonaId;
  doorLabel: string;
  onBack: () => void;
  onGo: (stage: Stage) => void;
}) {
  const entry = entries[slug];
  const route = personas.find((p) => p.id === personaId)!.roomOrder;
  const next = route[route.indexOf(slug) + 1];
  const setting = rooms.find((r) => r.slug === slug)?.setting;
  return (
    <aside
      aria-labelledby="room-title"
      className="absolute inset-x-3 bottom-3 max-h-[55vh] overflow-y-auto rounded-lg border border-[#d8b26e]/40 bg-black/70 p-5 backdrop-blur sm:inset-x-auto sm:top-20 sm:right-6 sm:bottom-6 sm:max-h-none sm:w-[26rem]"
    >
      <p className="text-xs tracking-[0.2em] text-[#c9a46a] uppercase">
        {setting}
      </p>
      <h1 id="room-title" className="mt-1 text-2xl text-[#f3d28c]" style={deco}>
        {entry.name}
      </h1>
      <p className="mt-1 text-sm text-[#bfb29c]">{entry.tagline}</p>

      <div className="mt-4 rounded border-l-2 border-[#d8b26e] bg-[#d8b26e]/10 px-3 py-2 text-sm">
        <p className="text-xs tracking-widest text-[#d8b26e] uppercase">
          You came through: {doorLabel}
        </p>
        <p className="mt-1 leading-relaxed">
          {whyItMatters[slug]?.[personaId]}
        </p>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#d9cfbd]">
        {entry.summary}
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#d9cfbd]">
        {entry.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        {entry.links
          .filter((l) => l.href)
          .map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-[#d8b26e] px-3 py-1.5 text-sm hover:bg-[#d8b26e] hover:text-black"
            >
              {l.label} ↗
            </a>
          ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {next ? (
          <button type="button" onClick={() => onGo(next)} className={solidButton}>
            Next: {entries[next].name} →
          </button>
        ) : (
          <button type="button" onClick={() => onGo("contact")} className={solidButton}>
            Finish the tour · Level 2 →
          </button>
        )}
      </div>

      <h2 className="mt-6 text-xs tracking-[0.2em] text-[#c9a46a] uppercase">
        Your route through the club
      </h2>
      <ol className="mt-2 space-y-1 text-sm">
        {route.map((s, i) => {
          const r = rooms.find((x) => x.slug === s);
          const label = (
            <>
              {i + 1}. {entries[s].name}{" "}
              <span className="opacity-70">· {r?.setting}</span>
            </>
          );
          return (
            <li key={s}>
              {s === slug ? (
                <span className="text-[#f3d28c]" aria-current="location">
                  {label} ← you are here
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onGo(s)}
                  className="text-left text-[#a89c88] underline-offset-2 hover:text-[#f3d28c] hover:underline"
                >
                  {label}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={onBack} className={outlineButton}>
          ← Back to the lobby
        </button>
        {next && (
          <button type="button" onClick={() => onGo("contact")} className={outlineButton}>
            Skip to Level 2
          </button>
        )}
      </div>
    </aside>
  );
}

function NoWebGL() {
  return (
    <div className="flex h-full items-center justify-center p-6 text-center">
      <p>
        Your browser can&apos;t show the 3D tour.{" "}
        <Link href="/" className="underline">
          See the standard site instead.
        </Link>
      </p>
    </div>
  );
}
