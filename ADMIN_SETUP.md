# Setting up your admin dashboard

About 10 minutes, once. After this you can update your journal, certificates,
updates, About text, projects, skills and resume from `/admin`, with no code.

## 1. Create a free Supabase project

1. Go to **supabase.com** → *Start your project* → sign in (GitHub sign-in is easiest).
2. **New project**. Name it `jayalaxmi-nathi-portfolio`, pick a strong database
   password (save it in your password manager) and a region near you (e.g. Mumbai).
3. Wait about a minute for it to finish setting up.

## 2. Create the tables and security rules

1. In your project: **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from this folder, copy *all* of it, paste, press **Run**.
3. You should see "Success. No rows returned."

This creates the journal, achievements, updates and content tables, plus a
`media` storage bucket for uploads. The rules mean **only
jayalaxmireddyn@gmail.com can write anything**. Visitors can only read what you've published.

## 3. Create your login (and lock the door)

1. **Authentication → Users → Add user → Create new user**.
   Email: `jayalaxmireddyn@gmail.com`, a password you choose, tick **Auto Confirm User**.
2. **Authentication → Sign In / Providers** (or *Settings*): turn **off** "Allow new users to sign up".
   (Even if someone did sign up, the security rules would still block them. This is a second lock.)
3. **Authentication → URL Configuration**: set *Site URL* to
   `http://localhost:3000` for now (change it to `https://jayalaxmi-nathi.vercel.app` after deploying),
   and add `http://localhost:3000/admin` and `https://jayalaxmi-nathi.vercel.app/admin` to *Redirect URLs*
   so "forgot password" works.

## 4. Connect the site

1. **Project Settings → API** (or **API Keys**). Copy the **Project URL** and the
   **anon / publishable** key. (Never use the `service_role` / secret key here.)
2. In this project folder, copy `.env.example` to a new file named `.env.local` and fill in:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   (or sb_publishable_...)
   ```

   `.env.local` is ignored by git, so it never gets pushed.
3. Restart the dev server, open **http://localhost:3000/admin** and sign in.

## 5. When you deploy to Vercel

Add the same two variables in **Vercel → Project → Settings → Environment Variables**,
then redeploy. That's it.

---

## Using it

| You want to… | Go to |
|---|---|
| Write a journal entry | **Journal → + New entry**. Pick a paper (notebook, letter, clipping), write in Markdown with the toolbar, **Preview**, then **Publish** (or **Save draft**). |
| Add a certificate | **Achievements → + Add**. Upload an image or PDF, set type, issuer and date, then **Publish**. Use ▲▼ to reorder. |
| Post an update | **Updates → + New update**. |
| Change your About text, photo, links, education, internships | **About & profile**, then **Save draft** / **Publish**. |
| Add or reorder projects, upload screenshots | **Projects** |
| Edit skills, "currently exploring" | **Skills** |
| Replace the downloadable resume | **Resume PDF** (use a copy without your phone number) |

**Drafts are private.** Nothing changes for visitors until you press Publish.
**Preview site with drafts** opens the site showing your unpublished changes (only while you're signed in).
