"use client";

import { useSite } from "@/lib/site-data";
import { ResumeDoc } from "./ResumeDoc";
import { Placeholder, btnPaper } from "../ui";

export function Resume() {
  const { resume } = useSite();
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {resume && (
          <a className={btnPaper} href={resume.url} download={resume.name} target="_blank" rel="noopener noreferrer">
            ⤓ Download PDF
          </a>
        )}
        <a className={btnPaper} href={resume?.url ?? "/resume"} target="_blank" rel="noopener noreferrer">
          Open resume ↗
        </a>
        {!resume && (
          <a className={btnPaper} href="/resume?print=1" target="_blank" rel="noopener">
            ⤓ Save as PDF
          </a>
        )}
      </div>
      {resume ? (
        <p className="t-mono mt-3 text-[10px] text-[#7a6a55]">
          Updated {new Date(resume.uploadedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
        </p>
      ) : (
        <div className="mt-3 max-w-[560px]">
          <Placeholder>your own PDF appears here once you upload one (without your phone number) in the admin dashboard</Placeholder>
        </div>
      )}

      <div className="relative mt-8 rotate-[-0.4deg]">
        <ResumeDoc />
      </div>
    </div>
  );
}
