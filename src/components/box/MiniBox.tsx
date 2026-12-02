"use client";

import type { CSSProperties } from "react";
import { CardboardBox } from "./CardboardBox";
import type { Section, StickerColor } from "@/content/sections";

const STICKER: Record<StickerColor, CSSProperties> = {
  red: { background: "var(--red)", color: "var(--off)" },
  green: { background: "var(--green)", color: "var(--off)" },
  yellow: { background: "var(--yellow)", color: "var(--ink)" },
  cream: { background: "var(--cream)", color: "var(--ink)" },
};
const POS: Record<"tl" | "tr" | "br", CSSProperties> = {
  tl: { top: 9, left: 8, rotate: "-8deg" },
  tr: { top: 8, right: 8, rotate: "7deg" },
  br: { bottom: 9, right: 10, rotate: "-4deg" },
};

export function MiniBox({
  s,
  index,
  open,
  speed,
  onOpen,
}: {
  s: Section;
  index: number;
  open: boolean;
  speed: number;
  onOpen: (id: string, el: HTMLElement) => void;
}) {
  const sceneW = Math.round(0.87 * s.w + 0.5 * s.d + 44);
  const top = 0.5 * s.d + 0.32 * s.d + 10; // room for flaps that stand up when open
  const sceneH = Math.round(top + s.h + 0.3 * s.d + 22);
  const cyPx = top + s.h / 2;

  const style = {
    width: sceneW,
    height: sceneH,
    "--cy": `${cyPx}px`,
    "--gy": `${cyPx + s.h * 0.5 + s.d * 0.22}px`,
    "--gw": `${Math.round(0.9 * s.w + 0.5 * s.d)}px`,
    "--bob": `${5 + (index % 4) * 0.7}s`,
    "--bob-delay": `${-index * 0.83}s`,
    "--bob-y": "-8px",
    "--bob-r": index % 2 ? "0.8deg" : "-0.8deg",
  } as CSSProperties;

  return (
    // A div with button semantics: the 3D planes inside are block elements,
    // which aren't valid inside a real <button>.
    <div
      role="button"
      tabIndex={0}
      className="cb-scene mini-scene"
      style={style}
      data-open={open}
      aria-label={`Open the ${s.title} box`}
      aria-expanded={open}
      onClick={(e) => onOpen(s.id, e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(s.id, e.currentTarget);
        }
      }}
    >
      <div className="cb-ground" />
      <div className="cb-float">
        <div className="cb-body">
          <CardboardBox
            w={s.w}
            h={s.h}
            d={s.d}
            t={3}
            open={open}
            speed={speed * 0.8}
            openAngles={{ front: -42, back: -10, left: -98, right: -64 }}
            front={
              <div className="mini-front">
                <div className="mini-label">
                  <div className="n t-mono">
                    <span>Nº {s.n}</span>
                    <span>→</span>
                  </div>
                  <div className="ttl t-head">{s.title}</div>
                </div>
                {s.sticker && (
                  <span className="mini-sticker" style={{ ...STICKER[s.sticker.color], ...POS[s.sticker.pos] }}>
                    {s.sticker.text}
                  </span>
                )}
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
