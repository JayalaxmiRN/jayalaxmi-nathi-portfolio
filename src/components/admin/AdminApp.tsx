"use client";

import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { OWNER_EMAIL, getSupabase, supabaseConfigured } from "@/lib/supabase";
import { Card, Field, Toast, btnGhost, btnPrimary, inputCls } from "./kit";
import { JournalAdmin } from "./JournalAdmin";
import { AchievementsAdmin, UpdatesAdmin } from "./RecordsAdmin";
import { ProfileAdmin, ProjectsAdmin, ResumeAdmin, SkillsAdmin } from "./ContentAdmin";

const TABS = [
  { id: "journal", label: "Journal", C: JournalAdmin },
  { id: "achievements", label: "Achievements", C: AchievementsAdmin },
  { id: "updates", label: "Updates", C: UpdatesAdmin },
  { id: "profile", label: "About & profile", C: ProfileAdmin },
  { id: "projects", label: "Projects", C: ProjectsAdmin },
  { id: "skills", label: "Skills", C: SkillsAdmin },
  { id: "resume", label: "Resume PDF", C: ResumeAdmin },
] as const;

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-svh px-4 py-8 text-[#231a12] sm:px-8">
      <div className="mx-auto max-w-[1100px]">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3 text-[var(--cream)]">
          <p className="t-mono flex items-center gap-2 text-[11px]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--red)]" /> Jayalaxmi Nathi · private dashboard
          </p>
          <Link href="/" className="t-mono text-[11px] underline underline-offset-4">← back to the site</Link>
        </header>
        {children}
      </div>
    </main>
  );
}

function NotConfigured() {
  return (
    <Shell>
      <Card>
        <h1 className="t-head text-[28px]">Connect Supabase to unlock the dashboard</h1>
        <p className="mt-3 max-w-[64ch] leading-relaxed">
          The dashboard is built but not connected to a database yet. Follow <b>ADMIN_SETUP.md</b> in the project folder:
          create a free Supabase project, run <code>supabase/schema.sql</code>, create your login, and put the two keys in <code>.env.local</code>.
          Then restart the dev server.
        </p>
      </Card>
    </Shell>
  );
}

function Login() {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const sb = getSupabase()!;
  return (
    <Shell>
      <Card className="mx-auto max-w-[440px]">
        <h1 className="t-head text-[28px]">Sign in</h1>
        <p className="t-hand mt-1 text-[calc(19px*var(--hand-scale))] text-[#1b2f6e]">only the owner of this box has the key.</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg(null);
            const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
            if (error) setMsg({ kind: "err", text: error.message });
            setBusy(false);
          }}
        >
          <Field label="Email"><input className={inputCls} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          <Field label="Password"><input className={inputCls} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className={btnPrimary} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
            <button
              type="button"
              className="t-mono text-[10px] underline"
              onClick={async () => {
                const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin` });
                setMsg(error ? { kind: "err", text: error.message } : { kind: "ok", text: "If that's your account, a reset link is on its way." });
              }}
            >
              forgot password?
            </button>
          </div>
        </form>
        <Toast msg={msg} />
      </Card>
    </Shell>
  );
}

function SetNewPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  return (
    <Shell>
      <Card className="mx-auto max-w-[440px]">
        <h1 className="t-head text-[24px]">Choose a new password</h1>
        <form
          className="mt-5 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const { error } = await getSupabase()!.auth.updateUser({ password: pw });
            if (error) setMsg({ kind: "err", text: error.message });
            else onDone();
          }}
        >
          <input className={inputCls} type="password" minLength={10} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
          <button type="submit" className={btnPrimary}>Save password</button>
        </form>
        <Toast msg={msg} />
      </Card>
    </Shell>
  );
}

export function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [recovery, setRecovery] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("journal");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabaseConfigured) return <NotConfigured />;
  if (session === undefined) return <Shell><p className="text-[var(--cream)]">Checking the lock…</p></Shell>;
  if (recovery && session) return <SetNewPassword onDone={() => setRecovery(false)} />;
  if (!session) return <Login />;

  const signOut = () => getSupabase()!.auth.signOut();

  if (session.user.email?.toLowerCase() !== OWNER_EMAIL)
    return (
      <Shell>
        <Card className="mx-auto max-w-[480px]">
          <h1 className="t-head text-[24px]">This account can&apos;t edit the site</h1>
          <p className="mt-2">Signed in as {session.user.email}.</p>
          <button type="button" className={`${btnGhost} mt-5`} onClick={signOut}>Sign out</button>
        </Card>
      </Shell>
    );

  const Active = TABS.find((t) => t.id === tab)!.C;
  return (
    <Shell>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <nav className="flex flex-1 flex-wrap gap-2" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
              className={`t-mono border-2 px-3 py-2 text-[11px] ${tab === t.id ? "border-[var(--cream)] bg-[var(--cream)] text-[#231a12]" : "border-white/25 text-[var(--cream)] hover:border-white/60"}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <a href="/?preview=1" target="_blank" rel="noopener" className="t-mono border-2 border-[var(--yellow)] px-3 py-2 text-[11px] text-[var(--yellow)]">Preview site with drafts ↗</a>
        <button type="button" onClick={signOut} className="t-mono px-3 py-2 text-[11px] text-white/60 underline">Sign out</button>
      </div>
      <Active />
    </Shell>
  );
}
