-- LinguaAI Navigator — PostgreSQL / Supabase schema
create extension if not exists "pgcrypto";

create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  language      text not null check (language in ('en','es','fr')),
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
  kind        text not null default 'chat' check (kind in ('search','chat')),
  user_query  text not null,
  ai_response text not null,
  item_ids    text[] not null default '{}',
  engine      text not null default 'local',
  created_at  timestamptz not null default now()
);

-- Row Level Security: catalog is public-read; writes only via service role.
alter table public.items    enable row level security;
alter table public.ai_chats enable row level security;
create policy "items are publicly readable" on public.items for select using (true);
