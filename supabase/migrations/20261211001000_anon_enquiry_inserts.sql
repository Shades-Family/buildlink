grant insert on public.enquiries to anon;

drop policy if exists "Allow anonymous enquiry submissions" on public.enquiries;
create policy "Allow anonymous enquiry submissions"
  on public.enquiries
  for insert
  to anon
  with check (true);