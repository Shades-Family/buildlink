create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  company text check (company is null or char_length(company) <= 150),
  email text not null check (char_length(email) <= 180),
  phone text check (phone is null or char_length(phone) <= 60),
  service text not null check (char_length(service) <= 100),
  details text not null check (char_length(details) between 1 and 3000),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
grant all on public.enquiries to service_role;