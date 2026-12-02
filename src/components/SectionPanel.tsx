"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, type ComponentType } from "react";
import type { Section } from "@/content/sections";
import { About } from "./sections/About";
import { Resume } from "./sections/Resume";
import { Projects } from "./sections/Projects";
import { GitHub } from "./sections/GitHub";
import { Skills } from "./sections/Skills";
import { Education } from "./sections/Education";
import { Achievements, Connect, Updates } from "./sections/Collected";
import { Journal } from "./sections/Journal";

/** What's inside each box, and what it's printed on. */
const CONTENTS: Record<string, { C: ComponentType; dark?: boolean; width: number }> = {
  about: { C: About, width: 980 },
  resume: { C: Resume, width: 900 },
  projects: { C: Projects, dark: true, width: 1160 },
  github: { C: GitHub, dark: true, width: 1100 },
  skills: { C: Skills, dark: true, width: 1100 },
  education: { C: Education, width: 900 },
  achievements: { C: Achievements, width: 940 },
  journal: { C: Journal, width: 940 },
  updates: { C: Updates, width: 780 },
  connect: { C: Connect, width: 720 },
};

export function SectionPanel({ section, onClose }: { section: Section; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { C, dark = false, width } = CONTENTS[section.id];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const sheet = dark
    ? {
        className: "bg-[#121212] text-[var(--off)] border border-white/10",
        style: {
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        },
      }
    : {
        className: "bg-[var(--off)] text-[#231a12]",
        style: { backgroundImage: "radial-gradient(ellipse at 20% 0%, rgba(213,180,140,.18), transparent 60%)" },
      };

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/65 px-3 py-10 backdrop-blur-[2px] sm:px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25, delay: 0.05 } }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        onClick={(e) => e.stopPropagation()}
        className={`relative mx-auto px-5 pb-12 pt-7 shadow-[0_30px_80px_rgba(0,0,0,.6)] sm:px-10 ${sheet.className}`}
        style={{ ...sheet.style, maxWidth: width }}
        initial={{ y: 160, scale: 0.55, rotate: -2, opacity: 0 }}
        animate={{ y: 0, scale: 1, rotate: 0, opacity: 1, transition: { type: "spring", stiffness: 200, damping: 24 } }}
        exit={{ y: 180, scale: 0.5, rotate: 2, opacity: 0, transition: { duration: 0.3, ease: [0.5, 0, 0.75, 0] } }}
      >
        <span aria-hidden className="cb-tape absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 -rotate-2" />

        <div className={`t-mono sticky top-0 z-20 -mx-5 flex items-center justify-between px-5 py-2 text-[11px] sm:-mx-10 sm:px-10 ${dark ? "bg-[#121212]/90 text-white/50" : "bg-[var(--off)]/90 text-[#7a6a55]"}`}>
          <span>Box Nº {section.n}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className={`t-mono border-b-2 border-current pb-0.5 text-[11px] ${dark ? "text-[var(--cream)]" : "text-[#231a12]"} hover:text-[var(--red)]`}
          >
            Close box ✕
          </button>
        </div>

        <h2 id="panel-title" className="t-head mb-8 mt-3 text-[clamp(30px,6vw,52px)] leading-none">
          {section.title}
        </h2>

        <C />
      </motion.div>
    </motion.div>
  );
}
