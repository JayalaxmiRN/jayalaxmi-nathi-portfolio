"use client";

import { useSite } from "@/lib/site-data";
import type { ProfileContent } from "@/lib/types";
import { Kicker, Placeholder, Tape } from "../ui";

const FIELDS: { key: keyof ProfileContent["about"]; label: string; hint: string }[] = [
  { key: "intro", label: "Hello", hint: "a few lines introducing yourself, in your own voice" },
  { key: "interests", label: "Things I'm into", hint: "your interests, inside and outside tech" },
  { key: "aspirations", label: "Where I'm headed", hint: "your career aspirations" },
  { key: "creativeSide", label: "The creative side", hint: "what you make, draw, write or design" },
  { key: "philosophy", label: "What I believe", hint: "your personal philosophy" },
];

export function About() {
  const { profile: PROFILE } = useSite();
  const edu = PROFILE.education[0];
  return (
    <div className="grid gap-10 md:grid-cols-[260px_1fr]">
      {/* photo + facts */}
      <div className="relative">
        <div className="relative mx-auto w-[230px] rotate-[-3deg] bg-[var(--off)] p-3 pb-12 shadow-[0_12px_30px_rgba(60,35,15,.3)]">
          <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
          {PROFILE.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={PROFILE.photo} alt={PROFILE.name} className="aspect-[4/5] w-full object-cover" />
          ) : (
            <div
              className="grid aspect-[4/5] place-items-center"
              style={{ background: "repeating-linear-gradient(45deg,#cbbfa9 0 8px,#d8ccb6 8px 16px)" }}
            >
              <span className="t-mono px-4 text-center text-[10px] leading-relaxed text-[#6c604c]">your photo here</span>
            </div>
          )}
          <span className="t-hand absolute bottom-3 left-0 right-0 text-center text-[calc(20px*var(--hand-scale))] text-[#231a12]">
            that&apos;s me ↑
          </span>
        </div>

        <div className="mt-8 space-y-2">
          {[PROFILE.location, `B.Tech CSE · ${edu.when}`, "AI · ML · software"].map((f, i) => (
            <span
              key={f}
              className="t-mono mr-2 inline-block bg-[#231a12] px-2 py-1 text-[11px] text-[var(--cream)]"
              style={{ rotate: `${[-1.5, 1, -0.5][i]}deg` }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* words */}
      <div>
        <h3 className="t-head text-[clamp(38px,7vw,64px)] leading-[0.9]">{PROFILE.name}</h3>
        <p className="mt-4 max-w-[52ch] text-[18px] leading-relaxed">{PROFILE.headline}</p>

        {/* newspaper clipping with the resume summary */}
        <figure className="relative mt-8 rotate-[0.6deg] bg-[#efe6d2] p-5 shadow-[0_6px_18px_rgba(60,35,15,.2)]" style={{ clipPath: "polygon(0 2%,4% 0,30% 1.5%,62% 0,100% 1%,99% 97%,70% 100%,35% 98%,2% 100%)" }}>
          <Kicker>The official version · from my resume</Kicker>
          <blockquote className="mt-2 font-[family-name:var(--f-body)] text-[15px] leading-[1.65] text-[#2d251c]">
            {PROFILE.summary}
          </blockquote>
        </figure>

        <div className="mt-10 space-y-6">
          {FIELDS.map((f) => (
            <section key={f.key}>
              <h4 className="t-head text-[15px]">{f.label}</h4>
              <div className="mt-2">
                {PROFILE.about[f.key] ? (
                  <p className="text-[16px] leading-[30px]">{PROFILE.about[f.key]}</p>
                ) : (
                  <Placeholder>{f.hint}</Placeholder>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
