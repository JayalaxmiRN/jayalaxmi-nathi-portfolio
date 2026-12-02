"use client";

import { CardboardBox } from "./CardboardBox";

export const MAIN = { w: 400, h: 280, d: 280 };

const ink = { stroke: "#2a190c", strokeWidth: 1.6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function PrintedSymbols() {
  return (
    <div className="mb-symbols" aria-hidden>
      {/* this side up */}
      <svg viewBox="0 0 24 24"><path {...ink} d="M8 20V6M5 9l3-3 3 3M16 20V6M13 9l3-3 3 3" /></svg>
      {/* fragile glass */}
      <svg viewBox="0 0 24 24"><path {...ink} d="M7 3h10l-1 7a4 4 0 0 1-8 0L7 3ZM12 14v6M8 21h8" /></svg>
      {/* keep dry */}
      <svg viewBox="0 0 24 24"><path {...ink} d="M3 12a9 9 0 0 1 18 0H3ZM12 12v6a2 2 0 0 0 4 0M6 4l-1 2M18 4l1 2" /></svg>
    </div>
  );
}

function FrontArt() {
  return (
    <div className="mb-front">
      <div className="mb-scuff" style={{ left: "58%", top: "8%", width: 110, height: 34, background: "radial-gradient(ellipse, rgba(70,35,10,.16), transparent 70%)" }} />
      <div className="mb-scuff" style={{ left: "6%", top: "70%", width: 90, height: 8, rotate: "-8deg", background: "linear-gradient(90deg, transparent, rgba(255,230,190,.25), transparent)" }} />
      <div className="mb-print t-mono">PKG Nº 001 · Hyderabad → everywhere</div>
      <div className="mb-name t-head">
        Jayalaxmi
        <br />
        Nathi
      </div>
      <PrintedSymbols />
      <div className="ship-label">
        <div className="sl-head t-mono">
          <span>Priority parcel</span>
          <span>Nº 001</span>
        </div>
        <div className="sl-row">
          <em>TO</em>
          <span className="t-hand sl-to">you, the curious visitor</span>
        </div>
        <div className="sl-row">
          <em>DESTINATION</em>
          <b>THE DIGITAL WORLD</b>
        </div>
        <div className="sl-row">
          <em>CONTENTS</em>
          <b>IDEAS, PROJECTS, THOUGHTS &amp; POSSIBILITIES</b>
        </div>
        <div className="sl-barcode" />
        <div className="sl-foot t-mono">
          <span>Handle with curiosity</span>
          <span>→</span>
        </div>
      </div>
    </div>
  );
}

function RightArt() {
  return (
    <>
      <div className="sticker-fragile">
        <div className="big t-head">Fragile</div>
        <div className="small t-mono">creative mind inside</div>
      </div>
      <div className="side-note t-hand" style={{ left: 22, bottom: 22, fontSize: "calc(20px * var(--hand-scale))", rotate: "-5deg" }}>
        this side up ↑
      </div>
    </>
  );
}

function LeftArt() {
  return (
    <div className="side-note t-mono" style={{ left: 24, bottom: 24, fontSize: 11, border: "1.5px solid #2a190c", padding: "4px 6px", opacity: 0.7 }}>
      JN · 001
    </div>
  );
}

/** Top of the front flap: visible on the lid while closed. */
function FrontFlapArt() {
  return (
    <>
      <div className="side-note t-mono" style={{ left: 18, bottom: 16, fontSize: 9, letterSpacing: ".12em", border: "1.5px solid rgba(42,25,12,.75)", padding: "3px 6px" }}>
        ✂ open here
      </div>
      <div className="side-note t-hand" style={{ right: 26, bottom: 18, fontSize: "calc(24px * var(--hand-scale))", rotate: "-4deg", color: "#1b2f6e" }}>
        for you →
      </div>
    </>
  );
}

/** Top of the back flap: rotated so it reads the right way up from the front. */
function BackFlapArt() {
  return (
    <div className="sticky-note t-hand" style={{ left: 40, top: 46, width: 118, rotate: "184deg", fontSize: "calc(15px * var(--hand-scale))" }}>
      a box containing everything that makes me, me.
    </div>
  );
}

export function MainBox({ open, sealed, cut, speed }: { open: boolean; sealed: boolean; cut: boolean; speed: number }) {
  return (
    <CardboardBox
      {...MAIN}
      t={5}
      open={open}
      sealed={sealed}
      cut={cut}
      speed={speed}
      openAngles={{ front: -40, back: -12, left: -100, right: -62 }}
      front={<FrontArt />}
      right={<RightArt />}
      left={<LeftArt />}
      frontFlap={<FrontFlapArt />}
      backFlap={<BackFlapArt />}
    />
  );
}
