# Deployment & Supabase Configuration Guide

This guide walks you through deploying **Kandukuri Bhargavi's Portfolio** to production with **Supabase** (PostgreSQL, Authentication, Storage, and Row Level Security) and **Vercel**.

---

## Step 1: Create a Supabase Project

1. Sign in to [https://supabase.com](https://supabase.com) and click **New Project**.
2. Choose a project name (e.g., `bhargavi-portfolio`), a strong database password, and the region closest to you (e.g., `South Asia (Mumbai)`).
3. Wait for the project to finish provisioning.

---

## Step 2: Run the Database Schema & RLS Policies

1. In your Supabase dashboard, open **SQL Editor** → **New query**.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and paste it into the editor.
3. Click **Run**.

This creates:
- All 9 tables: `admin_users`, `profile`, `education`, `skills`, `projects`, `achievements`, `certifications`, `resume`, `contact_messages`.
- Row Level Security (RLS) policies on every table so:
  - Public visitors can only `SELECT` published portfolio content.
  - Public visitors can `INSERT` into `contact_messages` (cannot read others' messages).
  - Only authenticated active rows in `admin_users` can create, edit, publish, upload, or delete data.
- Storage buckets `portfolio-images` and `portfolio-documents` with admin-only upload/delete policies and public read access.
- Verified profile identity and the 3 exact education records (Netaji High School, Narayana Junior College, Hyderabad Institute of Technology and Management). No fake projects, fake skills, or LinkedIn fields are seeded.

---

## Step 3: Create Your Admin Account (No Public Signup)

1. In Supabase, go to **Authentication → Providers → Email**:
   - Keep **Email** enabled.
   - Disable **Confirm email** only if you want immediate login (otherwise verify the email link first).
   - Optionally disable **Allow new users to sign up** under **Authentication → Settings** so nobody else can register.
2. Go to **Authentication → Users → Add user → Create new user**:
   - Enter your admin email and a strong password.
   - Check **Auto Confirm User**.
3. Open **SQL Editor** and authorize that exact email in `public.admin_users`:
   ```sql
   insert into public.admin_users (email, name, is_active)
   values ('your-admin-email@example.com', 'Kandukuri Bhargavi', true)
   on conflict (email) do update
   set name = excluded.name, is_active = true;
   ```

> **Security:** Never put your password or `SUPABASE_SERVICE_ROLE_KEY` in frontend code or commit `.env.local` to Git.

---

## Step 4: Configure Environment Variables

In Supabase, open **Project Settings → API** and copy:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

To test Supabase mode locally, update `.env.local`:
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Restart `npm run dev`. The app detects both Supabase variables and automatically switches from Local SQLite mode to **Supabase Cloud mode** — you'll see **"Supabase PostgreSQL"** inside `/admin` → Overview.

---

## Step 5: Deploy to Vercel

1. Push this project folder to a GitHub repository.
2. Go to [https://vercel.com](https://vercel.com) → **Add New → Project** and import your repository.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SITE_URL` = your live Vercel URL (e.g., `https://bhargavi-portfolio.vercel.app`)
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon public key
4. Click **Deploy**.
5. Once live, open `https://your-domain.vercel.app/admin`, sign in with your Supabase admin credentials, and start adding your profile photo, contact details, skills, projects, achievements, certifications, and PDF resume!

---

## Post-Deployment Checklist

- [ ] Public portfolio `/` loads cleanly on mobile, tablet, and desktop.
- [ ] All 3 verified education records appear accurately.
- [ ] Navigating to `/admin` while logged out redirects to `/admin/login`.
- [ ] Unauthenticated calls to `/api/admin/*` return HTTP `401`.
- [ ] Uploading a profile photo and replacing the PDF resume reflect immediately on `/`.
- [ ] Creating, publishing, unpublishing, and deleting a project update `/` live.
- [ ] Submitting the Contact Me form saves the inquiry to `/admin` → Contact Messages.
- [ ] Navigating to a nonexistent path renders the custom 404 page.
