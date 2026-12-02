"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PROFILE, PROJECTS, SKILL_GROUPS } from "@/content/profile";
import { getSupabase, loadContent, supabaseConfigured } from "./supabase";
import type { Achievement, Post, ProfileContent, Project, ResumeFile, SkillGroup, Update } from "./types";

export type SiteData = {
  profile: ProfileContent;
  projects: Project[];
  skills: SkillGroup[];
  resume: ResumeFile | null;
  posts: Post[];
  achievements: Achievement[];
  updates: Update[];
  status: "loading" | "ready" | "offline" | "error";
  /** True when the signed-in owner is previewing drafts (/?preview=1). */
  preview: boolean;
};

const SEED: SiteData = {
  profile: PROFILE,
  projects: PROJECTS,
  skills: SKILL_GROUPS,
  resume: null,
  posts: [],
  achievements: [],
  updates: [],
  status: supabaseConfigured ? "loading" : "offline",
  preview: false,
};

/** Saved profile on top of the resume seed, so new fields always have a value. */
function mergeProfile(saved?: Partial<ProfileContent>): ProfileContent {
  if (!saved) return PROFILE;
  return {
    ...PROFILE,
    ...saved,
    about: { ...PROFILE.about, ...saved.about },
    links: { ...PROFILE.links, ...saved.links },
  };
}

const Ctx = createContext<SiteData>(SEED);
export const useSite = () => useContext(Ctx);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(SEED);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    let cancelled = false;
    (async () => {
      try {
        const wantsPreview = new URLSearchParams(window.location.search).get("preview") === "1";
        const { data: auth } = await sb.auth.getSession();
        const preview = wantsPreview && Boolean(auth.session);

        const [content, posts, achievements, updates] = await Promise.all([
          loadContent(preview ? "draft" : "published"),
          sb.from("journal_posts").select("*").order("published_at", { ascending: false, nullsFirst: true }),
          sb.from("achievements").select("*").order("sort").order("date", { ascending: false }),
          sb.from("updates").select("*").order("date", { ascending: false }),
        ]);
        if (cancelled) return;
        // RLS already hides unpublished rows from visitors; when the owner is signed in
        // but NOT previewing, hide drafts here too so the public view stays accurate.
        const onlyPub = <T extends { published: boolean }>(rows: T[] | null) => (rows ?? []).filter((r) => preview || r.published);
        setData({
          profile: mergeProfile(content.profile),
          projects: content.projects ?? PROJECTS,
          skills: content.skills ?? SKILL_GROUPS,
          resume: content.resume ?? null,
          posts: onlyPub(posts.data as Post[] | null),
          achievements: onlyPub(achievements.data as Achievement[] | null),
          updates: onlyPub(updates.data as Update[] | null),
          status: "ready",
          preview,
        });
      } catch (e) {
        console.error("Couldn't load site data", e);
        if (!cancelled) setData((d) => ({ ...d, status: "error" }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}
