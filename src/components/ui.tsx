import type { ReactNode } from "react";

/** Labelled placeholder for anything Jayalaxmi hasn't supplied yet. */
export function Placeholder({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div
      className={`border-2 border-dashed px-3 py-2 ${
        dark ? "border-white/25 text-white/55" : "border-[#b9ab94] text-[#8a7a62]"
      }`}
    >
      <span className="t-mono mr-2 text-[10px]">Placeholder</span>
      <span className="t-hand text-[calc(17px*var(--hand-scale))] leading-tight">{children}</span>
    </div>
  );
}

export function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`cb-tape pointer-events-none absolute z-10 h-6 w-24 ${className}`} />;
}

export function Kicker({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <p className={`t-mono text-[11px] ${dark ? "text-white/45" : "text-[#7a6a55]"}`}>{children}</p>;
}

const base =
  "t-mono inline-flex items-center gap-2 border-2 px-3 py-2 text-[12px] transition-transform hover:-translate-y-0.5 active:translate-y-0.5";
export const btnPaper = `${base} border-[var(--ink)] bg-[var(--off)] text-[var(--ink)] shadow-[3px_3px_0_var(--ink)] active:shadow-[1px_1px_0_var(--ink)]`;
export const btnDark = `${base} border-[var(--cream)] bg-[#141414] text-[var(--cream)] shadow-[3px_3px_0_var(--cream)] active:shadow-[1px_1px_0_var(--cream)]`;

export function ExtLink({ href, children, dark = false }: { href: string; children: ReactNode; dark?: boolean }) {
  return (
    <a className={dark ? btnDark : btnPaper} href={href} target="_blank" rel="noopener noreferrer">
      {children} <span aria-hidden>↗</span>
    </a>
  );
}

/** Striped frame that stands in for a real screenshot until one is uploaded. */
export function ShotPlaceholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      className={`grid place-items-center text-center ${className}`}
      style={{ background: "repeating-linear-gradient(45deg,#cbbfa9 0 8px,#d8ccb6 8px 16px)" }}
    >
      <span className="t-mono px-3 text-[10px] leading-relaxed text-[#6c604c]">
        screenshot placeholder
        <br />
        {label}
      </span>
    </div>
  );
}
