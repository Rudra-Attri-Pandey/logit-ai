-- Review-only schema; apply through a tracked Supabase migration after approval.
-- Existing pilot data is intentionally NOT copied to the new account table.
begin;
create table public.logit_entries_accounts (
  owner_id uuid not null default auth.uid() references auth.users(id),
  id text primary key, date text not null, raw text not null, sleep_hours double precision, mood double precision, water_ml integer, workout jsonb, diet jsonb not null default '[]'::jsonb, tags jsonb not null default '[]'::jsonb, created_at timestamptz not null default now()
);
alter table public.logit_entries_accounts enable row level security;
revoke all on public.logit_entries_accounts from anon, authenticated;
grant select, insert, update, delete on public.logit_entries_accounts to authenticated;
create index logit_entries_accounts_owner_idx on public.logit_entries_accounts(owner_id);
create policy owner_select on public.logit_entries_accounts for select to authenticated using ((select auth.uid()) = owner_id);
create policy owner_insert on public.logit_entries_accounts for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy owner_update on public.logit_entries_accounts for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy owner_delete on public.logit_entries_accounts for delete to authenticated using ((select auth.uid()) = owner_id);
commit;
