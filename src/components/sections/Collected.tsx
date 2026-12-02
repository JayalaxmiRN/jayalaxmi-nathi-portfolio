"use client";

import { useState } from "react";
import { useSite } from "@/lib/site-data";
import type { Achievement } from "@/lib/types";
import { Placeholder, Tape, btnPaper } from "../ui";

/* ---------------- Achievements: memorabilia ---------------- */
const KIND_STYLE: Record<Achievement["kind"], { bg: string; label: string }> = {
  certification: { bg: "bg-white", label: "Certificate" },
  hackathon: { bg: "bg-[#d9e3d0]", label: "Hackathon" },
  competition: { bg: "bg-[#f3d9d4]", label: "Competition" },
  award: { bg: "bg-[#f6e7b0]", label: "Award" },
  academic: { bg: "bg-[#dfe6ee]", label: "Academic" },
  "open-source": { bg: "bg-[#e5dcf3]", label: "Open source" },
  internship: { bg: "bg-[#efe6d2]", label: "Internship" },
  milestone: { bg: "bg-[#f2e8d8]", label: "Milestone" },
};

function Keepsake({ a, i }: { a: Achievement; i: number }) {
  const k = KIND_STYLE[a.kind] ?? KIND_STYLE.milestone;
  const href = a.file_url ?? a.link;
  const body = (
    <>
      <Tape className="-top-3 left-1/2 w-16 -translate-x-1/2 -rotate-3" />
      <div className={a.kind === "certification" ? "border-4 border-double border-[#c9b58e] p-3" : "p-1"}>
        <p className="t-mono text-[9px] text-[#7a6a55]">
          {k.label} {a.date && `· ${new Date(a.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`}
          {!a.published && " · DRAFT"}
        </p>
        {a.file_url && a.file_type === "image" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.file_url} alt={a.title} className="mt-2 aspect-[4/3] w-full object-cover" />
        )}
        {a.file_url && a.file_type === "pdf" && (
          <div className="mt-2 grid aspect-[4/3] place-items-center bg-[#f1ece2]">
            <span className="t-mono text-[11px] text-[#8a2b22]">PDF ↗</span>
          </div>
        )}
        <h3 className="t-head mt-2 text-[16px] leading-tight">{a.title}</h3>
        {a.issuer && <p className="text-[13px] text-[#5a4c3b]">{a.issuer}</p>}
        {a.description && <p className="mt-1 text-[13px] leading-snug">{a.description}</p>}
      </div>
    </>
  );
  const cls = `relative block p-3 text-[#231a12] shadow-[0_10px_24px_rgba(60,35,15,.22)] transition-transform hover:-translate-y-1 hover:rotate-0 ${k.bg}`;
  const style = { rotate: `${[-2, 1.5, -1, 2.5, -2.5, 1][i % 6]}deg` };
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={style} aria-label={`${a.title}: open`}>
      {body}
    </a>
  ) : (
    <div className={cls} style={style}>{body}</div>
  );
}

export function Achievements() {
  const { achievements } = useSite();
  if (achievements.length === 0)
    return (
      <div>
        <p className="max-w-[58ch] text-[16px] leading-relaxed">
          Certificates, hackathons, competitions, awards and milestones end up in here as physical keepsakes.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
          {["certificate", "badge", "hackathon pass", "award"].map((s, i) => (
            <div key={s} className="relative grid h-36 w-48 place-items-center border-2 border-dashed border-[#b9ab94] p-3" style={{ rotate: `${[-3, 4, -5, 2][i]}deg` }}>
              <span className="t-hand text-center text-[calc(16px*var(--hand-scale))] leading-tight text-[#8a7a62]">your first {s} goes here</span>
            </div>
          ))}
        </div>
        <div className="mt-8 max-w-[560px]">
          <Placeholder>nothing added yet. Add certificates (image or PDF) from the admin dashboard</Placeholder>
        </div>
      </div>
    );
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {achievements.map((a, i) => <Keepsake key={a.id} a={a} i={i} />)}
    </div>
  );
}

/* ---------------- Updates: dated cards on a timeline ---------------- */
const NOTE_BG = ["bg-[var(--yellow)]", "bg-[#f3d9d4]", "bg-[#d9e3d0]", "bg-[#dfe6ee]"];

export function Updates() {
  const { updates } = useSite();
  if (updates.length === 0)
    return (
      <div className="max-w-[520px]">
        <Placeholder>no updates posted yet. You&apos;ll publish them from the admin dashboard</Placeholder>
      </div>
    );
  return (
    <ol className="relative border-l-2 border-dashed border-[#b9ab94] pl-6">
      {updates.map((u, i) => (
        <li key={u.id} className="relative mb-8">
          <span className="absolute -left-[33px] top-3 h-4 w-4 rounded-full border-2 border-[#231a12] bg-[var(--off)]" />
          <div className={`relative w-fit max-w-[520px] p-4 shadow-[0_8px_18px_rgba(60,35,15,.22)] ${NOTE_BG[i % NOTE_BG.length]}`} style={{ rotate: `${[-1, 0.8, -0.5, 1.2][i % 4]}deg` }}>
            <p className="t-mono text-[10px] opacity-70">
              {new Date(u.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {u.kind}
              {!u.published && " · DRAFT"}
            </p>
            <p className="t-head mt-1 text-[17px] leading-tight">{u.title}</p>
            {u.body && <p className="mt-1 whitespace-pre-line text-[15px] leading-snug">{u.body}</p>}
            {u.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={u.image_url} alt="" className="mt-3 max-h-56 w-full object-cover" />
            )}
            {u.link && (
              <a href={u.link} target="_blank" rel="noopener noreferrer" className="t-mono mt-2 inline-block text-[11px] underline">
                link ↗
              </a>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- Connect ---------------- */
function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function Connect() {
  const { profile: PROFILE } = useSite();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy my email:", PROFILE.email);
    }
  };
  return (
    <div>
      <p className="t-hand text-[calc(24px*var(--hand-scale))] leading-tight text-[#1b2f6e]">
        say hi, ask about a project, or just tell me what you found in the box.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a className={btnPaper} href={`mailto:${PROFILE.email}?subject=${encodeURIComponent("Hello from your portfolio")}`}>
          <MailIcon /> Contact me
        </a>
        <button type="button" className={btnPaper} onClick={copy} aria-live="polite">
          {copied ? "Copied ✓" : `Copy email · ${PROFILE.email}`}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className={btnPaper} href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer">
          <LinkedInIcon /> LinkedIn ↗
        </a>
        <a className={btnPaper} href={PROFILE.links.github} target="_blank" rel="noopener noreferrer">
          <GitHubIcon /> GitHub ↗
        </a>
        <a className={btnPaper} href="/resume" target="_blank" rel="noopener">
          ⤓ Resume
        </a>
      </div>
      {(PROFILE.links.instagram || PROFILE.links.other.length > 0) && (
        <div className="mt-4 flex flex-wrap gap-3">
          {PROFILE.links.instagram && (
            <a className={btnPaper} href={PROFILE.links.instagram} target="_blank" rel="noopener noreferrer">
              <InstagramIcon /> Instagram ↗
            </a>
          )}
          {PROFILE.links.other.map((l) => (
            <a key={l.url} className={btnPaper} href={l.url} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
