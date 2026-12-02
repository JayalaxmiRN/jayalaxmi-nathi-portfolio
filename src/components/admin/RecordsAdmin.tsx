"use client";

import { useState } from "react";
import { isValidUrl } from "@/lib/supabase";
import { ACHIEVEMENT_KINDS, UPDATE_KINDS, type Achievement, type Update } from "@/lib/types";
import { Area, Card, Field, Text, Toast, Upload, UrlInput, btnDanger, btnGhost, btnPrimary, inputCls, useTable } from "./kit";

type Msg = { kind: "ok" | "err"; text: string } | null;

/* ======================= Achievements & certifications ======================= */

const NEW_A: Partial<Achievement> = { title: "", kind: "certification", issuer: "", date: null, description: "", link: null, file_url: null, file_type: null, published: false, sort: 0 };

function AchievementForm({ initial, onDone, t }: { initial: Partial<Achievement>; onDone: () => void; t: ReturnType<typeof useTable<Achievement>> }) {
  const [a, setA] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const set = (p: Partial<Achievement>) => setA((x) => ({ ...x, ...p }));

  const save = async (published: boolean) => {
    if (!a.title?.trim()) return setMsg({ kind: "err", text: "Add a title." });
    if (a.link && !isValidUrl(a.link)) return setMsg({ kind: "err", text: "The link isn't a valid URL." });
    setBusy(true);
    try {
      const row = await t.upsert({ ...a, title: a.title.trim(), published, sort: a.sort ?? t.rows.length });
      setA(row);
      setMsg({ kind: "ok", text: published ? "Published ✓" : "Saved as draft ✓" });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <button type="button" className={btnGhost} onClick={onDone}>← all achievements</button>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Field label="Title"><Text value={a.title} onChange={(v) => set({ title: v })} placeholder="e.g. Google Cloud Generative AI badge" /></Field>
        <Field label="Type">
          <select className={inputCls} value={a.kind} onChange={(e) => set({ kind: e.target.value as Achievement["kind"] })}>
            {ACHIEVEMENT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </Field>
        <Field label="Issued by"><Text value={a.issuer} onChange={(v) => set({ issuer: v })} placeholder="organisation" /></Field>
        <Field label="Date"><input type="date" className={inputCls} value={a.date ?? ""} onChange={(e) => set({ date: e.target.value || null })} /></Field>
        <div className="md:col-span-2"><Field label="Description" hint="optional"><Area rows={3} value={a.description} onChange={(v) => set({ description: v })} /></Field></div>
        <Field label="Verification link" hint="optional"><UrlInput value={a.link} onChange={(v) => set({ link: v })} /></Field>
        <Field label="Certificate file" hint="image or PDF, up to 15 MB">
          <div className="flex flex-wrap items-center gap-3">
            <Upload folder="achievements" accept="image/*,application/pdf" label={a.file_url ? "Replace file" : "Upload file"} onUploaded={(url, f) => set({ file_url: url, file_type: f.type === "application/pdf" ? "pdf" : "image" })} />
            {a.file_url && (
              <>
                <a className="t-mono text-[10px] underline" href={a.file_url} target="_blank" rel="noopener noreferrer">view {a.file_type} ↗</a>
                <button type="button" className="t-mono text-[10px] underline" onClick={() => set({ file_url: null, file_type: null })}>remove</button>
              </>
            )}
          </div>
        </Field>
      </div>
      <div className="mt-8 flex flex-wrap gap-3 border-t-2 border-dashed border-[#231a12]/30 pt-5">
        <button type="button" className={btnGhost} disabled={busy} onClick={() => save(false)}>{a.published ? "Unpublish" : "Save draft"}</button>
        <button type="button" className={btnPrimary} disabled={busy} onClick={() => save(true)}>{a.published ? "Update" : "Publish"}</button>
        {a.id && (
          <button type="button" className={`${btnDanger} ml-auto`} disabled={busy} onClick={async () => { if (confirm(`Delete “${a.title}” permanently?`)) { await t.remove(a.id!); onDone(); } }}>
            Delete
          </button>
        )}
      </div>
      <Toast msg={msg} />
    </Card>
  );
}

export function AchievementsAdmin() {
  const t = useTable<Achievement>("achievements", [{ column: "sort", ascending: true }, { column: "date", ascending: false }]);
  const [editing, setEditing] = useState<Partial<Achievement> | null>(null);
  if (editing) return <AchievementForm key={editing.id ?? "new"} initial={editing} t={t} onDone={() => setEditing(null)} />;

  const move = async (i: number, d: -1 | 1) => {
    const a = t.rows[i], b = t.rows[i + d];
    if (!a || !b) return;
    await t.upsert({ id: a.id, sort: i + d });
    await t.upsert({ id: b.id, sort: i });
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="t-head text-[24px]">Achievements &amp; certifications</h2>
        <button type="button" className={btnPrimary} onClick={() => setEditing({ ...NEW_A })}>+ Add</button>
      </div>
      {t.err && <p className="mt-3 text-[var(--red)]">{t.err}</p>}
      {!t.loading && t.rows.length === 0 && <p className="mt-6 text-[#8a7a62]">Nothing yet. Add your first certificate.</p>}
      <ul className="mt-6 divide-y-2 divide-dashed divide-[#231a12]/20">
        {t.rows.map((a, i) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="flex flex-col">
              <button type="button" aria-label="Move up" className="text-[11px] disabled:opacity-20" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
              <button type="button" aria-label="Move down" className="text-[11px] disabled:opacity-20" disabled={i === t.rows.length - 1} onClick={() => move(i, 1)}>▼</button>
            </span>
            <span className={`t-mono w-16 text-[10px] ${a.published ? "text-[var(--green)]" : "text-[#8a7a62]"}`}>{a.published ? "● live" : "○ draft"}</span>
            <button type="button" className="flex-1 text-left font-medium hover:underline" onClick={() => setEditing(a)}>{a.title}</button>
            <span className="t-mono text-[10px] text-[#8a7a62]">{a.kind}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ======================= Updates & milestones ======================= */

const NEW_U = (): Partial<Update> => ({ title: "", body: "", kind: "milestone", date: new Date().toISOString().slice(0, 10), link: null, image_url: null, published: false });

function UpdateForm({ initial, onDone, t }: { initial: Partial<Update>; onDone: () => void; t: ReturnType<typeof useTable<Update>> }) {
  const [u, setU] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const set = (p: Partial<Update>) => setU((x) => ({ ...x, ...p }));
  const save = async (published: boolean) => {
    if (!u.title?.trim()) return setMsg({ kind: "err", text: "Add a title." });
    if (u.link && !isValidUrl(u.link)) return setMsg({ kind: "err", text: "The link isn't a valid URL." });
    setBusy(true);
    try {
      setU(await t.upsert({ ...u, title: u.title.trim(), published }));
      setMsg({ kind: "ok", text: published ? "Published ✓" : "Saved as draft ✓" });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <button type="button" className={btnGhost} onClick={onDone}>← all updates</button>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <div className="md:col-span-2"><Field label="Title"><Text value={u.title} onChange={(v) => set({ title: v })} placeholder="e.g. Started learning LangGraph" /></Field></div>
        <Field label="Type">
          <select className={inputCls} value={u.kind} onChange={(e) => set({ kind: e.target.value as Update["kind"] })}>
            {UPDATE_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </Field>
        <div className="md:col-span-3"><Field label="Note" hint="optional"><Area rows={3} value={u.body} onChange={(v) => set({ body: v })} /></Field></div>
        <Field label="Date"><input type="date" className={inputCls} value={u.date ?? ""} onChange={(e) => set({ date: e.target.value })} /></Field>
        <Field label="Link" hint="optional"><UrlInput value={u.link} onChange={(v) => set({ link: v })} /></Field>
        <Field label="Photo" hint="optional">
          <div className="flex items-center gap-3">
            <Upload folder="updates" accept="image/*" label={u.image_url ? "Replace" : "Upload"} onUploaded={(url) => set({ image_url: url })} />
            {u.image_url && <button type="button" className="t-mono text-[10px] underline" onClick={() => set({ image_url: null })}>remove</button>}
          </div>
        </Field>
      </div>
      <div className="mt-8 flex flex-wrap gap-3 border-t-2 border-dashed border-[#231a12]/30 pt-5">
        <button type="button" className={btnGhost} disabled={busy} onClick={() => save(false)}>{u.published ? "Unpublish" : "Save draft"}</button>
        <button type="button" className={btnPrimary} disabled={busy} onClick={() => save(true)}>{u.published ? "Update" : "Publish"}</button>
        {u.id && (
          <button type="button" className={`${btnDanger} ml-auto`} disabled={busy} onClick={async () => { if (confirm(`Delete “${u.title}” permanently?`)) { await t.remove(u.id!); onDone(); } }}>
            Delete
          </button>
        )}
      </div>
      <Toast msg={msg} />
    </Card>
  );
}

export function UpdatesAdmin() {
  const t = useTable<Update>("updates", [{ column: "date", ascending: false }]);
  const [editing, setEditing] = useState<Partial<Update> | null>(null);
  if (editing) return <UpdateForm key={editing.id ?? "new"} initial={editing} t={t} onDone={() => setEditing(null)} />;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="t-head text-[24px]">Updates &amp; milestones</h2>
        <button type="button" className={btnPrimary} onClick={() => setEditing(NEW_U())}>+ New update</button>
      </div>
      {t.err && <p className="mt-3 text-[var(--red)]">{t.err}</p>}
      {!t.loading && t.rows.length === 0 && <p className="mt-6 text-[#8a7a62]">Nothing posted yet.</p>}
      <ul className="mt-6 divide-y-2 divide-dashed divide-[#231a12]/20">
        {t.rows.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className={`t-mono w-16 text-[10px] ${u.published ? "text-[var(--green)]" : "text-[#8a7a62]"}`}>{u.published ? "● live" : "○ draft"}</span>
            <button type="button" className="flex-1 text-left font-medium hover:underline" onClick={() => setEditing(u)}>{u.title}</button>
            <span className="t-mono text-[10px] text-[#8a7a62]">{u.kind} · {u.date}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
