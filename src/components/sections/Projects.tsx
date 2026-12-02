"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type React from "react";
import { useSite } from "@/lib/site-data";
import type { Project } from "@/lib/types";
import { ExtLink, Kicker, Placeholder, ShotPlaceholder, Tape, btnDark } from "../ui";

/* Collage positions (desktop). Different sizes and tilts so no two cards match. */
const LAYOUT = [
  { left: "2%", top: 40, width: 360, rotate: -4, z: 2, note: "serving real users", noteSide: "right" },
  { left: "37%", top: 0, width: 300, rotate: 3, z: 3, note: "zero network calls ✓", noteSide: "left" },
  { left: "64%", top: 70, width: 330, rotate: -2, z: 1, note: "try it live →", noteSide: "left" },
] as const;

function Polaroid({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const L = LAYOUT[i % LAYOUT.length];
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Open the ${p.name} case study`}
      className="group relative block w-full bg-[var(--cream)] p-3 pb-14 text-left text-[#231a12] shadow-[0_18px_40px_rgba(0,0,0,.55)]"
      style={{ zIndex: L.z }}
      initial={{ opacity: 0, y: 40, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate: L.rotate, transition: { delay: 0.12 * i, type: "spring", stiffness: 140, damping: 16 } }}
      whileHover={{ rotate: 0, y: -10, scale: 1.03, zIndex: 10 }}
      whileTap={{ scale: 0.98 }}
    >
      <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
      {/* category sticker */}
      <span
        className="t-mono absolute -right-3 -top-4 z-10 rotate-[8deg] px-2 py-1 text-[10px] font-bold text-[var(--ink)] shadow"
        style={{ background: p.accent }}
      >
        {p.category}
      </span>
      {p.screenshots[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.screenshots[0]} alt={`${p.name} screenshot`} className="aspect-[4/3] w-full object-cover" />
      ) : (
        <ShotPlaceholder label={p.name} className="aspect-[4/3] w-full" />
      )}
      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
        <span className="t-head text-[18px] leading-none">{p.name}</span>
        <span className="t-mono text-[10px] text-[#7a6a55]">{p.when}</span>
      </div>
      <span
        className={`t-hand pointer-events-none absolute -bottom-9 hidden whitespace-nowrap text-[calc(19px*var(--hand-scale))] text-[var(--yellow)] md:block ${
          L.noteSide === "right" ? "right-0" : "left-0"
        }`}
      >
        {L.note}
      </span>
    </motion.button>
  );
}

function Field({ title, value, hint }: { title: string; value: string | null; hint: string }) {
  return (
    <section>
      <h4 className="t-head text-[15px]">{title}</h4>
      <div className="mt-2">{value ? <p className="text-[16px] leading-relaxed">{value}</p> : <Placeholder>{hint}</Placeholder>}</div>
    </section>
  );
}

function CaseStudy({ p, onBack }: { p: Project; onBack: () => void }) {
  return (
    <motion.article
      key={p.slug}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="text-[var(--off)]"
    >
      <button type="button" onClick={onBack} className={btnDark}>
        ← all projects
      </button>

      <header className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <Kicker dark>Case study · {p.when}</Kicker>
          <h3 className="t-head mt-2 text-[clamp(36px,7vw,72px)] leading-[0.9]">{p.name}</h3>
          <p className="t-hand mt-3 text-[calc(22px*var(--hand-scale))] text-[var(--yellow)]">{p.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full px-3 py-1 text-[13px] text-[var(--ink)]" style={{ background: p.accent }}>
              {p.category}
            </span>
            {p.stack.map((s) => (
              <span key={s} className="rounded-full border border-white/25 px-3 py-1 text-[13px] text-white/80">{s}</span>
            ))}
          </div>
          <p className="mt-6 max-w-[60ch] text-[18px] leading-relaxed text-white/85">{p.short}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ExtLink dark href={p.repo}>GitHub repo</ExtLink>
            {p.live ? <ExtLink dark href={p.live}>Live demo</ExtLink> : <span className="t-mono self-center text-[11px] text-white/45">live link not added yet</span>}
          </div>
        </div>
        {/* image preview */}
        <div className="relative rotate-[2deg] bg-[var(--cream)] p-3 pb-10 shadow-[0_18px_40px_rgba(0,0,0,.5)]">
          <Tape className="-top-3 left-8 -rotate-6" />
          {p.screenshots[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.screenshots[0]} alt={`${p.name} screenshot`} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <ShotPlaceholder label="upload real screenshots" className="aspect-[4/3] w-full" />
          )}
          <span className="t-hand absolute bottom-2 left-0 right-0 text-center text-[calc(17px*var(--hand-scale))] text-[#231a12]">
            {p.screenshots.length ? `${p.screenshots.length} screenshots` : "screenshots coming soon"}
          </span>
        </div>
      </header>

      {/* the readable part sits on paper */}
      <div className="mt-12 grid gap-10 bg-[var(--off)] p-6 text-[#231a12] sm:p-10 lg:grid-cols-2">
        <div className="space-y-8">
          <Field title="The problem" value={p.problem} hint="what problem does this solve, and for whom?" />
          <Field title="The solution" value={p.solution} hint="how your project solves it" />
          <Field title="My contribution" value={p.contribution} hint="your role: solo build, team lead, which parts you owned" />
          <section>
            <h4 className="t-head text-[15px]">Important features</h4>
            <ul className="mt-2 space-y-1 text-[16px] leading-relaxed">
              {p.features.map((f) => <li key={f}>✦ {f}</li>)}
            </ul>
          </section>
        </div>
        <div className="space-y-8">
          <section>
            <h4 className="t-head text-[15px]">What I built</h4>
            <ul className="mt-2 space-y-3 text-[15px] leading-relaxed">
              {p.built.map((b) => (
                <li key={b} className="border-l-2 pl-3" style={{ borderColor: p.accent }}>{b}</li>
              ))}
            </ul>
          </section>
          <Field title="Development challenges" value={p.challenges} hint="the hardest problem you hit while building it" />
          <Field title="Lessons learned" value={p.lessons} hint="what you'd do differently, or what it taught you" />
        </div>
      </div>
    </motion.article>
  );
}

export function Projects() {
  const { projects: PROJECTS } = useSite();
  const [open, setOpen] = useState<string | null>(null);
  const project = PROJECTS.find((p) => p.slug === open) ?? null;

  return (
    <AnimatePresence mode="wait">
      {project ? (
        <CaseStudy key="cs" p={project} onBack={() => setOpen(null)} />
      ) : (
        <motion.div key="collage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <p className="max-w-[56ch] text-[15px] leading-relaxed text-white/70">
            Things I&apos;ve built. Pick one up to read the full case study.
          </p>
          <div className="relative mt-12 grid gap-14 md:block md:h-[470px]">
            {PROJECTS.slice(0, 3).map((p, i) => (
              <div
                key={p.slug}
                className="mx-auto w-full max-w-[360px] md:absolute md:mx-0 md:max-w-none md:[left:var(--l)] md:[top:var(--t)] md:[width:var(--w)]"
                style={{ "--l": LAYOUT[i % 3].left, "--t": `${LAYOUT[i % 3].top}px`, "--w": `${LAYOUT[i % 3].width}px`, zIndex: LAYOUT[i % 3].z } as React.CSSProperties}
              >
                <Polaroid p={p} i={i} onOpen={() => setOpen(p.slug)} />
              </div>
            ))}
          </div>
          {PROJECTS.length > 3 && (
            <div className="mt-20">
              <Kicker dark>More from the box</Kicker>
              <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {PROJECTS.slice(3).map((p, i) => (
                  <Polaroid key={p.slug} p={p} i={i + 3} onOpen={() => setOpen(p.slug)} />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
