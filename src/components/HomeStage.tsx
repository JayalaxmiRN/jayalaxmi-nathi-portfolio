"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { MainBox } from "./box/MainBox";
import { MiniBox } from "./box/MiniBox";
import { SectionPanel } from "./SectionPanel";
import { SECTIONS } from "@/content/sections";
import { useSite } from "@/lib/site-data";

/**
 * Homepage choreography.
 * Open:  jolt → seam is cut → side tape peels → flaps swing open → glow → boxes rise out
 * Close: boxes sink back in → flaps fold in (short first, long over them) → tape reseals
 */
export function HomeStage() {
  const rm = useReducedMotion() ?? false;
  const { preview } = useSite();
  const k = rm ? 0.02 : 1; // time scale

  const [jolt, setJolt] = useState(false);
  const [cut, setCut] = useState(false);
  const [sealed, setSealed] = useState(true);
  const [flaps, setFlaps] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);

  const [openMini, setOpenMini] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const timers = useRef<number[]>([]);
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms * k));
  }, [k]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const openMain = () => {
    if (busy || flaps) return;
    setBusy(true);
    setJolt(true);
    later(340, () => {
      setJolt(false);
      setCut(true);
    });
    later(720, () => setSealed(false));
    later(860, () => setFlaps(true));
    later(1650, () => {
      setRevealed(true);
      setBusy(false);
    });
  };

  const closeMain = () => {
    if (busy || !flaps) return;
    setBusy(true);
    setActive(null);
    setOpenMini(null);
    setRevealed(false);
    later(900, () => setFlaps(false));
    later(2000, () => {
      setSealed(true);
      setCut(false);
    });
    later(2400, () => setBusy(false));
  };

  /* ---------- inner boxes ---------- */
  const openSection = (id: string, el: HTMLElement) => {
    if (openMini) return;
    returnFocus.current = el;
    setOpenMini(id);
    later(720, () => {
      setActive(id);
      window.history.pushState({ box: id }, "", `#${id}`);
    });
  };

  const finishClose = useCallback(() => {
    setActive(null);
    later(380, () => {
      setOpenMini(null);
      returnFocus.current?.focus({ preventScroll: true });
    });
  }, [later]);

  // Close button / Escape / backdrop: step back through history so the
  // browser Back button and our close button behave the same way.
  const closeSection = useCallback(() => {
    if (window.history.state?.box) window.history.back();
    else finishClose();
  }, [finishClose]);

  useEffect(() => {
    const onPop = () => {
      if (!window.history.state?.box) finishClose();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [finishClose]);

  const activeSection = SECTIONS.find((s) => s.id === active) ?? null;
  const closedIdle = !flaps && !busy;

  return (
    <MotionConfig reducedMotion="user">
      <main data-rm={rm} className="relative flex min-h-svh flex-col">
        {/* top bar */}
        <header className="flex items-center justify-between px-5 pt-5 sm:px-8">
          <span className="t-mono flex items-center gap-2 text-[11px] text-[var(--cream)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--yellow)]" /> Jayalaxmi Nathi
          </span>
          <span className="t-mono hidden text-[11px] text-white/45 sm:block">AI · software · creative projects</span>
        </header>

        <section
          className={`relative isolate z-0 flex flex-1 flex-col items-center px-4 transition-[padding] duration-700 ${
            revealed ? "justify-start pt-4" : "justify-center pb-10"
          }`}
        >
          {/* headline */}
          <div className="relative z-10 mb-1 text-center">
            <p className="t-mono text-[11px] text-white/45">Package Nº 001</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={revealed ? "open" : "closed"}
                className="t-hand mt-1 text-[calc(22px*var(--hand-scale))] leading-tight text-[var(--cream)]"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                {revealed ? "ten smaller boxes inside. open any of them." : "a box containing everything that makes me, me."}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* the big box */}
          <motion.div layout="position" className="main-wrap" data-small={revealed} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>
            <div
              className="cb-scene"
              style={{ "--cy": "62%", "--gy": "93%", "--gw": "72%", "--gh": "70px", "--bob": "6.5s" } as CSSProperties}
            >
              <div className="cb-ground" />
              <div className="cb-float">
                <div className={`cb-body ${jolt ? "is-jolting" : ""}`}>
                  <MainBox open={flaps} sealed={sealed} cut={cut} speed={k} />
                </div>
              </div>
            </div>
            <div className={`mb-bloom ${flaps ? "is-on" : ""}`} />
            <button
              type="button"
              className="main-hit"
              onClick={openMain}
              disabled={!closedIdle}
              aria-label="Open the box: Jayalaxmi Nathi's portfolio"
              aria-expanded={flaps}
            />

            {/* hand-drawn nudge */}
            <AnimatePresence>
              {closedIdle && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute left-[-2%] top-[18%] z-10 hidden -rotate-6 md:block"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.6 } }}
                  exit={{ opacity: 0 }}
                >
                  <span className="t-hand block text-[calc(22px*var(--hand-scale))] text-[var(--yellow)]">go on, open it</span>
                  <svg width="90" height="60" viewBox="0 0 90 60" className="ml-10" fill="none" stroke="var(--yellow)" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 6c20 4 44 14 60 38" />
                    <path d="M54 42l11 4 1-12" />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* mobile hint / close control */}
          <div className="relative z-10 -mt-2 flex h-12 items-center">
            <AnimatePresence mode="wait">
              {closedIdle && (
                <motion.p key="hint" className="t-mono text-[11px] text-white/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  tap the box to open
                </motion.p>
              )}
              {revealed && (
                <motion.button
                  key="close"
                  type="button"
                  onClick={closeMain}
                  className="tape-btn t-mono whitespace-nowrap px-5 py-2.5 text-[11px] text-[#2a190c] hover:brightness-110"
                  initial={{ opacity: 0, y: -8, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, rotate: -2 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  ↺ pack it back up
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* the ten boxes that came out */}
          <AnimatePresence>
            {revealed && (
              <motion.ul
                key="collection"
                className="mx-auto mt-2 flex max-w-[1180px] flex-wrap items-end justify-center gap-x-2 gap-y-6 pb-28 sm:gap-x-6"
                aria-label="Boxes inside"
              >
                {SECTIONS.map((s, i) => (
                  <motion.li
                    key={s.id}
                    className="flex flex-col items-center"
                    initial={{ opacity: 0, y: -170, scale: 0.3, rotate: 0 }}
                    animate={{
                      opacity: 1,
                      y: s.dy,
                      scale: 1,
                      rotate: s.tilt,
                      transition: { type: "spring", stiffness: 170, damping: 17, delay: i * 0.06 },
                    }}
                    exit={{
                      opacity: 0,
                      y: -190,
                      scale: 0.3,
                      transition: { duration: 0.4, ease: [0.5, 0, 0.75, 0], delay: (SECTIONS.length - i) * 0.035 },
                    }}
                  >
                    <MiniBox s={s} index={i} open={openMini === s.id} speed={k} onOpen={openSection} />
                    <span className="mini-caption t-hand">
                      {s.n} · {s.caption}
                    </span>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </section>

        {preview && (
          <p className="t-mono fixed bottom-4 right-4 z-[60] bg-[var(--yellow)] px-3 py-2 text-[11px] text-black shadow-lg" role="status">
            Preview · showing drafts only you can see
          </p>
        )}

        <AnimatePresence>
          {activeSection && <SectionPanel key={activeSection.id} section={activeSection} onClose={closeSection} />}
        </AnimatePresence>

      </main>
    </MotionConfig>
  );
}
