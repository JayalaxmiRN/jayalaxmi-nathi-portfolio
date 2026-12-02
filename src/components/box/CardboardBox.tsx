"use client";

import type { CSSProperties, ReactNode } from "react";

/**
 * A real 3D cardboard shipping box built from CSS 3D planes.
 * Four walls (outside + inside), a floor, corrugated top rims and
 * four hinged top flaps that physically rotate open and closed.
 *
 * Coordinates: the cube is centred on (0,0,0). +Z faces the viewer,
 * +Y points down (CSS convention). Each flap is a zero-size hinge
 * element sitting on a wall's top edge; rotating it swings the flap.
 */

export type FlapAngles = { front: number; back: number; left: number; right: number };

/** 90° = folded flat over the opening. Negative = swung outward. */
const CLOSED: FlapAngles = { front: 90, back: 90, left: 90, right: 90 };
/** Uneven, like a real box that's just been opened (see reference photo). */
export const NATURAL_OPEN: FlapAngles = { front: -124, back: -14, left: -102, right: -60 };

type Props = {
  w: number;
  h: number;
  d: number;
  open: boolean;
  /** Side tape strips still stuck down. */
  sealed?: boolean;
  /** Seam has been sliced (cut line across the top tape). */
  cut?: boolean;
  openAngles?: FlapAngles;
  /** Board thickness in px. */
  t?: number;
  /** Animation duration multiplier (0.01 for reduced motion). */
  speed?: number;
  glow?: boolean;
  front?: ReactNode;
  right?: ReactNode;
  left?: ReactNode;
  back?: ReactNode;
  frontFlap?: ReactNode;
  backFlap?: ReactNode;
};

type Tinted = CSSProperties & { "--tint"?: string };

function Plane({
  w,
  h,
  transform,
  className,
  tint,
  children,
}: {
  w: number;
  h: number;
  transform: string;
  className: string;
  tint?: string;
  children?: ReactNode;
}) {
  const style: Tinted = { width: w, height: h, left: -w / 2, top: -h / 2, transform };
  if (tint) style["--tint"] = tint;
  return (
    <div className={`cb-face ${className}`} style={style}>
      {children}
    </div>
  );
}

const SHADE = {
  front: "transparent",
  right: "rgba(45,22,6,.17)",
  left: "rgba(45,22,6,.26)",
  back: "rgba(45,22,6,.12)",
  inner: "linear-gradient(180deg, rgba(40,20,5,.12), rgba(25,12,3,.55))",
  innerFar: "linear-gradient(180deg, rgba(40,20,5,.05), rgba(25,12,3,.45))",
  floor: "rgba(25,12,3,.5)",
  flapTop: "rgba(255,236,205,.07)",
  flapIn: "rgba(40,20,5,.1)",
};

