-- CraftGenie: sold crafts table for cross-device seller history.
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).

create table if not exists public.sold_crafts (
    id uuid primary key default gen_random_uuid(),
    listing_id text,
    title text not null,
    price numeric not null default 0,
    image_url text,
    quantity int not null default 1,
    sold_at timestamptz not null default now()
);

create index if not exists idx_sold_crafts_sold_at
    on public.sold_crafts (sold_at desc);

alter table public.sold_crafts disable row level security;
