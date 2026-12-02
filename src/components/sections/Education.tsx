"use client";

import { useSite } from "@/lib/site-data";
import type { Entry } from "@/lib/types";
import { Kicker, Placeholder, Tape } from "../ui";

export function Education() {
  const { profile: PROFILE, projects: PROJECTS } = useSite();
  const edu = PROFILE.education[0];
  const timeline = [
    ...PROJECTS.map((p) => ({ when: p.when, title: p.name, sub: p.tagline, kind: "Project" })),
    { when: edu.when, title: "Graduation", sub: edu.degree, kind: "Education" },
  ].sort((a, b) => parseInt(a.when.match(/\d{4}/)?.[0] ?? "0") - parseInt(b.when.match(/\d{4}/)?.[0] ?? "0"));

  return (
    <div className="space-y-12">
      {/* the college "document" */}
      <section className="relative rotate-[-0.5deg] bg-white p-6 shadow-[0_10px_26px_rgba(60,35,15,.22)] sm:p-8">
        <Tape className="-top-3 right-10 rotate-3" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Kicker>Education</Kicker>
            <h3 className="t-head mt-2 text-[clamp(22px,4vw,32px)] leading-tight">{edu.school}</h3>
            <p className="mt-1 text-[15px] text-[#5a4c3b]">{edu.place}</p>
            <p className="mt-4 text-[17px] font-medium">{edu.degree}</p>
          </div>
          <div className="rotate-[6deg] border-[3px] border-[var(--red)] px-3 py-2 text-center text-[var(--red)] opacity-85">
            <p className="t-mono text-[10px]">Expected</p>
            <p className="t-head text-[20px] leading-none">May 2028</p>
          </div>
        </div>
        <p className="t-mono mt-6 text-[10px] text-[#7a6a55]">Relevant coursework</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {edu.coursework.map((c) => (
            <li key={c} className="border border-[#231a12] px-2 py-1 text-[13px]">{c}</li>
          ))}
        </ul>
        <div className="mt-6">
          {edu.details ? (
            <p className="whitespace-pre-line text-[15px] leading-relaxed">{edu.details}</p>
          ) : (
            <Placeholder>academic details such as CGPA, semester or start year, if you want them shown</Placeholder>
          )}
        </div>
      </section>

      {/* timeline */}
      <section>
        <Kicker>Timeline</Kicker>
        <ol className="relative mt-5 border-l-2 border-dashed border-[#b9ab94] pl-6">
          {timeline.map((t) => (
            <li key={t.title} className="relative mb-6">
              <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-[#231a12] bg-[var(--yellow)]" />
              <p className="t-mono text-[11px] text-[#7a6a55]">{t.when} · {t.kind}</p>
              <p className="t-head text-[17px]">{t.title}</p>
              <p className="text-[14px] text-[#5a4c3b]">{t.sub}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* experience slots */}
      <section className="grid gap-6 sm:grid-cols-3">
        {([
          ["Internships", PROFILE.internships],
          ["Training", PROFILE.training],
          ["Volunteering", PROFILE.volunteering],
        ] as [string, Entry[]][]).map(([label, list]) => (
          <div key={label}>
            <h4 className="t-head text-[15px]">{label}</h4>
            <div className="mt-2 space-y-3">
              {list.length === 0 ? (
                <Placeholder>nothing added yet</Placeholder>
              ) : (
                list.map((e) => (
                  <div key={e.title + e.when} className="rotate-[-0.5deg] bg-white p-3 shadow-[0_4px_12px_rgba(60,35,15,.15)]">
                    <p className="t-mono text-[10px] text-[#7a6a55]">{e.when}</p>
                    <p className="font-semibold">{e.title}</p>
                    <p className="text-[14px] text-[#5a4c3b]">{e.org}</p>
                    {e.notes && <p className="mt-1 whitespace-pre-line text-[14px]">{e.notes}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
