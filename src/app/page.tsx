import { profile, services, projects, games, tools, skills, type Entry, type LinkButton } from "@/content/site";

// Interim, design-neutral layout. The visual design comes from Jerome's
// concept in the design phase; keep structure semantic so it restyles cleanly.

function ActionLink({ link }: { link: LinkButton }) {
  if (!link.href) {
    return (
      <span className="inline-flex items-center rounded-md border border-dashed border-neutral-300 px-3 py-1.5 text-sm text-neutral-500 dark:border-neutral-700">
        {link.label}: {link.note}
      </span>
    );
  }
  const external = link.href.startsWith("http");
  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center rounded-md border border-neutral-900 px-3 py-1.5 text-sm font-medium hover:bg-neutral-900 hover:text-white dark:border-neutral-100 dark:hover:bg-neutral-100 dark:hover:text-neutral-900"
    >
      {link.label}
      {external && <span aria-hidden="true">&nbsp;↗</span>}
    </a>
  );
}

function EntryCard({ entry }: { entry: Entry }) {
  return (
    <article id={entry.slug} className="rounded-lg border border-neutral-200 p-6 dark:border-neutral-800">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-xl font-semibold">{entry.name}</h3>
        {entry.status && (
          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium dark:bg-neutral-800">
            {entry.status}
          </span>
        )}
      </header>
      <p className="mt-1 text-neutral-600 dark:text-neutral-400">{entry.tagline}</p>
      <p className="mt-4 leading-relaxed">{entry.summary}</p>
      {entry.highlights.length > 0 && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {entry.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
        {entry.stack.map((s) => (
          <li key={s} className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs dark:bg-neutral-800">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        {entry.links.map((l) => (
          <ActionLink key={l.label} link={l} />
        ))}
      </div>
    </article>
  );
}

function Section({ id, title, intro, entries }: { id: string; title: string; intro: string; entries: Entry[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20">
      <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      <p className="mt-1 text-neutral-600 dark:text-neutral-400">{intro}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {entries.map((e) => (
          <EntryCard key={e.slug} entry={e} />
        ))}
      </div>
    </section>
  );
}

const nav = [
  ["Services", "#services"],
  ["Projects", "#projects"],
  ["Games", "#games"],
  ["Tools", "#tools"],
  ["Contact", "#contact"],
] as const;

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-background/90 backdrop-blur dark:border-neutral-800">
        <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <a href="#" className="font-semibold">
            {profile.name}
          </a>
          <ul className="hidden gap-6 text-sm sm:flex">
            {nav.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main" className="mx-auto flex max-w-5xl flex-col gap-20 px-6 py-16">
        <section aria-labelledby="intro-title">
          <p className="font-mono text-sm text-neutral-500">
            {profile.location} · @{profile.handle}
          </p>
          <h1 id="intro-title" className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {profile.headline}
          </h1>
          <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-neutral-700 dark:text-neutral-300">
            {profile.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ActionLink link={{ label: "See my work", href: "#services" }} />
            <ActionLink link={{ label: "Take the 3D tour", href: "/tour/" }} />
            <ActionLink link={{ label: "Email me", href: `mailto:${profile.email}` }} />
            <ActionLink link={{ label: "GitHub", href: profile.github }} />
          </div>
        </section>

        <Section id="services" title="Services" intro="Websites and tools I've built for real businesses." entries={services} />
        <Section id="projects" title="Projects" intro="Products I designed, built, and run in production." entries={projects} />
        <Section id="games" title="Games" intro="What one developer and AI can build together." entries={games} />
        <Section id="tools" title="Tools" intro="AI tools that save people time." entries={tools} />

        <section aria-labelledby="skills-title">
          <h2 id="skills-title" className="text-2xl font-bold tracking-tight">
            Skills
          </h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((s) => (
              <div key={s.group}>
                <dt className="font-semibold">{s.group}</dt>
                <dd className="mt-1 text-neutral-600 dark:text-neutral-400">{s.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20">
          <h2 id="contact-title" className="text-2xl font-bold tracking-tight">
            Let&apos;s work together
          </h2>
          <p className="mt-2 max-w-2xl text-lg text-neutral-700 dark:text-neutral-300">
            Hiring for a full-stack, AI, or automation role, or a business with a process that eats too many hours? I&apos;d like to hear about it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionLink link={{ label: profile.email, href: `mailto:${profile.email}` }} />
            <ActionLink link={{ label: "GitHub", href: profile.github }} />
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 py-8 text-center text-sm text-neutral-500 dark:border-neutral-800">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </>
  );
}
