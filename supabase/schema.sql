-- ============================================================================
-- Kandukuri Bhargavi — Personal Portfolio Website
-- Complete Supabase PostgreSQL Schema + Row Level Security (RLS) + Storage
-- ============================================================================
-- Run this entire script inside your Supabase SQL Editor once.
-- It creates all tables, triggers, Row Level Security policies, storage
-- buckets, and seeds ONLY verified academic information (zero fake projects,
-- zero fake skills, zero fake contact details, zero LinkedIn).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. admin_users (Authorized administrators only — NO public registration)
-- Created before helper functions that query it.
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default 'Kandukuri Bhargavi',
  password_hash text, -- Unused in Supabase Auth mode; used in local SQLite mode
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.admin_users enable row level security;

-- Helper function to check if the current authenticated user is an admin
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and is_active = true
  );
$$;

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
  on public.admin_users for select
  to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Admins can manage admin records" on public.admin_users;
create policy "Admins can manage admin records"
  on public.admin_users for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- ----------------------------------------------------------------------------
-- 2. profile (Single-row portfolio identity, About Me, and contact details)
-- Note: Intentionally NO LinkedIn column.
-- ----------------------------------------------------------------------------
create table if not exists public.profile (
  id integer primary key default 1 check (id = 1),
  full_name text not null default 'Kandukuri Bhargavi',
  headline text not null default 'Computer Science Student | Aspiring Software Developer',
  short_intro text not null default '',
  profile_photo_url text not null default '',
  about_who_i_am text not null default '',
  about_education_summary text not null default '',
  about_tech_interest text not null default '',
  about_career_goals text not null default '',
  about_passion text not null default '',
  about_strengths text[] not null default '{}',
  location text not null default 'Hyderabad, India',
  email text not null default '',
  github_url text not null default '',
  phone text not null default '',
  availability_label text not null default 'Open to Internships & Collaborations',
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profile enable row level security;

drop policy if exists "Public can read profile" on public.profile;
create policy "Public can read profile"
  on public.profile for select
  using (true);

drop policy if exists "Admins can update profile" on public.profile;
create policy "Admins can update profile"
  on public.profile for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_profile_updated_at on public.profile;
create trigger trg_profile_updated_at
  before update on public.profile
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. education (Academic timeline entries)
-- ----------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('school', 'intermediate', 'undergraduate', 'other')),
  qualification text not null,
  institution_name text not null,
  board_or_university text not null default '',
  branch_or_stream text not null default '',
  passing_year text not null default '',
  expected_graduation text not null default '',
  first_year_result text not null default '',
  second_year_result text not null default '',
  marks_obtained text not null default '',
  max_marks text not null default '',
  percentage text not null default '',
  cgpa text not null default '',
  backlogs text not null default '',
  grade_or_notes text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.education enable row level security;

drop policy if exists "Public can read published education" on public.education;
create policy "Public can read published education"
  on public.education for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admins can manage education" on public.education;
create policy "Admins can manage education"
  on public.education for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. skills (Categorized technical skills)
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (
    category in (
      'Programming Languages',
      'Frontend Development',
      'Backend Development',
      'Databases',
      'Developer Tools',
      'Other Technical Skills'
    )
  ),
  proficiency integer not null default 50 check (proficiency >= 0 and proficiency <= 100),
  proficiency_label text not null default 'Intermediate',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.skills enable row level security;

drop policy if exists "Public can read published skills" on public.skills;
create policy "Public can read published skills"
  on public.skills for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admins can manage skills" on public.skills;
create policy "Admins can manage skills"
  on public.skills for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. projects (Portfolio projects with thumbnail + multiple screenshots)
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  short_description text not null default '',
  description text not null,
  thumbnail_url text not null default '',
  screenshots text[] not null default '{}',
  technologies text[] not null default '{}',
  github_url text not null default '',
  live_demo_url text not null default '',
  status text not null default 'In Progress' check (
    status in ('Completed', 'In Progress', 'Planned')
  ),
  featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.projects enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admins can manage projects" on public.projects;
