"use client";

import { useEffect } from "react";

/** "Save as PDF" button; also opens the print dialog automatically for /resume?print=1. */
export function AutoPrint() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      const t = setTimeout(() => window.print(), 600);
      return () => clearTimeout(t);
    }
  }, []);
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="t-mono border-2 border-[#111] bg-white px-3 py-2 text-[11px] text-[#111] shadow-[3px_3px_0_#111]"
    >
      ⤓ Save as PDF
    </button>
  );
}
