"use client";

import { useState } from "react";
import { profile } from "@/content/site";
import { artworks, finale, revealTiming, type PersonaId } from "@/content/tour";

const deco = { fontFamily: "var(--font-deco), Georgia, serif" };
const ratings = ["Loved it", "It was OK", "Not for me"] as const;

const mailto = (subject: string, body?: string) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

/** Fades a block in after the gallery lights have come up. */
const appear = (reduced: boolean, delay: number) =>
  reduced ? undefined : { animation: `tour-appear 0.9s ease ${delay}s both` };

export default function FinalePanel({
  personaId,
  reduced,
  onBack,
}: {
  personaId: PersonaId;
  reduced: boolean;
  onBack: () => void;
}) {
  const [rating, setRating] = useState<(typeof ratings)[number] | null>(null);
  const [note, setNote] = useState("");
  const ask = finale.contactAsk[personaId];
  const revealDelay =
    revealTiming.start + artworks.length * revealTiming.step + revealTiming.panelPause;

  return (
    <aside
      aria-labelledby="finale-title"
      className="absolute inset-x-3 bottom-3 max-h-[60vh] overflow-y-auto rounded-lg border border-[#d8b26e]/40 bg-black/75 p-5 backdrop-blur sm:inset-x-auto sm:top-20 sm:right-6 sm:bottom-6 sm:max-h-none sm:w-[27rem]"
    >
      <p className="text-xs tracking-[0.2em] text-[#c9a46a] uppercase">{finale.setting}</p>
      <h1 id="finale-title" className="mt-1 text-2xl text-[#f3d28c]" style={deco}>
        One more thing…
      </h1>

      <div style={appear(reduced, revealDelay)}>
        <p className="mt-3 text-lg leading-snug text-[#f3e7cf]">{finale.reveal}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#d9cfbd]">{finale.revealDetail}</p>

        <ul className="mt-4 grid grid-cols-4 gap-2" aria-label="The artwork from the tour">
          {artworks.map((a) => (
            <li key={a.id} className="group">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized */}
              <img
                src={a.src}
                alt={`${a.title}, ${a.medium.toLowerCase()} by ${profile.name}`}
                loading="lazy"
                className="aspect-square w-full rounded-sm border border-[#d8b26e]/40 object-cover"
              />
              <p className="mt-1 truncate text-[11px] text-[#bfb29c]" title={a.title}>
                {a.title}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-sm text-[#efe6d2]">{finale.artAsk}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a
            href={mailto("Art commission", "Hi Jerome, I'd like to talk about a commissioned piece.\n\nWhat I have in mind:\n")}
            className="rounded bg-[#d8b26e] px-3 py-1.5 text-sm font-medium text-black hover:bg-[#f3d28c]"
          >
            Commission a piece
          </a>
          <a
            href={mailto("Buying artwork", "Hi Jerome, I'm interested in buying one of the pieces from your tour.\n\nWhich piece:\n")}
            className="rounded border border-[#d8b26e] px-3 py-1.5 text-sm hover:bg-[#d8b26e] hover:text-black"
          >
            Ask about buying a piece
          </a>
        </div>
      </div>

      <div className="mt-6 border-t border-[#d8b26e]/30 pt-4" style={appear(reduced, revealDelay + 0.5)}>
        <h2 className="text-xs tracking-[0.2em] text-[#c9a46a] uppercase">Back to business</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <a
            href={mailto(ask.subject)}
            className="rounded bg-[#d8b26e] px-3 py-1.5 text-sm font-medium text-black hover:bg-[#f3d28c]"
          >
            {ask.label}
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-[#d8b26e]/60 px-3 py-1.5 text-sm hover:bg-[#d8b26e] hover:text-black"
          >
            GitHub ↗
          </a>
        </div>

        <h2 className="mt-6 text-xs tracking-[0.2em] text-[#c9a46a] uppercase">Sign the guestbook</h2>
        <p className="mt-1 text-sm text-[#d9cfbd]">{finale.feedbackAsk}</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Rate the tour">
          {ratings.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={rating === r}
              onClick={() => setRating(r)}
              className={`rounded border px-3 py-1 text-sm ${
                rating === r
                  ? "border-[#f3d28c] bg-[#f3d28c] text-black"
                  : "border-[#d8b26e]/50 hover:border-[#f3d28c]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <label className="mt-3 block text-xs text-[#a89c88]" htmlFor="tour-feedback">
          Anything you&apos;d change? (optional)
        </label>
        <textarea
          id="tour-feedback"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded border border-[#d8b26e]/40 bg-black/40 p-2 text-sm text-[#efe6d2] placeholder:text-[#6f6656] focus:border-[#f3d28c] focus:outline-none"
          placeholder="The ballroom was great, but…"
        />
        <a
          href={mailto(`Tour feedback: ${rating ?? "no rating"}`, `${rating ? `Rating: ${rating}\n\n` : ""}${note}`)}
          aria-disabled={!rating && !note}
          className={`mt-2 inline-block rounded border px-3 py-1.5 text-sm ${
            rating || note
              ? "border-[#d8b26e] hover:bg-[#d8b26e] hover:text-black"
              : "pointer-events-none border-[#d8b26e]/30 text-[#7d7362]"
          }`}
        >
          Send feedback
        </a>
        <p className="mt-1 text-[11px] text-[#7d7362]">Opens your email app with your note filled in.</p>

        <button
          type="button"
          onClick={onBack}
          className="mt-6 rounded border border-[#d8b26e]/60 px-3 py-1.5 text-sm hover:bg-[#d8b26e] hover:text-black"
        >
          ← Back to the lobby
        </button>
      </div>
    </aside>
  );
}