create policy "Admins can manage projects"
  on public.projects for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. achievements (Academic, Technical, Hackathons, Workshops, Awards, Participation)
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (
    category in (
      'Academic Achievement',
      'Technical Achievement',
      'Hackathon',
      'Workshop',
      'Award',
      'Participation Certificate'
    )
  ),
  issuer text not null default '',
  event_date text not null default '',
  description text not null default '',
  certificate_url text not null default '',
  certificate_file_type text not null default '' check (certificate_file_type in ('', 'image', 'pdf')),
  certificate_file_name text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.achievements enable row level security;

drop policy if exists "Public can read published achievements" on public.achievements;
create policy "Public can read published achievements"
  on public.achievements for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admins can manage achievements" on public.achievements;
create policy "Admins can manage achievements"
  on public.achievements for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_achievements_updated_at on public.achievements;
create trigger trg_achievements_updated_at
  before update on public.achievements
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. certifications (Dedicated Certifications table with image/PDF upload)
-- ----------------------------------------------------------------------------
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  issue_date text not null default '',
  credential_id text not null default '',
  credential_url text not null default '',
  description text not null default '',
  certificate_url text not null default '',
  certificate_file_type text not null default '' check (certificate_file_type in ('', 'image', 'pdf')),
  certificate_file_name text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.certifications enable row level security;

drop policy if exists "Public can read published certifications" on public.certifications;
create policy "Public can read published certifications"
  on public.certifications for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admins can manage certifications" on public.certifications;
create policy "Admins can manage certifications"
  on public.certifications for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_certifications_updated_at on public.certifications;
