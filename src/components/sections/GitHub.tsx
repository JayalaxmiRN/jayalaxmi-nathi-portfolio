"use client";

import { useCallback, useEffect, useState } from "react";
import { useSite } from "@/lib/site-data";
import { ExtLink, Kicker, Tape, btnDark } from "../ui";

type Data = {
  fetchedAt: string;
  user: { login: string; name: string | null; avatar: string; url: string; bio: string | null; publicRepos: number; followers: number; following: number };
  repos: { name: string; url: string; description: string | null; language: string | null; stars: number; forks: number; fork: boolean; pushed: string; homepage: string | null }[];
  languages: [string, number][];
  pullRequests: { total: number; items: { title: string; url: string; repo: string; created: string; status: "merged" | "open" | "closed" }[] };
  events: { type: string; repo: string; created: string; action: string | null; commits: number | null }[];
};


const LANG_COLOR: Record<string, string> = {
  Python: "#3572A5", JavaScript: "#f1e05a", TypeScript: "#3178c6", Java: "#b07219", C: "#555555", HTML: "#e34c26", CSS: "#563d7c",
};
const STATUS: Record<string, string> = { merged: "bg-[#8957e5] text-white", open: "bg-[var(--green)] text-white", closed: "bg-white/15 text-white/70" };

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const eventLabel = (e: Data["events"][number]) =>
  ({
    PushEvent: `pushed ${e.commits ?? ""} commit${e.commits === 1 ? "" : "s"} to`,
    PullRequestEvent: `${e.action ?? "updated"} a pull request in`,
    CreateEvent: "created something in",
    ForkEvent: "forked",
    WatchEvent: "starred",
    IssuesEvent: `${e.action ?? "updated"} an issue in`,
    IssueCommentEvent: "commented in",
    PullRequestReviewEvent: "reviewed a pull request in",
  })[e.type] ?? `${e.type.replace("Event", "").toLowerCase()} in`;