export function CardboardBox({
  w,
  h,
  d,
  open,
  sealed = !open,
  cut = open,
  openAngles = NATURAL_OPEN,
  t = 4,
  speed = 1,
  glow = open,
  front,
  right,
  left,
  back,
  frontFlap,
  backFlap,
}: Props) {
  const A = open ? openAngles : CLOSED;
  const longH = d / 2; // long flaps meet in the middle
  const shortH = (d / 2) * 0.93; // short flaps leave a small gap, like a real RSC box
  const shortW = d - 2;
  const tapeW = Math.round(Math.min(w, d) * 0.24);
  const dur = Math.max(0.001, 0.85 * speed);
  // Opening: long (taped) flaps first, then the short ones underneath.
  // Closing: reverse — short flaps tuck in first, long flaps fold over them.
  const delay = (o: number, c: number) => `${(open ? o : c) * speed}s`;

  const flap = (
    key: string,
    hinge: string,
    angle: number,
    fw: number,
    fh: number,
    dl: string,
    tint: string,
    outer?: ReactNode,
    taped?: boolean,
  ) => (
    <div
      key={key}
      className="cb-flap"
      style={{
        transform: `${hinge} rotateX(${angle}deg)`,
        transitionDuration: `${dur}s`,
        transitionDelay: dl,
      }}
    >
      {/* outside of the flap (faces up when closed) */}
      <div
        className="cb-face cb-out cb-flapface"
        style={{ width: fw, height: fh, left: -fw / 2, top: -fh, transform: `translateZ(${t / 2}px)`, ["--tint" as string]: tint } as Tinted}
      >
        <div className="cb-crease" />
        {taped && (
          <>
            <div className="cb-tape cb-tape-top" style={{ height: tapeW / 2 }} />
            <div className="cb-cut" style={{ transform: `scaleX(${cut ? 1 : 0})` }} />
          </>
        )}
        {outer}
      </div>
      {/* inside of the flap */}
      <div
        className="cb-face cb-in"
        style={{ width: fw, height: fh, left: -fw / 2, top: -fh, transform: `rotateY(180deg) translateZ(${t / 2}px)`, ["--tint" as string]: SHADE.flapIn } as Tinted}
      >
        <div className="cb-crease" />
      </div>
      {/* corrugated cut edge at the free end */}
      <div className="cb-edge" style={{ width: fw, height: t, left: -fw / 2, top: -fh - t / 2, transform: "rotateX(90deg)" }} />
    </div>
  );

  const sideTape = (
    <div className={`cb-tape cb-tape-side ${sealed ? "" : "is-peeled"}`} style={{ width: tapeW, height: Math.round(h * 0.3) }} />
  );

  return (
    <div className="cb-cube">
      {/* ---------- walls: outside ---------- */}
      <Plane w={w} h={h} transform={`translateZ(${d / 2}px)`} className="cb-out" tint={SHADE.front}>
        {front}
      </Plane>
      <Plane w={w} h={h} transform={`rotateY(180deg) translateZ(${d / 2}px)`} className="cb-out" tint={SHADE.back}>
        {back}
      </Plane>
      <Plane w={d} h={h} transform={`rotateY(90deg) translateZ(${w / 2}px)`} className="cb-out" tint={SHADE.right}>
        {sideTape}
        {right}
      </Plane>
      <Plane w={d} h={h} transform={`rotateY(-90deg) translateZ(${w / 2}px)`} className="cb-out" tint={SHADE.left}>
        {sideTape}
        {left}
      </Plane>

      {/* ---------- walls: inside ---------- */}
      <Plane w={w} h={h} transform={`translateZ(${d / 2}px) rotateY(180deg)`} className="cb-in" tint={SHADE.inner} />
      <Plane w={w} h={h} transform={`translateZ(${-d / 2}px)`} className="cb-in" tint={SHADE.innerFar} />
      <Plane w={d} h={h} transform={`rotateY(-90deg) translateZ(${-w / 2}px)`} className="cb-in" tint={SHADE.inner} />
      <Plane w={d} h={h} transform={`rotateY(90deg) translateZ(${-w / 2}px)`} className="cb-in" tint={SHADE.inner} />
      <Plane w={w} h={d} transform={`translateY(${h / 2}px) rotateX(90deg)`} className="cb-in" tint={SHADE.floor}>
        <div className={`cb-floorglow ${glow ? "is-on" : ""}`} />
      </Plane>

      {/* ---------- corrugated rims along the top of each wall ---------- */}
      <div className="cb-edge" style={{ width: w, height: t, left: -w / 2, top: -t / 2, transform: `translate3d(0,${-h / 2}px,${d / 2 - t / 2}px) rotateX(90deg)` }} />
      <div className="cb-edge" style={{ width: w, height: t, left: -w / 2, top: -t / 2, transform: `translate3d(0,${-h / 2}px,${-d / 2 + t / 2}px) rotateX(90deg)` }} />
      <div className="cb-edge" style={{ width: d, height: t, left: -d / 2, top: -t / 2, transform: `translate3d(${w / 2 - t / 2}px,${-h / 2}px,0) rotateY(90deg) rotateX(90deg)` }} />
      <div className="cb-edge" style={{ width: d, height: t, left: -d / 2, top: -t / 2, transform: `translate3d(${-w / 2 + t / 2}px,${-h / 2}px,0) rotateY(90deg) rotateX(90deg)` }} />

      {/* ---------- light spilling from inside ---------- */}
      <div
        className={`cb-mouthglow ${glow ? "is-on" : ""}`}
        style={{ width: w - 2 * t, height: d - 2 * t, left: -(w - 2 * t) / 2, top: -(d - 2 * t) / 2, transform: `translateY(${-h / 2 + 3}px) rotateX(90deg)` }}
      />

      {/* ---------- flaps ---------- */}
      {flap("right", `translate3d(${w / 2}px,${-h / 2}px,0) rotateY(90deg)`, A.right, shortW, shortH, delay(0.22, 0), SHADE.flapTop)}
      {flap("left", `translate3d(${-w / 2}px,${-h / 2}px,0) rotateY(-90deg)`, A.left, shortW, shortH, delay(0.3, 0.07), SHADE.flapTop)}
      {flap("back", `translate3d(0,${-h / 2 - 1}px,${-d / 2}px) rotateY(180deg)`, A.back, w, longH, delay(0.08, 0.3), SHADE.flapTop, backFlap, true)}
      {flap("front", `translate3d(0,${-h / 2 - 1}px,${d / 2}px)`, A.front, w, longH, delay(0, 0.38), SHADE.flapTop, frontFlap, true)}
    </div>
  );
}
