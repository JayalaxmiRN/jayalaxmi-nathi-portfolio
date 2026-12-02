"use client";

import { useState } from "react";
import { PROFILE, PROJECTS, SKILL_GROUPS } from "@/content/profile";
import { isValidUrl, slugify } from "@/lib/supabase";
import type { Entry, ProfileContent, Project, ResumeFile, SkillGroup } from "@/lib/types";
import { Area, Card, Field, Lines, PublishBar, Text, Upload, UrlInput, btnDanger, btnGhost, btnPrimary, inputCls, useContentEditor } from "./kit";

const Loading = () => <Card><p className="text-[#8a7a62]">Loading…</p></Card>;

/* ======================= Profile: About, links, education, experience ======================= */

function EntryList({ label, value, onChange }: { label: string; value: Entry[]; onChange: (v: Entry[]) => void }) {
  const set = (i: number, p: Partial<Entry>) => onChange(value.map((e, j) => (j === i ? { ...e, ...p } : e)));
  return (
    <div>
      <h4 className="t-head text-[15px]">{label}</h4>
      <div className="mt-2 space-y-3">
        {value.map((e, i) => (
          <div key={i} className="grid gap-2 border-2 border-dashed border-[#231a12]/25 p-3 md:grid-cols-3">
            <Text value={e.title} onChange={(v) => set(i, { title: v })} placeholder="role / title" />
            <Text value={e.org} onChange={(v) => set(i, { org: v })} placeholder="organisation" />
            <Text value={e.when} onChange={(v) => set(i, { when: v })} placeholder="e.g. Jun – Aug 2026" />
            <div className="md:col-span-3"><Area rows={2} value={e.notes} onChange={(v) => set(i, { notes: v })} placeholder="what you did (optional)" /></div>
            <button type="button" className={`${btnDanger} w-fit`} onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className={btnGhost} onClick={() => onChange([...value, { title: "", org: "", when: "", notes: "" }])}>+ Add {label.toLowerCase().replace(/s$/, "")}</button>
      </div>
    </div>
  );
}

export function ProfileAdmin() {
  const ed = useContentEditor("profile", PROFILE);
  if (!ed.loaded) return <Loading />;
  const p = ed.value;
  const set = (patch: Partial<ProfileContent>) => ed.setValue({ ...p, ...patch });
  const about = (k: keyof ProfileContent["about"], v: string) => set({ about: { ...p.about, [k]: v || null } });
  const edu = p.education[0];
  const setEdu = (patch: Partial<ProfileContent["education"][number]>) => set({ education: [{ ...edu, ...patch }, ...p.education.slice(1)] });

  const urls = [p.links.github, p.links.linkedin, p.links.instagram, ...p.links.other.map((o) => o.url)].filter(Boolean) as string[];
  const invalid = urls.some((u) => !isValidUrl(u)) ? "Fix the highlighted links before saving." : null;

  return (
    <Card>
      <h2 className="t-head text-[24px]">About me &amp; profile</h2>

      <div className="mt-6 grid gap-8 md:grid-cols-[200px_1fr]">
        <Field label="Photo">
          <div className="space-y-2">
            {p.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photo} alt="" className="aspect-[4/5] w-full object-cover" />
            ) : (
              <div className="grid aspect-[4/5] place-items-center border-2 border-dashed border-[#231a12]/30 text-[12px] text-[#8a7a62]">no photo yet</div>
            )}
            <Upload folder="profile" accept="image/*" label={p.photo ? "Replace" : "Upload photo"} onUploaded={(url) => set({ photo: url })} />
          </div>
        </Field>
        <div className="grid gap-5">
          <Field label="Headline"><Area rows={2} value={p.headline} onChange={(v) => set({ headline: v })} /></Field>
          <Field label="Professional summary" hint="the 'official version' clipping"><Area rows={5} value={p.summary} onChange={(v) => set({ summary: v })} /></Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Location"><Text value={p.location} onChange={(v) => set({ location: v })} /></Field>
            <Field label="Public email"><Text type="email" value={p.email} onChange={(v) => set({ email: v })} /></Field>
          </div>
        </div>
      </div>

      <h3 className="t-head mt-10 text-[18px]">In your own words</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <Field label="Hello (intro)"><Area value={p.about.intro} onChange={(v) => about("intro", v)} /></Field>
        <Field label="Things I'm into (interests)"><Area value={p.about.interests} onChange={(v) => about("interests", v)} /></Field>
        <Field label="Where I'm headed (aspirations)"><Area value={p.about.aspirations} onChange={(v) => about("aspirations", v)} /></Field>
        <Field label="The creative side"><Area value={p.about.creativeSide} onChange={(v) => about("creativeSide", v)} /></Field>
        <div className="md:col-span-2"><Field label="What I believe (philosophy)"><Area value={p.about.philosophy} onChange={(v) => about("philosophy", v)} /></Field></div>
      </div>

      <h3 className="t-head mt-10 text-[18px]">Links</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-3">
        <Field label="GitHub"><UrlInput value={p.links.github} onChange={(v) => set({ links: { ...p.links, github: v ?? "" } })} /></Field>
        <Field label="LinkedIn"><UrlInput value={p.links.linkedin} onChange={(v) => set({ links: { ...p.links, linkedin: v ?? "" } })} /></Field>
        <Field label="Instagram" hint="optional"><UrlInput value={p.links.instagram} onChange={(v) => set({ links: { ...p.links, instagram: v } })} /></Field>
      </div>
      <div className="mt-4 space-y-2">
        {p.links.other.map((o, i) => (
          <div key={i} className="grid items-start gap-2 md:grid-cols-[200px_1fr_auto]">
            <Text value={o.label} onChange={(v) => set({ links: { ...p.links, other: p.links.other.map((x, j) => (j === i ? { ...x, label: v } : x)) } })} placeholder="label, e.g. Medium" />
            <UrlInput value={o.url} onChange={(v) => set({ links: { ...p.links, other: p.links.other.map((x, j) => (j === i ? { ...x, url: v ?? "" } : x)) } })} />
            <button type="button" className={btnDanger} onClick={() => set({ links: { ...p.links, other: p.links.other.filter((_, j) => j !== i) } })}>✕</button>
          </div>
        ))}
        <button type="button" className={btnGhost} onClick={() => set({ links: { ...p.links, other: [...p.links.other, { label: "", url: "" }] } })}>+ Add another account</button>
      </div>

      <h3 className="t-head mt-10 text-[18px]">GitHub box</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <Field label="Featured repositories" hint="one repo name per line, exactly as on GitHub">
          <Lines value={p.featuredRepos} onChange={(v) => set({ featuredRepos: v })} rows={3} />
        </Field>
      </div>

      <h3 className="t-head mt-10 text-[18px]">Education</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <Field label="College"><Text value={edu.school} onChange={(v) => setEdu({ school: v })} /></Field>
        <Field label="Place"><Text value={edu.place} onChange={(v) => setEdu({ place: v })} /></Field>
        <Field label="Degree"><Text value={edu.degree} onChange={(v) => setEdu({ degree: v })} /></Field>
        <Field label="Graduation"><Text value={edu.when} onChange={(v) => setEdu({ when: v })} /></Field>
        <Field label="Relevant coursework" hint="one per line"><Lines value={edu.coursework} onChange={(v) => setEdu({ coursework: v })} rows={6} /></Field>
        <Field label="Academic details" hint="optional: CGPA, start year…"><Area rows={6} value={edu.details} onChange={(v) => setEdu({ details: v || null })} /></Field>
      </div>

      <h3 className="t-head mt-10 text-[18px]">Experience</h3>
      <div className="mt-4 grid gap-8">
        <EntryList label="Internships" value={p.internships} onChange={(v) => set({ internships: v })} />
        <EntryList label="Training" value={p.training} onChange={(v) => set({ training: v })} />
        <EntryList label="Volunteering" value={p.volunteering} onChange={(v) => set({ volunteering: v })} />
      </div>

      <PublishBar busy={ed.busy} unpublished={ed.unpublished} msg={ed.msg} invalid={invalid} onSave={() => ed.save(false)} onPublish={() => ed.save(true)} />
    </Card>
  );
}

/* ======================= Skills ======================= */

export function SkillsAdmin() {
  const ed = useContentEditor("skills", SKILL_GROUPS);
  const prof = useContentEditor("profile", PROFILE);
  if (!ed.loaded || !prof.loaded) return <Loading />;
  const groups = ed.value;
  const setG = (i: number, g: Partial<SkillGroup>) => ed.setValue(groups.map((x, j) => (j === i ? { ...x, ...g } : x)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...groups];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    ed.setValue(next);
  };
  return (
    <div className="space-y-8">
      <Card>
        <h2 className="t-head text-[24px]">Skills</h2>
        <p className="mt-2 text-[14px] text-[#5a4c3b]">No proficiency levels are shown unless you add them yourself, e.g. &quot;Python · advanced&quot;.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {groups.map((g, i) => (
            <div key={i} className="border-2 border-dashed border-[#231a12]/25 p-3">
              <div className="flex gap-2">
                <input className={`${inputCls} t-head`} value={g.title} onChange={(e) => setG(i, { title: e.target.value })} />
                <button type="button" aria-label="Move up" className={btnGhost} disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                <button type="button" aria-label="Move down" className={btnGhost} disabled={i === groups.length - 1} onClick={() => move(i, 1)}>▼</button>
              </div>
              <div className="mt-2"><Lines key={`${i}-${g.title}`} value={g.items} onChange={(v) => setG(i, { items: v })} rows={6} placeholder="one skill per line" /></div>
              <button type="button" className={`${btnDanger} mt-2`} onClick={() => confirm(`Remove the “${g.title}” group?`) && ed.setValue(groups.filter((_, j) => j !== i))}>Remove group</button>
            </div>
          ))}
        </div>
        <button type="button" className={`${btnGhost} mt-4`} onClick={() => ed.setValue([...groups, { title: "New group", items: [] }])}>+ Add group</button>
        <PublishBar busy={ed.busy} unpublished={ed.unpublished} msg={ed.msg} onSave={() => ed.save(false)} onPublish={() => ed.save(true)} />
      </Card>

      <Card>
        <h2 className="t-head text-[24px]">Currently exploring</h2>
        <div className="mt-4"><Field label="One topic per line"><Lines value={prof.value.currentlyExploring} onChange={(v) => prof.setValue({ ...prof.value, currentlyExploring: v })} rows={5} /></Field></div>
        <PublishBar busy={prof.busy} unpublished={prof.unpublished} msg={prof.msg} onSave={() => prof.save(false)} onPublish={() => prof.save(true)} />
      </Card>
    </div>
  );
}

/* ======================= Projects ======================= */

const ACCENTS = [["var(--red)", "Red"], ["var(--green)", "Green"], ["var(--yellow)", "Yellow"], ["#9fd3dc", "Blue"], ["var(--kraft-l)", "Kraft"]];

function ProjectForm({ p, onChange }: { p: Project; onChange: (p: Project) => void }) {
  const set = (patch: Partial<Project>) => onChange({ ...p, ...patch });
  const long = (k: "problem" | "solution" | "contribution" | "challenges" | "lessons", label: string) => (
    <Field label={label}><Area rows={3} value={p[k]} onChange={(v) => set({ [k]: v || null })} /></Field>
  );
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-3">
        <Field label="Name"><Text value={p.name} onChange={(v) => set({ name: v })} /></Field>
        <Field label="Tagline"><Text value={p.tagline} onChange={(v) => set({ tagline: v })} /></Field>
        <Field label="When"><Text value={p.when} onChange={(v) => set({ when: v })} placeholder="2025 – 2026" /></Field>
        <Field label="Category sticker"><Text value={p.category} onChange={(v) => set({ category: v })} /></Field>
        <Field label="Accent colour">
          <select className={inputCls} value={p.accent} onChange={(e) => set({ accent: e.target.value })}>
            {ACCENTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Tech stack" hint="comma separated"><Text value={p.stack.join(", ")} onChange={(v) => set({ stack: v.split(",").map((s) => s.trim()).filter(Boolean) })} /></Field>
        <Field label="GitHub repository"><UrlInput value={p.repo} onChange={(v) => set({ repo: v ?? "" })} /></Field>
        <Field label="Live demo" hint="optional"><UrlInput value={p.live} onChange={(v) => set({ live: v })} /></Field>
      </div>
      <Field label="Short description"><Area rows={2} value={p.short} onChange={(v) => set({ short: v })} /></Field>
      <div className="grid gap-5 md:grid-cols-2">
        {long("problem", "Problem statement")}
        {long("solution", "Solution")}
        {long("contribution", "My contribution")}
        <Field label="Important features" hint="one per line"><Lines value={p.features} onChange={(v) => set({ features: v })} rows={4} /></Field>
        {long("challenges", "Development challenges")}
        {long("lessons", "Lessons learned")}
      </div>
      <Field label="What I built" hint="one bullet per line (from your resume)"><Lines value={p.built} onChange={(v) => set({ built: v })} rows={6} /></Field>
      <Field label="Screenshots" hint="the first one is the cover">
        <div className="flex flex-wrap items-end gap-3">
          {p.screenshots.map((s, i) => (
            <div key={s} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s} alt="" className="h-24 w-32 object-cover" />
              <div className="mt-1 flex gap-2">
                {i > 0 && <button type="button" className="t-mono text-[10px] underline" onClick={() => set({ screenshots: [s, ...p.screenshots.filter((x) => x !== s)] })}>make cover</button>}
                <button type="button" className="t-mono text-[10px] text-[var(--red)] underline" onClick={() => set({ screenshots: p.screenshots.filter((x) => x !== s) })}>remove</button>
              </div>
            </div>
          ))}
          <Upload folder={`projects/${p.slug}`} accept="image/*" label="Add screenshot" onUploaded={(url) => set({ screenshots: [...p.screenshots, url] })} />
        </div>
      </Field>
    </div>
  );
}