export function GitHub() {
  const { profile: PROFILE } = useSite();
  /** Repos she features, chosen in the admin dashboard. */
  const FEATURED = PROFILE.featuredRepos.map((r) => r.toLowerCase());
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/github");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't reach GitHub");
      setData(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't reach GitHub");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching on mount
    load();
  }, [load]);

  if (error)
    return (
      <div className="space-y-4">
        <p className="text-white/70">GitHub didn&apos;t answer just now ({error}).</p>
        <div className="flex gap-3">
          <button type="button" className={btnDark} onClick={() => { setError(null); load(); }}>Try again</button>
          <ExtLink dark href={PROFILE.links.github}>Open my GitHub</ExtLink>
        </div>
      </div>
    );

  if (!data)
    return (
      <p className="t-hand animate-pulse text-[calc(22px*var(--hand-scale))] text-[var(--yellow)]" role="status">
        unpacking live data from GitHub…
      </p>
    );

  const featured = data.repos.filter((r) => FEATURED.includes(r.name.toLowerCase()));
  const own = data.repos.filter((r) => !r.fork && !FEATURED.includes(r.name.toLowerCase()));
  const forks = data.repos.filter((r) => r.fork);
  const merged = data.pullRequests.items.filter((p) => p.status === "merged").length;
  const byRepo = Object.entries(
    data.pullRequests.items.reduce<Record<string, Data["pullRequests"]["items"]>>((acc, p) => ((acc[p.repo] ??= []).push(p), acc), {}),
  );

  return (
    <div className="space-y-14">
      {/* profile */}
      <section className="flex flex-wrap items-center gap-6">
        <div className="relative rotate-[-3deg] bg-[var(--cream)] p-2 pb-7 shadow-[0_12px_30px_rgba(0,0,0,.5)]">
          <Tape className="-top-3 left-1/2 w-16 -translate-x-1/2" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={data.user.avatar} alt={`${data.user.login} on GitHub`} width={120} height={120} className="h-[120px] w-[120px] object-cover" />
          <span className="t-mono absolute bottom-1.5 left-0 right-0 text-center text-[10px] text-[#231a12]">@{data.user.login}</span>
        </div>
        <div className="min-w-[240px] flex-1">
          <h3 className="t-head text-[clamp(26px,5vw,40px)] leading-none">{data.user.name ?? data.user.login}</h3>
          {data.user.bio && <p className="mt-2 text-white/75">{data.user.bio}</p>}
          <dl className="t-mono mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-white/60">
            <div><dt className="inline">Public repos </dt><dd className="inline text-[var(--yellow)]">{data.user.publicRepos}</dd></div>
            <div><dt className="inline">Pull requests to other repos </dt><dd className="inline text-[var(--yellow)]">{data.pullRequests.total}</dd></div>
            <div><dt className="inline">Merged </dt><dd className="inline text-[var(--yellow)]">{merged}</dd></div>
            <div><dt className="inline">Followers </dt><dd className="inline text-[var(--yellow)]">{data.user.followers}</dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <ExtLink dark href={data.user.url}>GitHub profile</ExtLink>
            <ExtLink dark href={`${data.user.url}?tab=overview`}>Contribution graph</ExtLink>
          </div>
        </div>
      </section>

      {/* featured */}
      <section>
        <Kicker dark>Featured repositories</Kicker>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {featured.map((r, i) => (
            <a
              key={r.name}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block bg-[#c99a68] p-5 pt-8 text-[#231a12] shadow-[0_14px_30px_rgba(0,0,0,.5)] transition-transform hover:-translate-y-1"
              style={{ rotate: `${[-1.2, 0.8, -0.4][i % 3]}deg`, clipPath: "polygon(0 14px, 38% 14px, 44% 0, 100% 0, 100% 100%, 0 100%)" }}
            >
              <p className="t-head text-[18px] leading-tight">{r.name} <span aria-hidden className="opacity-50 group-hover:opacity-100">↗</span></p>
              <p className="mt-2 min-h-[3em] text-[14px] leading-snug">{r.description ?? "No description on GitHub yet."}</p>
              <p className="t-mono mt-4 flex items-center gap-3 text-[10px]">
                {r.language && (
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_COLOR[r.language] ?? "#999" }} /> {r.language}
                  </span>
                )}
                <span>★ {r.stars}</span>
                <span>updated {fmt(r.pushed)}</span>
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* languages */}
      {data.languages.length > 0 && (
        <section>
          <Kicker dark>Languages across my own repos</Kicker>
          <ul className="mt-4 flex flex-wrap gap-3">
            {data.languages.map(([l, n]) => (
              <li key={l} className="t-mono flex items-center gap-2 border border-white/20 px-3 py-1.5 text-[11px]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_COLOR[l] ?? "#999" }} /> {l} · {n} repo{n > 1 ? "s" : ""}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* open source */}
      <section>
        <Kicker dark>Open-source contributions · pull requests to other people&apos;s repos</Kicker>
        {byRepo.length === 0 ? (
          <p className="mt-3 text-white/60">None found yet.</p>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {byRepo.map(([repo, list]) => (
              <div key={repo} className="border border-white/15 bg-white/[.03] p-4">
                <a href={`https://github.com/${repo}`} target="_blank" rel="noopener noreferrer" className="t-head text-[16px] hover:text-[var(--yellow)]">
                  {repo} ↗
                </a>
                <ul className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-2">
                  {list.map((p) => (
                    <li key={p.url} className="flex items-start gap-3 text-[14px]">
                      <span className={`t-mono mt-0.5 shrink-0 px-1.5 py-0.5 text-[9px] ${STATUS[p.status]}`}>{p.status}</span>
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-white/85 hover:underline">{p.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* other repos */}
      <section className="grid gap-10 md:grid-cols-2">
        <div>
          <Kicker dark>Other repositories</Kicker>
          <ul className="mt-3 space-y-2">
            {own.length === 0 && <li className="text-white/55">All my own repos are featured above.</li>}
            {own.map((r) => (
              <li key={r.name}><a className="hover:text-[var(--yellow)]" href={r.url} target="_blank" rel="noopener noreferrer">{r.name} ↗</a></li>
            ))}
          </ul>
          <Kicker dark>
            <span className="mt-6 block">Forks (contributing upstream)</span>
          </Kicker>
          <ul className="mt-3 space-y-2">
            {forks.map((r) => (
              <li key={r.name}><a className="text-white/75 hover:text-[var(--yellow)]" href={r.url} target="_blank" rel="noopener noreferrer">{r.name} ↗</a></li>
            ))}
          </ul>
        </div>
        <div>
          <Kicker dark>Recent public activity</Kicker>
          <ul className="mt-3 space-y-2 text-[14px]">
            {data.events.map((e, i) => (
              <li key={i} className="text-white/75">
                <span className="t-mono mr-2 text-[10px] text-white/45">{fmt(e.created)}</span>
                {eventLabel(e)}{" "}
                <a className="text-white hover:underline" href={`https://github.com/${e.repo}`} target="_blank" rel="noopener noreferrer">{e.repo}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="t-mono text-[10px] text-white/35">Live from the GitHub API · refreshed hourly · last fetched {fmt(data.fetchedAt)}</p>
    </div>
  );
}
