import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ContentKey, ContentMap } from "./types";

/**
 * Public connection details. Both are designed to be shipped to every visitor's
 * browser: the publishable key only lets the site ASK the database, and the
 * row-level security rules in supabase/schema.sql decide the answer.
 * Never put the secret / service_role key here.
 * Env vars (e.g. set in Vercel) take priority, but only if they look valid,
 * so a half-saved variable can't break the site.
 */
const DEFAULT_URL = "https://ynwcyjkqobmsyhtyfhyh.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_OBA2P-JTmmwTMOu1uwwE5A_aGKNerjW";

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
const url = envUrl && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(envUrl) ? envUrl : DEFAULT_URL;
const key = envKey && /^(sb_publishable_|eyJ)/.test(envKey) ? envKey : DEFAULT_PUBLISHABLE_KEY;

/** True whenever a database is configured; without one the site runs on the resume seed content. */
export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  client ??= createClient(url!, key!, { auth: { persistSession: true, storageKey: "jn-admin-session" } });
  return client;
}

export const OWNER_EMAIL = "jayalaxmireddyn@gmail.com";

/* ---------------- content helpers ---------------- */

export async function loadContent(stage: "draft" | "published") {
  const sb = getSupabase();
  if (!sb) return {} as Partial<ContentMap>;
  const { data, error } = await sb.from("site_content").select("key, stage, value");
  if (error) throw error;
  const out: Partial<Record<ContentKey, unknown>> = {};
  // published first, then draft overrides it when asked for drafts
  for (const want of stage === "draft" ? ["published", "draft"] : ["published"])
    for (const row of data ?? []) if (row.stage === want) out[row.key as ContentKey] = row.value;
  return out as Partial<ContentMap>;
}

export async function saveContent<K extends ContentKey>(k: K, value: ContentMap[K], publish: boolean) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase isn't connected yet");
  const rows = [{ key: k, stage: "draft", value, updated_at: new Date().toISOString() }];
  if (publish) rows.push({ key: k, stage: "published", value, updated_at: new Date().toISOString() });
  const { error } = await sb.from("site_content").upsert(rows);
  if (error) throw error;
}

/* ---------------- uploads ---------------- */

export async function uploadFile(folder: string, file: File) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase isn't connected yet");
  if (file.size > 15 * 1024 * 1024) throw new Error("File is larger than 15 MB");
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
  const path = `${folder}/${Date.now()}-${safe}`;
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/* ---------------- validation ---------------- */

export function isValidUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:";
  } catch {
    return false;
  }
}

export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "entry";
}
