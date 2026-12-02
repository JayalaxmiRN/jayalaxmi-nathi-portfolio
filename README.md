# Jayalaxmi Nathi: a box containing everything that makes me, me

My personal portfolio: a 3D cardboard box that opens to reveal ten smaller boxes
(about, resume, projects, GitHub, skills, education, achievements, journal, updates, contact).

**Live:** https://jayalaxmi-nathi.vercel.app

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- CSS 3D transforms + Framer Motion for the boxes
- Supabase for the private admin dashboard (auth, database, file storage)
- GitHub REST API for the live GitHub box

## Run locally

```bash
npm install
cp .env.example .env.local   # then add your Supabase URL + publishable key
npm run dev
```

Open http://localhost:3000 (site) and http://localhost:3000/admin (dashboard).

## Content

- Seed content from my resume: `src/content/profile.ts`
- Database schema + security rules: `supabase/schema.sql`
- Dashboard setup: `ADMIN_SETUP.md`
