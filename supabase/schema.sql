-- =====================================================================
-- Jayalaxmi Nathi portfolio: database, storage and security rules
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to re-run.
-- =====================================================================

-- Only this email can write anything. Everyone else can only read what is published.
create or replace function public.is_owner()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'jayalaxmireddyn@gmail.com'
$$;

-- ---------------------------------------------------------------------
-- Site content (About text, projects, skills, links, resume file…)
-- Every key has a 'draft' row (what you're editing) and a 'published' row
-- (what visitors see). Publishing copies draft → published.
-- ---------------------------------------------------------------------
create table if not exists public.site_content (
  key text not null,
  stage text not null check (stage in ('draft', 'published')),
  value jsonb,              -- null = cleared (e.g. resume removed)
  updated_at timestamptz not null default now(),
  primary key (key, stage)
);

-- ---------------------------------------------------------------------
-- Journal
-- ---------------------------------------------------------------------
create table if not exists public.journal_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  body text not null default '',            -- Markdown
  excerpt text,
  category text,
  tags text[] not null default '{}',
  cover_url text,
  paper text not null default 'notebook' check (paper in ('notebook', 'letter', 'clipping')),
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Achievements & certifications
-- ---------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'certification'
    check (kind in ('certification', 'hackathon', 'competition', 'award', 'academic', 'open-source', 'internship', 'milestone')),
  issuer text,
  date date,
  description text,
  link text,
  file_url text,
  file_type text,                            -- 'image' | 'pdf'
  published boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Updates & milestones
-- ---------------------------------------------------------------------
create table if not exists public.updates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  kind text not null default 'milestone'
    check (kind in ('project', 'skill', 'certification', 'internship', 'event', 'achievement', 'learning', 'milestone')),
  date date not null default current_date,
  link text,
  image_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------
alter table public.site_content enable row level security;
alter table public.journal_posts enable row level security;
alter table public.achievements enable row level security;
alter table public.updates enable row level security;

drop policy if exists "public reads published content" on public.site_content;
drop policy if exists "owner manages content" on public.site_content;
create policy "public reads published content" on public.site_content for select using (stage = 'published' or public.is_owner());
create policy "owner manages content" on public.site_content for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "public reads published posts" on public.journal_posts;
drop policy if exists "owner manages posts" on public.journal_posts;
create policy "public reads published posts" on public.journal_posts for select using (published or public.is_owner());
create policy "owner manages posts" on public.journal_posts for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "public reads published achievements" on public.achievements;
drop policy if exists "owner manages achievements" on public.achievements;
create policy "public reads published achievements" on public.achievements for select using (published or public.is_owner());
create policy "owner manages achievements" on public.achievements for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "public reads published updates" on public.updates;
drop policy if exists "owner manages updates" on public.updates;
create policy "public reads published updates" on public.updates for select using (published or public.is_owner());
create policy "owner manages updates" on public.updates for all using (public.is_owner()) with check (public.is_owner());

-- ---------------------------------------------------------------------
-- File storage: one public bucket for photos, screenshots, certificates, resume
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'application/pdf'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "owner uploads media" on storage.objects;
drop policy if exists "owner updates media" on storage.objects;
drop policy if exists "owner deletes media" on storage.objects;
create policy "owner uploads media" on storage.objects for insert with check (bucket_id = 'media' and public.is_owner());
create policy "owner updates media" on storage.objects for update using (bucket_id = 'media' and public.is_owner());
create policy "owner deletes media" on storage.objects for delete using (bucket_id = 'media' and public.is_owner());

-- ---------------------------------------------------------------------
-- Table access for the website's public key. Newer Supabase projects don't
-- grant this automatically. The row-level security policies above still
-- decide WHAT each role can see or change.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant execute on function public.is_owner() to anon, authenticated;
grant select on public.site_content, public.journal_posts, public.achievements, public.updates to anon, authenticated;
grant insert, update, delete on public.site_content, public.journal_posts, public.achievements, public.updates to authenticated;
