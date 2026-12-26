# Kandukuri Bhargavi — Personal Portfolio & Admin Dashboard

A complete, production-ready full-stack personal portfolio website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**, featuring a private authenticated **Admin Dashboard** (`/admin`), real database integration, secure file uploads (images & PDFs), and seamless dual-mode storage (**Local SQLite** for instant local use and **Supabase PostgreSQL + Auth + Storage + RLS** for cloud deployment).

---

## Color Palette

| Role | Name | Hex |
| --- | --- | --- |
| Primary Background | Warm Ivory | `#FFFDF8` |
| Secondary Background | Soft Lavender | `#F1ECFF` |
| Accent | Blush Pink | `#F5DCE7` |
| Primary Text | Deep Plum | `#35243D` |
| Secondary Accent | Muted Purple | `#9A7BC1` |
| Buttons & Highlights | Elegant Purple | `#8061A8` |

---

## Key Features

### Public Portfolio (`/`)
- **Home / Hero**: Name (`Kandukuri Bhargavi`), headline, short introduction, editorial monogram portrait (replaceable via `/admin`), Download Resume, Explore My Projects, Contact Me, and verified academic quick stats (`2028` graduation, `6.99` CGPA, `0` backlogs).
- **About Me**: Editable cards for Who I Am, Educational Background, Interest in Technology, Career Goals, Passion for Learning & Building, and Core Strengths.
- **Education Timeline**: Pre-seeded with exact verified details — every field editable via `/admin`:
  - **10th Class (SSC)** — Netaji High School · `2022` · `565 / 600` · `94.17%`
  - **Intermediate** — Narayana Junior College · `2024` · `791 / 1000` · `79.1%`
  - **Undergraduate (Computer Science)** — Hyderabad Institute of Technology and Management · Expected `2028` · CGPA `6.99` · Backlogs `0`
- **Technical Skills**: Organized into 6 categories (Programming Languages, Frontend Development, Backend Development, Databases, Developer Tools, Other Technical Skills). Starts honestly empty with editable placeholders until you add real skills in `/admin`.
- **My Projects**: Filterable showcase with thumbnails, multi-screenshot carousel modal, tech tags, completion status, GitHub URL, and Live Demo URL. No fake projects or fake links.
- **Achievements & Certifications**: Filterable across Academic Achievements, Technical Achievements, Certifications, Hackathons, Workshops, Awards, and Participation Certificates, with image and PDF upload/preview/download.
- **Resume Section**: Inline **View Resume** PDF modal and **Download Resume** link, directly replaceable from `/admin`.
- **Contact Me**: Email, GitHub, Contact Number, Location (no LinkedIn anywhere), and a validated contact form that saves inquiries directly into the database.
- **Custom 404 Page**: Styled to match the brand palette (`src/app/not-found.tsx`).
- **SEO & Performance**: Dynamic Open Graph metadata, SVG favicon, `robots.ts` (disallows `/admin` indexing), `sitemap.ts`, lazy-loaded images, and responsive mobile-first layout.

### Private Admin Dashboard (`/admin`)
- Protected login page at `/admin/login` with **no public registration**.
- Overview KPIs: Total projects, achievements, certificates, skills, published content, unread messages, and resume status.
- Full CRUD modules for **Profile & Photo**, **About Me**, **Education & Results**, **Skills**, **Projects (thumbnail + multi-screenshot upload + publish toggle)**, **Achievements & Certifications (image/PDF uploads)**, **Resume (PDF upload/replace/delete)**, and **Contact Messages Inbox**.
- **Preview Website** button opens `/` in a new tab.
- Every admin mutation automatically revalidates `/` so changes appear live immediately.

---

## Quick Start (Local SQLite Mode — Zero Cloud Setup Required)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create your environment file:**
   Copy `.env.example` to `.env.local` (leave Supabase variables blank for local SQLite mode):
   ```bash
   cp .env.example .env.local
   ```
   Optional: add a strong `SESSION_SECRET` (32+ random characters). If left blank locally, one is auto-generated and saved in `data/.session_secret`.

3. **Create your secure admin account:**
   ```bash
   npm run admin:create
   ```
   Enter your email, name, and password (minimum 8 characters) when prompted. Passwords are hashed using Node's `crypto.scrypt` with random salts and stored in `data/portfolio.db`.

   *(Non-interactive alternative: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your shell before running `npm run admin:create`.)*

4. **Run the website:**
   ```bash
   npm run dev
   ```
   - Public Portfolio: `http://localhost:3000`
   - Admin Dashboard: `http://localhost:3000/admin`

5. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

> **Note on Node.js version:** Local SQLite mode uses Node's built-in `node:sqlite` (`DatabaseSync`), available on Node 22.5+ (verified on Node 26.5.0). For cloud hosting on Vercel or Netlify, switch to Supabase mode below.

---

## Production Cloud Setup (Supabase + Vercel)

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete step-by-step guide to configuring Supabase PostgreSQL, Row Level Security (RLS), Storage buckets, admin account creation, and Vercel deployment.

---

## Project Structure

```text
bhargavi-portfolio/
├── public/images/
│   └── profile-placeholder.svg      # Editorial monogram placeholder portrait
├── scripts/
│   └── create-admin.mjs             # CLI script to create local admin account
├── supabase/
│   └── schema.sql                   # Complete Postgres schema + RLS + Storage + seeds
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Public portfolio (SSR, force-dynamic)
│   │   ├── admin/
│   │   │   ├── login/page.tsx       # Protected admin login (no public signup)
│   │   │   └── page.tsx             # Server-guarded admin dashboard
│   │   ├── api/
│   │   │   ├── auth/                # login, logout, me
│   │   │   ├── portfolio/           # public read endpoint
│   │   │   ├── contact/             # public contact submission
│   │   │   ├── uploads/[folder]/[filename]/  # local file serving & downloads
│   │   │   └── admin/               # protected CRUD + upload endpoints
│   │   ├── icon.svg                 # Custom KB favicon
│   │   ├── not-found.tsx            # Custom 404 page
│   │   ├── robots.ts                # Disallows /admin crawling
│   │   └── sitemap.ts               # Public sitemap
│   ├── components/
│   │   ├── portfolio/               # Public UI sections
│   │   └── admin/                   # Admin dashboard tabs & uploader
│   ├── lib/
│   │   ├── auth/session.ts          # scrypt + HMAC cookie & Supabase Auth guard
│   │   ├── db/                      # Dual-mode adapter (Supabase / SQLite)
│   │   ├── storage/index.ts         # File upload/delete (Supabase Storage / disk)
│   │   ├── supabase/                # @supabase/ssr helpers
│   │   ├── constants.ts             # Verified academic seeds & categories
│   │   └── validation.ts            # Zod request validation schemas
│   └── types/portfolio.ts           # TypeScript domain types
└── DEPLOYMENT.md
```
