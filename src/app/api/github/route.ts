import { cacheLife } from "next/cache";
import { PROFILE } from "@/content/profile";

/**
 * Public GitHub data for the GitHub box, fetched server-side and cached for an hour
 * so visitors never hit GitHub's 60-requests-per-hour anonymous limit.
 * Optional: set GITHUB_TOKEN (server-only env var, read-only public scope) for a higher limit.
 */
const USER = PROFILE.githubUser;
const API = "https://api.github.com";

async function gh<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`${API}${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}

type RawRepo = {
  name: string; html_url: string; description: string | null; language: string | null;
  stargazers_count: number; forks_count: number; fork: boolean; pushed_at: string; homepage: string | null;
};
type RawPR = {
  title: string; html_url: string; state: "open" | "closed"; created_at: string;
  repository_url: string; pull_request?: { merged_at: string | null };
};
type RawEvent = { type: string; created_at: string; repo: { name: string }; payload: { action?: string; commits?: unknown[]; size?: number } };

/** Cached for an hour (Cache Components). Failures throw and are not cached. */
async function getGitHubData() {
  "use cache";
  cacheLife("hours");

    const [user, repos, prs, events] = await Promise.all([
      gh<{ login: string; name: string | null; avatar_url: string; html_url: string; bio: string | null; public_repos: number; followers: number; following: number }>(`/users/${USER}`),
      gh<RawRepo[]>(`/users/${USER}/repos?per_page=100&sort=pushed`),
      gh<{ total_count: number; items: RawPR[] }>(`/search/issues?q=${encodeURIComponent(`author:${USER} type:pr -user:${USER}`)}&per_page=100&sort=created`),
      gh<RawEvent[]>(`/users/${USER}/events/public?per_page=30`),
    ]);

    // language totals across her own (non-fork) repos
    const langs: Record<string, number> = {};
    for (const r of repos) if (!r.fork && r.language) langs[r.language] = (langs[r.language] ?? 0) + 1;

    const contributions = prs.items.map((p) => ({
      title: p.title,
      url: p.html_url,
      repo: p.repository_url.replace(`${API}/repos/`, ""),
      created: p.created_at,
      status: p.pull_request?.merged_at ? "merged" : p.state,
    }));

    return {
      fetchedAt: new Date().toISOString(),
      user: {
        login: user.login, name: user.name, avatar: user.avatar_url, url: user.html_url, bio: user.bio,
        publicRepos: user.public_repos, followers: user.followers, following: user.following,
      },
      repos: repos.map((r) => ({
        name: r.name, url: r.html_url, description: r.description, language: r.language,
        stars: r.stargazers_count, forks: r.forks_count, fork: r.fork, pushed: r.pushed_at, homepage: r.homepage,
      })),
      languages: Object.entries(langs).sort((a, b) => b[1] - a[1]),
      pullRequests: { total: prs.total_count, items: contributions },
      events: events.slice(0, 12).map((e) => ({ type: e.type, repo: e.repo.name, created: e.created_at, action: e.payload.action ?? null, commits: e.payload.size ?? e.payload.commits?.length ?? null })),
    };
}

export async function GET() {
  try {
    return Response.json(await getGitHubData());
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "GitHub request failed" }, { status: 502 });
  }
}
