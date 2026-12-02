"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { getSupabase, isValidUrl, loadContent, saveContent, uploadFile } from "@/lib/supabase";
import type { ContentKey, ContentMap } from "@/lib/types";

/* ---------------- form widgets ---------------- */

export const inputCls =
  "w-full border-2 border-[#231a12]/80 bg-white px-3 py-2 text-[15px] text-[#231a12] outline-none focus:border-[var(--red)] focus:shadow-[3px_3px_0_#231a12]";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="t-mono text-[10px] text-[#5a4c3b]">{label}</span>
      {hint && <span className="ml-2 text-[12px] text-[#8a7a62]">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function Text({ value, onChange, placeholder, type = "text" }: { value: string | null | undefined; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return <input type={type} className={inputCls} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function Area({ value, onChange, rows = 4, placeholder }: { value: string | null | undefined; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return <textarea className={`${inputCls} leading-relaxed`} rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

/** One item per line ↔ string[]. Give it a `key` when the parent swaps to a different record. */
export function Lines({ value, onChange, rows = 4, placeholder }: { value: string[]; onChange: (v: string[]) => void; rows?: number; placeholder?: string }) {
  const [text, setText] = useState(() => value.join("\n"));
  return (
    <textarea
      className={`${inputCls} leading-relaxed`}
      rows={rows}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

export function UrlInput({ value, onChange, placeholder = "https://…" }: { value: string | null | undefined; onChange: (v: string | null) => void; placeholder?: string }) {
  const bad = Boolean(value) && !isValidUrl(value!);
  return (
    <div>
      <input
        type="url"
        className={`${inputCls} ${bad ? "border-[var(--red)]" : ""}`}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.trim() || null)}
        aria-invalid={bad}
      />
      {bad && <p className="mt-1 text-[12px] text-[var(--red)]">That doesn&apos;t look like a full link. It should start with https://</p>}
    </div>
  );
}

export const btn =
  "t-mono inline-flex items-center gap-2 border-2 border-[#231a12] px-3 py-2 text-[11px] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0";
export const btnPrimary = `${btn} bg-[#231a12] text-[var(--cream)] shadow-[3px_3px_0_var(--red)]`;
export const btnGhost = `${btn} bg-white text-[#231a12] shadow-[3px_3px_0_#231a12]`;
export const btnDanger = `${btn} border-[var(--red)] bg-white text-[var(--red)]`;

export function Upload({
  folder,
  accept,
  label,
  onUploaded,
}: {
  folder: string;
  accept: string;
  label: string;
  onUploaded: (url: string, file: File) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <span className="inline-flex flex-col">
      <button type="button" className={btnGhost} disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? "Uploading…" : `⇪ ${label}`}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          setErr(null);
          try {
            onUploaded(await uploadFile(folder, f), f);
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Upload failed");
          } finally {
            setBusy(false);
          }
        }}
      />
      {err && <span className="mt-1 text-[12px] text-[var(--red)]">{err}</span>}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`border-2 border-[#231a12] bg-[var(--off)] p-5 shadow-[5px_5px_0_rgba(0,0,0,.55)] sm:p-6 ${className}`}>{children}</section>;
}

export function Toast({ msg }: { msg: { kind: "ok" | "err"; text: string } | null }) {
  if (!msg) return null;
  return (
    <p role="status" className={`t-mono mt-3 text-[11px] ${msg.kind === "ok" ? "text-[var(--green)]" : "text-[var(--red)]"}`}>
      {msg.text}
    </p>
  );
}

/* ---------------- draft / publish editor for site_content keys ---------------- */

export function useContentEditor<K extends ContentKey>(key: K, seed: ContentMap[K]) {
  const [value, setValue] = useState<ContentMap[K]>(seed);
  const [published, setPublished] = useState<string>(JSON.stringify(seed));
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [draft, pub] = await Promise.all([loadContent("draft"), loadContent("published")]);
        const d = (draft[key] ?? seed) as ContentMap[K];
        setValue(d);
        setPublished(JSON.stringify(pub[key] ?? seed));
      } catch (e) {
        setMsg({ kind: "err", text: e instanceof Error ? e.message : "Couldn't load" });
      } finally {
        setLoaded(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const save = useCallback(
    async (publish: boolean, override?: ContentMap[K]) => {
      setBusy(true);
      setMsg(null);
      try {
        const v = override ?? value;
        await saveContent(key, v, publish);
        if (publish) setPublished(JSON.stringify(v));
        setMsg({ kind: "ok", text: publish ? "Published ✓ Visitors see this now." : "Draft saved ✓ Only you can see it (use Preview)." });
      } catch (e) {
        setMsg({ kind: "err", text: e instanceof Error ? e.message : "Save failed" });
      } finally {
        setBusy(false);
      }
    },
    [key, value],
  );

  const unpublished = loaded && JSON.stringify(value) !== published;
  return { value, setValue, loaded, busy, msg, save, unpublished };
}

export function PublishBar({ busy, unpublished, onSave, onPublish, msg, invalid }: { busy: boolean; unpublished: boolean; onSave: () => void; onPublish: () => void; msg: { kind: "ok" | "err"; text: string } | null; invalid?: string | null }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 border-t-2 border-[#231a12] bg-[var(--off)] px-5 py-3 sm:-mx-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={btnGhost} disabled={busy || Boolean(invalid)} onClick={onSave}>Save draft</button>
        <button type="button" className={btnPrimary} disabled={busy || Boolean(invalid)} onClick={onPublish}>Publish</button>
        <a className="t-mono text-[11px] underline" href="/?preview=1" target="_blank" rel="noopener">Preview drafts ↗</a>
        {unpublished && <span className="t-mono text-[10px] text-[var(--red)]">● unpublished changes</span>}
      </div>
      {invalid && <p className="mt-2 text-[12px] text-[var(--red)]">{invalid}</p>}
      <Toast msg={msg} />
    </div>
  );
}

/* ---------------- table rows (journal, achievements, updates) ---------------- */

export function useTable<T extends { id: string }>(table: string, order: { column: string; ascending: boolean }[]) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    let q = sb.from(table).select("*");
    for (const o of order) q = q.order(o.column, { ascending: o.ascending });
    const { data, error } = await q;
    if (error) setErr(error.message);
    else setRows((data ?? []) as T[]);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load
    reload();
  }, [reload]);

  const upsert = async (row: Partial<T>) => {
    const sb = getSupabase()!;
    const { data, error } = await sb.from(table).upsert({ ...row, updated_at: new Date().toISOString() }).select().single();
    if (error) throw error;
    await reload();
    return data as T;
  };
  const remove = async (id: string) => {
    const sb = getSupabase()!;
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) throw error;
    await reload();
  };
  return { rows, loading, err, reload, upsert, remove };
}
