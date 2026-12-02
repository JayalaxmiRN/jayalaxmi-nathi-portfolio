import type { Metadata } from "next";
import Link from "next/link";
import { ResumeDoc } from "@/components/sections/ResumeDoc";
import { AutoPrint } from "./AutoPrint";

export const metadata: Metadata = {
  title: "Resume | Jayalaxmi Nathi",
  description: "Resume of Jayalaxmi Nathi: AI applications, LLM pipelines and full-stack web systems.",
};

export default function ResumePage() {
  return (
    <main className="min-h-svh bg-[#e9e4da] px-4 py-10 print:bg-white print:p-0">
      <div className="mx-auto mb-6 flex max-w-[860px] items-center justify-between print:hidden">
        <Link href="/" className="t-mono text-[11px] text-[#5a4c3b] underline-offset-4 hover:underline">
          ← back to the box
        </Link>
        <AutoPrint />
      </div>
      <div className="mx-auto max-w-[860px] print:max-w-none">
        <ResumeDoc />
      </div>
    </main>
  );
}
