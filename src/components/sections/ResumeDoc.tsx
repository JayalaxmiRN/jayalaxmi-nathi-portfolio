"use client";

import { RESUME_SKILLS } from "@/content/profile";
import { useSite } from "@/lib/site-data";

function H({ children }: { children: string }) {
  return <h3 className="t-mono mt-6 border-b border-[#cfc6b6] pb-1 text-[11px] font-semibold text-[#2f6b5a]">{children}</h3>;
}

/** The resume as a web document. Mirrors the PDF, minus the phone number. */
export function ResumeDoc() {
  const { profile: PROFILE, projects: PROJECTS } = useSite();
  const edu = PROFILE.education[0];
  return (
    <article className="resume-doc bg-white px-6 py-8 text-[#1e1e1e] shadow-[0_10px_30px_rgba(0,0,0,.18)] sm:px-10">
      <header className="text-center">
        <h2 className="t-head text-[30px] leading-none">{PROFILE.name}</h2>
        <p className="mt-2 text-[12.5px] text-[#555]">
          {PROFILE.location} ·{" "}
          <a className="underline decoration-dotted" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> ·{" "}
          <a className="underline decoration-dotted" href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer">{PROFILE.links.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a> ·{" "}
          <a className="underline decoration-dotted" href={PROFILE.links.github} target="_blank" rel="noopener noreferrer">github.com/{PROFILE.githubUser}</a>
        </p>
      </header>

      <H>Professional summary</H>
      <p className="mt-2 text-[13.5px] leading-[1.6]">{PROFILE.summary}</p>

      <H>Technical skills</H>
      <dl className="mt-2 space-y-1.5 text-[13px] leading-[1.5]">
        {RESUME_SKILLS.map(([k, v]) => (
          <div key={k} className="grid gap-1 sm:grid-cols-[190px_1fr]">
            <dt className="font-semibold">{k}:</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <H>Projects & practical experience</H>
      <div className="mt-2 space-y-4">
        {PROJECTS.map((p) => (
          <section key={p.slug}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-[13.5px]">
              <p>
                <b>{p.name}: {p.tagline}</b>{" "}
                <span className="italic text-[#666]">| {p.stack.join(", ")}</span>
              </p>
              <span className="text-[12.5px] font-semibold text-[#555]">{p.when}</span>
            </div>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-[1.5]">
              {p.built.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <H>Education</H>
      <div className="mt-2 text-[13.5px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p><b>{edu.school}</b> <span className="italic text-[#666]">| {edu.place}</span></p>
          <span className="text-[12.5px] font-semibold text-[#555]">{edu.when}</span>
        </div>
        <p className="font-semibold">{edu.degree}</p>
        <p className="mt-1 text-[12.5px] text-[#555]">Relevant Coursework: {edu.coursework.join(", ")}.</p>
      </div>
    </article>
  );
}
