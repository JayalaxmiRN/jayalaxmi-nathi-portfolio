"use client";

import { useSite } from "@/lib/site-data";
import { Kicker, Placeholder, Tape } from "../ui";

const TILTS = [-1.6, 1.2, -0.6, 1.8, -1.2, 0.8, -1.8, 1];

/** Index cards pinned to the grid, each skill a strip of embossed label-maker tape. */
export function Skills() {
  const { profile: PROFILE, skills: SKILL_GROUPS } = useSite();
  return (
    <div>
      <p className="max-w-[60ch] text-[15px] leading-relaxed text-white/70">
        Everything listed on my resume, sorted into drawers. No made-up percentages: if I add proficiency levels, I&apos;ll set them myself.
      </p>

      <div className="mt-10 columns-1 gap-8 sm:columns-2 lg:columns-3">
        {SKILL_GROUPS.map((g, i) => (
          <section
            key={g.title}
            className="relative mb-10 break-inside-avoid bg-[var(--cream)] p-5 pt-6 text-[#231a12] shadow-[0_14px_30px_rgba(0,0,0,.45)]"
            style={{ rotate: `${TILTS[i % TILTS.length]}deg`, backgroundImage: "linear-gradient(transparent 38px, #e7a59d 38px 39px, transparent 39px)" }}
          >
            <Tape className="-top-3 left-6 -rotate-3" />
            <h3 className="t-head text-[15px]">{g.title}</h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li
                  key={s}
                  className="t-mono bg-[#151515] px-2 py-1 text-[11px] tracking-[0.12em] text-[#f2f2f2] shadow-[inset_0_1px_0_rgba(255,255,255,.12),0_1px_0_rgba(0,0,0,.4)]"
                  style={{ textShadow: "0 1px 0 rgba(0,0,0,.6), 0 -1px 0 rgba(255,255,255,.15)" }}
                >
                  {s}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="relative mt-4 border-2 border-dashed border-[var(--yellow)]/60 p-6">
        <span className="t-mono absolute -top-3 left-5 bg-[#121212] px-2 text-[11px] text-[var(--yellow)]">Currently exploring</span>
        {PROFILE.currentlyExploring.length ? (
          <ul className="flex flex-wrap gap-2">
            {PROFILE.currentlyExploring.map((s) => (
              <li key={s} className="t-hand text-[calc(20px*var(--hand-scale))] text-[var(--yellow)]">{s}</li>
            ))}
          </ul>
        ) : (
          <>
            <Kicker dark>What are you learning right now?</Kicker>
            <div className="mt-3"><Placeholder dark>the tools and topics you&apos;re currently exploring</Placeholder></div>
          </>
        )}
      </section>
    </div>
  );
}
