-- LinguaAI Navigator — PostgreSQL / Supabase schema
-- gen_random_uuid() is built into PostgreSQL 13+, no extension needed.

create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title         text not null,
  language      text not null check (language ~ '^[a-z]{2}$'), -- ISO 639-1, list lives in lib/languages.ts
  category      text not null check (category in ('tutor','school','club','exam_prep')),
  level         text not null check (level in ('A1-A2','B1-B2','C1-C2','All')),
  goals         text[] not null default '{}',
  price         integer not null check (price >= 0),
  price_unit    text not null default 'lesson' check (price_unit in ('lesson','month','course')),
  description   text not null default '',
  ai_summary    jsonb not null default '{"pros":"","cons":""}',
  tags          text[] not null default '{}',
  rating        numeric(2,1) not null default 0 check (rating between 0 and 5),
  reviews_count integer not null default 0,
  link          text not null default '',
  created_at    timestamptz not null default now()
);

create index if not exists items_lang_cat_idx on public.items (language, category);
create index if not exists items_level_idx    on public.items (level);
create index if not exists items_price_idx    on public.items (price);
create index if not exists items_goals_gin    on public.items using gin (goals);
create index if not exists items_fts_idx      on public.items
  using gin (to_tsvector('simple', title || ' ' || description));

create table if not exists public.ai_chats (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null default 'chat' check (kind in ('search','chat','support','agent')),
  user_query  text not null,
  ai_response text not null,
  item_ids    text[] not null default '{}',
  engine      text not null default 'local',
  created_at  timestamptz not null default now()
);

create table if not exists public.leads (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null default 'enroll' check (kind in ('enroll','support','partner')),
  item_id        uuid references public.items(id) on delete set null,
  item_title     text not null,
  name           text not null,
  contact        text not null,
  preferred_time text not null default '',
  message        text not null default '',
  status         text not null default 'new' check (status in ('new','contacted','enrolled','rejected')),
  created_at     timestamptz not null default now()
);
create index if not exists leads_status_idx on public.leads (status, created_at desc);
-- upgrading an existing database:
alter table public.leads add column if not exists kind text not null default 'enroll';

-- Row Level Security: catalog is public-read; everything else only via the server's service-role key.
alter table public.items    enable row level security;
alter table public.ai_chats enable row level security;
alter table public.leads    enable row level security; -- no public policy: only the server (service role) reads leads
drop policy if exists "items are publicly readable" on public.items;
create policy "items are publicly readable" on public.items for select using (true);
