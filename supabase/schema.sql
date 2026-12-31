-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.
-- Row level security is on with no policies, so only the server's secret key
-- can read or write these tables.

create table if not exists public.projects (
  id text primary key,
  position integer not null default 0,
  archived boolean not null default false,
  title text not null,
  category text not null default '',
  description text not null default '',
  tech_stack text[] not null default '{}',
  palette text[] not null default '{}',
  link text not null default '',
  images text[] not null default '{}',
  thumbnail text,
  thumbnail_dark text,
  updated_at timestamptz not null default now()
);

create table if not exists public.magazine_pages (
  id text primary key,
  position integer not null default 0,
  archived boolean not null default false,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

-- "site" holds the site's text; "theme" holds { "is_dark": true | false }.
create table if not exists public.site_settings (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- One row per day, plus "habits", "goals" and "wishlist".
create table if not exists public.life_entries (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.login_attempts (
  id bigint generated always as identity primary key,
  visitor text not null,
  created_at timestamptz not null default now()
);
create index if not exists login_attempts_visitor on public.login_attempts (visitor, created_at);

alter table public.projects enable row level security;
alter table public.magazine_pages enable row level security;
alter table public.site_settings enable row level security;
alter table public.life_entries enable row level security;
alter table public.login_attempts enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.projects, public.magazine_pages, public.site_settings,
  public.life_entries, public.login_attempts
to service_role;

-- Photos are public to view; uploading needs a link signed by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640,
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml'])
on conflict (id) do nothing;
