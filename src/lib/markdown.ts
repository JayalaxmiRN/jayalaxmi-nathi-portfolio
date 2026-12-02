import DOMPurify from "dompurify";
import { marked } from "marked";

/** Markdown → safe HTML. Browser-only (DOMPurify needs a DOM). */
export function renderMarkdown(md: string): string {
  if (typeof window === "undefined") return "";
  const html = marked.parse(md, { async: false, gfm: true, breaks: true }) as string;
  return DOMPurify.sanitize(html, { ADD_ATTR: ["target", "rel"] });
}

export function readingTime(md: string) {
  const words = md.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export const fmtDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
