"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState, type CSSProperties } from "react";
import { useSite } from "@/lib/site-data";
import { fmtDate, readingTime, renderMarkdown } from "@/lib/markdown";
import type { Post } from "@/lib/types";
import { Kicker, Tape, btnPaper } from "../ui";

const TILT = [-1.4, 1.1, -0.6, 1.6, -1, 0.7];

/** Each post is printed on the paper it was written on. */
const PAPER: Record<Post["paper"], { card: string; style: CSSProperties; reader: string; readerStyle: CSSProperties }> = {
  notebook: {
    card: "bg-white text-[#1d2433]",
    style: { backgroundImage: "linear-gradient(90deg, transparent 30px, #e7a59d 30px 31px, transparent 31px), repeating-linear-gradient(transparent 0 25px, #dfe6ee 25px 26px)" },
    reader: "bg-white text-[#1d2433]",
    readerStyle: { backgroundImage: "linear-gradient(90deg, transparent 54px, #e7a59d 54px 55px, transparent 55px), repeating-linear-gradient(transparent 0 31px, #e3e9f0 31px 32px)", backgroundPositionY: "14px" },
  },
  letter: {
    card: "bg-[#f6efe1] text-[#2a2118]",
    style: { backgroundImage: "radial-gradient(ellipse at 80% 10%, rgba(200,160,110,.18), transparent 60%)" },
    reader: "bg-[#f6efe1] text-[#2a2118]",
    readerStyle: { backgroundImage: "radial-gradient(ellipse at 85% 5%, rgba(200,160,110,.2), transparent 55%)" },
  },
  clipping: {
    card: "bg-[#ece7dc] text-[#1a1a1a]",
    style: { clipPath: "polygon(0 3%,6% 0,40% 2%,70% 0,100% 2%,98% 98%,60% 100%,25% 97%,0 100%)" },
    reader: "bg-[#ece7dc] text-[#1a1a1a]",
    readerStyle: {},
  },
};

function Card({ p, i, onOpen }: { p: Post; i: number; onOpen: () => void }) {
  const paper = PAPER[p.paper] ?? PAPER.notebook;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      className={`relative mb-8 block w-full break-inside-avoid p-6 text-left shadow-[0_12px_26px_rgba(60,35,15,.22)] ${paper.card}`}
      style={{ ...paper.style, rotate: `${TILT[i % TILT.length]}deg` }}
      whileHover={{ rotate: 0, y: -6 }}
      aria-label={`Read “${p.title}”`}
    >
      {i % 2 === 0 && <Tape className="-top-3 right-8 rotate-6" />}
      <p className="t-mono text-[10px] opacity-60">
        {fmtDate(p.published_at ?? p.created_at)} {p.category && `· ${p.category}`}
        {!p.published && " · DRAFT"}
      </p>
      <h3 className={`mt-2 leading-tight ${p.paper === "clipping" ? "t-head text-[22px]" : "t-hand text-[calc(26px*var(--hand-scale))]"}`}>{p.title}</h3>
      {p.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.cover_url} alt="" className="mt-3 aspect-[16/9] w-full object-cover grayscale-[20%]" />
      )}
      <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed opacity-85">{p.excerpt || p.body.replace(/[#*_>`[\]()!-]/g, "").slice(0, 220)}</p>
      <p className="t-mono mt-4 text-[10px] opacity-60">{readingTime(p.body)} min read →</p>
    </motion.button>
  );
}

function Reader({ p, onBack }: { p: Post; onBack: () => void }) {
  const paper = PAPER[p.paper] ?? PAPER.notebook;
  const html = useMemo(() => renderMarkdown(p.body), [p.body]);
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}>
      <button type="button" onClick={onBack} className={btnPaper}>← all entries</button>
      <div className={`relative mt-8 px-6 py-10 shadow-[0_16px_36px_rgba(60,35,15,.25)] sm:px-16 ${paper.reader}`} style={paper.readerStyle}>
        <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
        <p className="t-mono text-[11px] opacity-60">
          {fmtDate(p.published_at ?? p.created_at)} {p.category && `· ${p.category}`} · {readingTime(p.body)} min read
        </p>
        <h2 className={`mt-3 leading-[1.05] ${p.paper === "clipping" ? "t-head text-[clamp(30px,5vw,48px)]" : "t-hand text-[calc(clamp(34px,6vw,52px)*var(--hand-scale)*.85)]"}`}>{p.title}</h2>
        {p.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.tags.map((t) => <li key={t} className="t-mono border border-current px-2 py-0.5 text-[10px] opacity-70">#{t}</li>)}
          </ul>
        )}
        {p.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover_url} alt="" className="mt-8 w-full object-cover" />
        )}
        <div className={`journal-prose mt-8 ${p.paper === "clipping" ? "sm:columns-2 sm:gap-10" : ""}`} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </motion.article>
  );
}

export function Journal() {
  const { posts, preview } = useSite();
  const [open, setOpen] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean))] as string[];
  const shown = cat ? posts.filter((p) => p.category === cat) : posts;
  const post = posts.find((p) => p.id === open) ?? null;

  if (posts.length === 0)
    return (
      <div className="relative bg-white p-7 shadow-[0_14px_30px_rgba(60,35,15,.25)]" style={{ backgroundImage: "linear-gradient(90deg, transparent 46px, #e7a59d 46px 47px, transparent 47px), repeating-linear-gradient(transparent 0 31px, #dfe6ee 31px 32px)" }}>
        <Tape className="-top-3 right-8 rotate-6" />
        <div className="pl-10">
          <Kicker>Page 1 · not written yet</Kicker>
          <p className="t-hand mt-4 text-[calc(24px*var(--hand-scale))] leading-[32px] text-[#1b2f6e] opacity-70">
            no entries yet. The first page is waiting.
          </p>
          <p className="t-mono mt-6 text-[10px] text-[#8a7a62]">Entries you publish from the admin dashboard appear here.</p>
        </div>
      </div>
    );

  return (
    <AnimatePresence mode="wait">
      {post ? (
        <Reader key={post.id} p={post} onBack={() => setOpen(null)} />
      ) : (
        <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {preview && <p className="t-mono mb-4 text-[10px] text-[var(--red)]">Preview: drafts are shown</p>}
          {cats.length > 1 && (
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {[null, ...cats].map((c) => (
                <button
                  key={c ?? "all"}
                  type="button"
                  aria-pressed={cat === c}
                  onClick={() => setCat(c)}
                  className={`t-mono px-3 py-1 text-[11px] ${cat === c ? "bg-[#231a12] text-[var(--cream)]" : "border border-[#231a12]"}`}
                >
                  {c ?? "All"}
                </button>
              ))}
            </div>
          )}
          <div className="columns-1 gap-8 md:columns-2">
            {shown.map((p, i) => <Card key={p.id} p={p} i={i} onOpen={() => setOpen(p.id)} />)}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
