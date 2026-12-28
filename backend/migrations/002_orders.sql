-- CraftGenie: orders table for cross-device order history.
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).

create table if not exists public.orders (
    id text primary key,
    created_at timestamptz not null default now(),
    items jsonb not null default '[]'::jsonb,
    total numeric not null default 0,
    status text not null default 'Placed',
    address jsonb,
    payment text
);

create index if not exists idx_orders_created_at
    on public.orders (created_at desc);

-- Allow the service role (backend) full access. RLS stays off for backend-only access.
alter table public.orders disable row level security;
