"use client";

import { useMemo, useRef, useState } from "react";
import { renderMarkdown } from "@/lib/markdown";
import { slugify } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import { Area, Card, Field, Text, Toast, Upload, btnDanger, btnGhost, btnPrimary, inputCls, useTable } from "./kit";

type Draft = Omit<Post, "id" | "created_at" | "updated_at" | "slug"> & { id?: string; slug?: string };
const EMPTY: Draft = { title: "", body: "", excerpt: "", category: "", tags: [], cover_url: null, paper: "notebook", published: false, published_at: null };

const TOOLS = [
  ["B", "bold", "Bold"],
  ["I", "italic", "Italic"],
  ["H", "heading", "Heading"],
  ["❝", "quote", "Quote"],
  ["•", "bullets", "Bullet list"],
  ["1.", "numbers", "Numbered list"],
  ["🔗", "link", "Link"],
  ["—", "divider", "Divider"],
] as const;

const SUGGESTED = ["Philosophy", "Opinions", "Life", "Books", "Reflections", "Lessons", "Career", "Growth", "Technology", "Society", "Random thoughts", "Interesting things"];

function Editor({ initial, onDone, upsert, remove }: { initial: Draft; onDone: () => void; upsert: (r: Partial<Post>) => Promise<Post>; remove: (id: string) => Promise<void> }) {
  const [p, setP] = useState<Draft>(initial);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const set = (patch: Partial<Draft>) => setP((x) => ({ ...x, ...patch }));
  const html = useMemo(() => (tab === "preview" ? renderMarkdown(p.body) : ""), [tab, p.body]);

  /** Wrap the selection (or insert at the cursor) with Markdown. */
  const wrap = (before: string, after = "", placeholder = "") => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const sel = value.slice(a, b) || placeholder;
    const next = value.slice(0, a) + before + sel + after + value.slice(b);
    set({ body: next });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + before.length, a + before.length + sel.length);
    });
  };
  const linePrefix = (prefix: string) => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: a, value } = el;
    const start = value.lastIndexOf("\n", a - 1) + 1;
    set({ body: value.slice(0, start) + prefix + value.slice(start) });
    requestAnimationFrame(() => el.focus());
  };

  const save = async (publish?: boolean) => {
    if (!p.title.trim()) return setMsg({ kind: "err", text: "Give the entry a title first." });
    setBusy(true);
    setMsg(null);
    try {
      const published = publish ?? p.published;
      const row = await upsert({
        ...(p.id ? { id: p.id } : {}),
        title: p.title.trim(),
        slug: p.slug ?? `${slugify(p.title)}-${Date.now().toString(36)}`,
        body: p.body,
        excerpt: p.excerpt?.trim() || null,
        category: p.category?.trim() || null,
        tags: p.tags,
        cover_url: p.cover_url,
        paper: p.paper,
        published,
        published_at: published ? (p.published_at ?? new Date().toISOString()) : p.published_at,
      });
      setP({ ...row });
      setMsg({ kind: "ok", text: published ? "Published ✓" : "Saved as draft ✓ (not visible to visitors)" });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setBusy(false);
    }
  };

  const run = (action: (typeof TOOLS)[number][1]) => {
    if (action === "bold") wrap("**", "**", "bold");
    else if (action === "italic") wrap("_", "_", "italic");
    else if (action === "heading") linePrefix("## ");
    else if (action === "quote") linePrefix("> ");
    else if (action === "bullets") linePrefix("- ");
    else if (action === "numbers") linePrefix("1. ");
    else if (action === "link") wrap("[", "](https://)", "link text");
    else if (action === "divider") wrap("\n\n---\n\n");
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={btnGhost} onClick={onDone}>← all entries</button>
        <span className={`t-mono text-[10px] ${p.published ? "text-[var(--green)]" : "text-[#8a7a62]"}`}>{p.published ? "● published" : "○ draft"}</span>
      </div>

      <div className="mt-6 grid gap-5">
        <Field label="Title">
          <input className={`${inputCls} t-head text-[22px]`} value={p.title} onChange={(e) => set({ title: e.target.value })} placeholder="What's on your mind?" />
        </Field>

        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Category">
            <input className={inputCls} list="journal-cats" value={p.category ?? ""} onChange={(e) => set({ category: e.target.value })} placeholder="e.g. Books" />
            <datalist id="journal-cats">{SUGGESTED.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Tags" hint="comma separated">
            <Text value={p.tags.join(", ")} onChange={(v) => set({ tags: v.split(",").map((t) => t.trim()).filter(Boolean) })} placeholder="ai, college, life" />
          </Field>
          <Field label="Paper">
            <select className={inputCls} value={p.paper} onChange={(e) => set({ paper: e.target.value as Post["paper"] })}>
              <option value="notebook">Notebook page</option>
              <option value="letter">Handwritten letter</option>
              <option value="clipping">Newspaper clipping</option>
            </select>
          </Field>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-1 border-2 border-b-0 border-[#231a12]/80 bg-[#efe7d8] p-1.5">
            {TOOLS.map(([l, action, title]) => (
              <button key={title} type="button" title={title} aria-label={title} onClick={() => run(action)} disabled={tab === "preview"} className="t-mono h-8 min-w-8 px-2 text-[13px] hover:bg-white disabled:opacity-30">
                {l}
              </button>
            ))}
            <Upload folder="journal" accept="image/*" label="Image" onUploaded={(url, f) => wrap(`\n![${f.name.replace(/\.[^.]+$/, "")}](${url})\n`)} />
            <span className="ml-auto flex">
              {(["write", "preview"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t} className={`t-mono px-3 py-1 text-[11px] ${tab === t ? "bg-[#231a12] text-[var(--cream)]" : ""}`}>
                  {t}
                </button>
              ))}
            </span>
          </div>
          {tab === "write" ? (
            <textarea
              ref={ta}
              className={`${inputCls} min-h-[380px] font-[family-name:var(--f-body)] text-[16px] leading-[28px]`}
              value={p.body}
              onChange={(e) => set({ body: e.target.value })}
              placeholder={"Write freely. Markdown works:\n\n## a heading\n**bold**, _italic_, > a quote, - a list"}
            />
          ) : (
            <div className="journal-prose min-h-[380px] border-2 border-[#231a12]/80 bg-white p-6 text-[#1d2433]" dangerouslySetInnerHTML={{ __html: html || "<p><em>Nothing written yet.</em></p>" }} />
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-[1fr_auto]">
          <Field label="Short excerpt" hint="optional; shown on the card">
            <Area rows={2} value={p.excerpt} onChange={(v) => set({ excerpt: v })} />
          </Field>
          <Field label="Cover image">
            <div className="flex items-center gap-3">
              {p.cover_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.cover_url} alt="" className="h-14 w-20 object-cover" />
              )}
              <Upload folder="journal" accept="image/*" label={p.cover_url ? "Replace" : "Upload"} onUploaded={(url) => set({ cover_url: url })} />
              {p.cover_url && <button type="button" className="t-mono text-[10px] underline" onClick={() => set({ cover_url: null })}>remove</button>}
            </div>
          </Field>
        </div>

        <Field label="Publication date" hint="set automatically when first published; change it to back-date">
          <input
            type="date"
            className={`${inputCls} max-w-[220px]`}
            value={p.published_at ? p.published_at.slice(0, 10) : ""}
            onChange={(e) => set({ published_at: e.target.value ? new Date(e.target.value + "T09:00:00").toISOString() : null })}
          />
        </Field>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t-2 border-dashed border-[#231a12]/30 pt-5">
        <button type="button" className={btnGhost} disabled={busy} onClick={() => save(false)}>Save draft</button>
        {p.published ? (
          <>
            <button type="button" className={btnPrimary} disabled={busy} onClick={() => save(true)}>Update published entry</button>
            <button type="button" className={btnGhost} disabled={busy} onClick={() => save(false)}>Unpublish</button>
          </>
        ) : (
          <button type="button" className={btnPrimary} disabled={busy} onClick={() => save(true)}>Publish</button>
        )}
        {p.id && (
          <button
            type="button"
            className={`${btnDanger} ml-auto`}
            disabled={busy}
            onClick={async () => {
              if (!confirm(`Delete “${p.title}” permanently? This can't be undone.`)) return;
              await remove(p.id!);
              onDone();
            }}
          >
            Delete
          </button>
        )}
      </div>
      <Toast msg={msg} />
    </Card>
  );
}

export function JournalAdmin() {
  const t = useTable<Post>("journal_posts", [{ column: "created_at", ascending: false }]);
  const [editing, setEditing] = useState<Draft | null>(null);

  if (editing)
    return <Editor key={editing.id ?? "new"} initial={editing} onDone={() => { setEditing(null); t.reload(); }} upsert={t.upsert} remove={t.remove} />;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="t-head text-[24px]">Journal</h2>
        <button type="button" className={btnPrimary} onClick={() => setEditing({ ...EMPTY })}>+ New entry</button>
      </div>
      {t.err && <p className="mt-3 text-[var(--red)]">{t.err}</p>}
      {t.loading ? (
        <p className="mt-6 text-[#8a7a62]">Loading…</p>
      ) : t.rows.length === 0 ? (
        <p className="t-hand mt-6 text-[calc(22px*var(--hand-scale))] text-[#1b2f6e]">no entries yet. Write the first one ✎</p>
      ) : (
        <ul className="mt-6 divide-y-2 divide-dashed divide-[#231a12]/20">
          {t.rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className={`t-mono w-20 text-[10px] ${p.published ? "text-[var(--green)]" : "text-[#8a7a62]"}`}>{p.published ? "● live" : "○ draft"}</span>
              <button type="button" className="flex-1 text-left text-[16px] font-medium hover:underline" onClick={() => setEditing(p)}>{p.title}</button>
              <span className="t-mono text-[10px] text-[#8a7a62]">{p.category}</span>
              <span className="t-mono text-[10px] text-[#8a7a62]">{new Date(p.published_at ?? p.created_at).toLocaleDateString("en-GB")}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