export function ProjectsAdmin() {
  const ed = useContentEditor("projects", PROJECTS);
  const [open, setOpen] = useState<number | null>(null);
  if (!ed.loaded) return <Loading />;
  const list = ed.value;
  const move = (i: number, d: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    ed.setValue(next);
    if (open === i) setOpen(i + d);
  };
  const urls = list.flatMap((p) => [p.repo, p.live]).filter(Boolean) as string[];
  const invalid = urls.some((u) => !isValidUrl(u)) ? "One of the project links isn't a valid URL." : null;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="t-head text-[24px]">Projects</h2>
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            const name = "New project";
            ed.setValue([...list, { slug: `${slugify(name)}-${Date.now().toString(36)}`, name, tagline: "", when: "", category: "", stack: [], short: "", built: [], problem: null, solution: null, contribution: null, features: [], challenges: null, lessons: null, repo: "", live: null, screenshots: [], accent: "var(--kraft-l)" }]);
            setOpen(list.length);
          }}
        >
          + Add project
        </button>
      </div>
      <p className="mt-2 text-[14px] text-[#5a4c3b]">The order here is the order on the site. The first three appear in the collage; more appear below it.</p>
      <ul className="mt-6 space-y-3">
        {list.map((p, i) => (
          <li key={p.slug} className="border-2 border-[#231a12]/70 bg-white">
            <div className="flex flex-wrap items-center gap-3 p-3">
              <span className="flex flex-col">
                <button type="button" aria-label="Move up" className="text-[11px] disabled:opacity-20" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                <button type="button" aria-label="Move down" className="text-[11px] disabled:opacity-20" disabled={i === list.length - 1} onClick={() => move(i, 1)}>▼</button>
              </span>
              <span className="h-4 w-4" style={{ background: p.accent }} />
              <button type="button" className="t-head flex-1 text-left text-[16px] hover:underline" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                {p.name || "Untitled"} {open === i ? "▾" : "▸"}
              </button>
              <button type="button" className={btnDanger} onClick={() => { if (confirm(`Remove “${p.name}” from the site? (It's only gone for visitors once you publish.)`)) { ed.setValue(list.filter((_, j) => j !== i)); setOpen(null); } }}>
                Delete
              </button>
            </div>
            {open === i && (
              <div className="border-t-2 border-dashed border-[#231a12]/30 p-4">
                <ProjectForm key={p.slug} p={p} onChange={(np) => ed.setValue(list.map((x, j) => (j === i ? np : x)))} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <PublishBar busy={ed.busy} unpublished={ed.unpublished} msg={ed.msg} invalid={invalid} onSave={() => ed.save(false)} onPublish={() => ed.save(true)} />
    </Card>
  );
}

/* ======================= Resume file ======================= */

export function ResumeAdmin() {
  const ed = useContentEditor("resume", null as ResumeFile | null);
  if (!ed.loaded) return <Loading />;
  return (
    <Card>
      <h2 className="t-head text-[24px]">Resume PDF</h2>
      <p className="mt-2 max-w-[60ch] text-[14px] text-[#5a4c3b]">
        Upload the version you want visitors to download. You chose not to show your phone number publicly, so use a copy without it.
        The web version of your resume on the site comes from your profile, projects and skills.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Upload folder="resume" accept="application/pdf" label={ed.value ? "Replace PDF" : "Upload PDF"} onUploaded={(url, f) => ed.setValue({ url, name: f.name, uploadedAt: new Date().toISOString() })} />
        {ed.value && (
          <>
            <a className="t-mono text-[11px] underline" href={ed.value.url} target="_blank" rel="noopener noreferrer">{ed.value.name} ↗</a>
            <button type="button" className={btnDanger} onClick={() => ed.setValue(null)}>Remove from site</button>
          </>
        )}
      </div>
      <PublishBar busy={ed.busy} unpublished={ed.unpublished} msg={ed.msg} onSave={() => ed.save(false)} onPublish={() => ed.save(true)} />
    </Card>
  );
}
