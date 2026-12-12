alter table public.enquiries
  add column if not exists status text not null default 'new'
    check (status in ('new', 'in_progress', 'closed'));

alter table public.enquiries
  add column if not exists admin_notes text not null default '';

grant select, update, delete on public.enquiries to authenticated;

drop policy if exists "Administrators can view enquiries" on public.enquiries;
create policy "Administrators can view enquiries"
  on public.enquiries for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators can update enquiries" on public.enquiries;
create policy "Administrators can update enquiries"
  on public.enquiries for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators can delete enquiries" on public.enquiries;
create policy "Administrators can delete enquiries"
  on public.enquiries for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.site_content (
  id text primary key default 'main' check (id = 'main'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_content (id) values ('main') on conflict (id) do nothing;

alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;

drop policy if exists "Anyone can read site content" on public.site_content;
create policy "Anyone can read site content"
  on public.site_content for select to anon, authenticated
  using (true);

drop policy if exists "Administrators can update site content" on public.site_content;
create policy "Administrators can update site content"
  on public.site_content for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');