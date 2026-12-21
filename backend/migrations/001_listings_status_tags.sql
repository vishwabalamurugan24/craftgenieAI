-- CraftGenie: add status + tags columns to the listings table.
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).

-- 1. Add the columns if they do not exist yet.
alter table public.listings
    add column if not exists status text not null default 'active';

alter table public.listings
    add column if not exists tags text[] not null default '{}';

-- 2. Backfill: any old row without a status becomes 'active'.
update public.listings
    set status = 'active'
    where status is null;

-- 3. Constrain status to the two values the app uses.
alter table public.listings
    drop constraint if exists listings_status_check;

alter table public.listings
    add constraint listings_status_check
    check (status in ('draft', 'active'));

-- 4. Index for the draft / published lookups.
create index if not exists idx_listings_status
    on public.listings (status);

-- 5. Storage bucket for listing photos (create once, idempotent).
insert into storage.buckets (id, name, public)
    values ('craft-media', 'craft-media', true)
    on conflict (id) do nothing;

-- 6. Allow public read of listing photos.
do $$
begin
    if not exists (
        select 1 from pg_policies
        where schemaname = 'storage' and tablename = 'objects'
          and policyname = 'craft-media public read'
    ) then
        create policy "craft-media public read"
            on storage.objects for select
            using (bucket_id = 'craft-media');
    end if;
end $$;
