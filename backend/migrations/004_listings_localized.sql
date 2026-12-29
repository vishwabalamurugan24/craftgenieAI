-- CraftGenie: store the title and description in the artisan's language.
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- English stays in title / description_en for eSARAS.

alter table public.listings
    add column if not exists language text not null default 'en';

alter table public.listings
    add column if not exists title_local text;

alter table public.listings
    add column if not exists description_local text;