create trigger trg_certifications_updated_at
  before update on public.certifications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. resume (Active resume PDF metadata — single row id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.resume (
  id integer primary key default 1 check (id = 1),
  title text not null default 'Kandukuri Bhargavi — Resume',
  file_url text not null default '',
  file_name text not null default '',
  file_size_bytes bigint not null default 0,
  summary_note text not null default '',
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.resume enable row level security;

drop policy if exists "Public can read resume" on public.resume;
create policy "Public can read resume"
  on public.resume for select
  using (true);

drop policy if exists "Admins can manage resume" on public.resume;
create policy "Admins can manage resume"
  on public.resume for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop trigger if exists trg_resume_updated_at on public.resume;
create trigger trg_resume_updated_at
  before update on public.resume
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. contact_messages (Public insert; admin-only read/update/delete)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.contact_messages enable row level security;

drop policy if exists "Public can submit contact messages" on public.contact_messages;
create policy "Public can submit contact messages"
  on public.contact_messages for insert
  with check (
    char_length(sender_name) >= 2
    and char_length(sender_email) >= 5
    and char_length(message) >= 5
  );

drop policy if exists "Admins can view and manage contact messages" on public.contact_messages;
create policy "Admins can view and manage contact messages"
  on public.contact_messages for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- ----------------------------------------------------------------------------
-- Storage Buckets (portfolio-images & portfolio-documents)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('portfolio-documents', 'portfolio-documents', true)
on conflict (id) do nothing;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images"
  on storage.objects for select
  using (bucket_id = 'portfolio-images');

drop policy if exists "Admins can upload portfolio images" on storage.objects;
create policy "Admins can upload portfolio images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Admins can update portfolio images" on storage.objects;
create policy "Admins can update portfolio images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Admins can delete portfolio images" on storage.objects;
create policy "Admins can delete portfolio images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Public can view portfolio documents" on storage.objects;
create policy "Public can view portfolio documents"
  on storage.objects for select
  using (bucket_id = 'portfolio-documents');

drop policy if exists "Admins can upload portfolio documents" on storage.objects;
create policy "Admins can upload portfolio documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-documents' and public.is_portfolio_admin());

drop policy if exists "Admins can update portfolio documents" on storage.objects;
create policy "Admins can update portfolio documents"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-documents' and public.is_portfolio_admin());

drop policy if exists "Admins can delete portfolio documents" on storage.objects;
create policy "Admins can delete portfolio documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-documents' and public.is_portfolio_admin());

-- ----------------------------------------------------------------------------
-- Explicit SQL Grants (required on newer Supabase projects with sb_publishable keys)
-- RLS policies above still strictly enforce public read-only & admin-only writes.
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant execute on function public.is_portfolio_admin() to anon, authenticated;

grant select on table
  public.profile,
  public.education,
  public.skills,
  public.projects,
  public.achievements,
  public.certifications,
  public.resume
to anon, authenticated;

grant insert on table public.contact_messages to anon, authenticated;

grant select, insert, update, delete on table
  public.admin_users,
  public.profile,
  public.education,
  public.skills,
  public.projects,
  public.achievements,
  public.certifications,
  public.resume,
  public.contact_messages
to authenticated;

notify pgrst, 'reload schema';

-- ----------------------------------------------------------------------------
-- Seed Data: Verified Identity & Education ONLY (Idempotent)
-- ----------------------------------------------------------------------------
insert into public.profile (
  id,
  full_name,
  headline,
  short_intro,
  profile_photo_url,
  about_who_i_am,
  about_education_summary,
  about_tech_interest,
  about_career_goals,
  about_passion,
  about_strengths,
  location,
  email,
  github_url,
  phone,
  availability_label
) values (
  1,
  'Kandukuri Bhargavi',
  'Computer Science Student | Aspiring Software Developer',
  'Dedicated Computer Science undergraduate at Hyderabad Institute of Technology and Management, passionate about crafting thoughtful software, strengthening problem-solving foundations, and turning ideas into dependable digital experiences.',
  '/images/profile-placeholder.svg',
  'I am Kandukuri Bhargavi, an ambitious Computer Science student driven by curiosity, consistency, and a love for building clean, meaningful software.',
  'Currently pursuing my undergraduate degree in Computer Science at Hyderabad Institute of Technology and Management (Class of 2028) with a 6.99 CGPA and 0 backlogs. Previously completed Intermediate at Narayana Junior College (79.1%) and 10th Class at Netaji High School (94.17%).',
  'I enjoy exploring software engineering fundamentals, full-stack web development, structured problem solving, and intuitive user interface design.',
  'My goal is to grow into a versatile software developer who builds reliable, scalable, and user-centered applications while continuously sharpening my technical depth.',
  'I believe in steady, hands-on learning — reading, experimenting, building small solutions into polished projects, and learning something new every week.',
  array[
    'Consistent Learner',
    'Analytical Problem Solving',
    'Attention to Detail',
    'Team Collaboration',
    'Adaptability',
    'Professional Communication'
  ],
  'Hyderabad, India',
  '',
  '',
  '',
  'Open to Internships & Collaborations'
) on conflict (id) do nothing;

insert into public.resume (id, title, file_url, file_name, file_size_bytes, summary_note)
values (
  1,
  'Kandukuri Bhargavi — Resume',
  '',
  '',
  0,
  'Upload your latest PDF resume from the Admin Dashboard to enable instant preview and download.'
) on conflict (id) do nothing;

-- Seed the 3 verified education records only if table is empty
do $$
begin
  if not exists (select 1 from public.education) then
    insert into public.education (
      level, qualification, institution_name, board_or_university, branch_or_stream,
      passing_year, expected_graduation, first_year_result, second_year_result,
      marks_obtained, max_marks, percentage, cgpa, backlogs, grade_or_notes,
      sort_order, is_published
    ) values
    (
      'undergraduate',
      'Bachelor of Technology (Undergraduate)',
      'Hyderabad Institute of Technology and Management',
      '',
      'Computer Science',
      '',
      '2028',
      '',
      '',
      '',
      '',
      '',
      '6.99',
      '0',
      '',
      1,
      true
    ),
    (
      'intermediate',
      'Intermediate',
      'Narayana Junior College',
      '',
      '',
      '2024',
      '',
      '',
      '',
      '791',
      '1000',
      '79.1%',
      '',
      '',
      '',
      2,
      true
    ),
    (
      'school',
      '10th Class (SSC)',
      'Netaji High School',
      '',
      '',
      '2022',
      '',
      '',
      '',
      '565',
      '600',
      '94.17%',
      '',
      '',
      '',
      3,
      true
    );
  end if;
end $$;
