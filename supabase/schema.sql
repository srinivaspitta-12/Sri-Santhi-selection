-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null, name_te text default '',
  category text not null, sub text default '',
  price numeric not null default 0, mrp numeric default 0,
  sizes text[] default '{}', images text[] default '{}',
  description text default '', description_te text default '',
  offer_tag text default '', is_new boolean default false, in_stock boolean default true,
  created_at timestamptz default now()
);
create table if not exists settings ( key text primary key, value jsonb not null );

alter table products enable row level security;
alter table settings enable row level security;
-- Everyone can READ (the public website). Only a logged-in admin can WRITE.
create policy "public read products" on products for select using (true);
create policy "admin write products" on products for all to authenticated using (true) with check (true);
create policy "public read settings" on settings for select using (true);
create policy "admin write settings" on settings for all to authenticated using (true) with check (true);

-- Photo storage bucket (public read, admin upload)
insert into storage.buckets (id, name, public) values ('product-images','product-images', true) on conflict do nothing;
create policy "public read images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin upload images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
create policy "admin delete images" on storage.objects for delete to authenticated using (bucket_id = 'product-images');

-- Starting settings
insert into settings (key, value) values
 ('payment','{"enabled":false,"upi_id":"","payee_name":"Sri Santhi Selection"}'),
 ('banners','[{"title":"Comfort you can trust","title_te":"నమ్మకమైన సౌకర్యం","subtitle":"Nighties, night suits & innerwear – 20 years of trust in Rajahmundry","subtitle_te":"నైటీలు, నైట్ సూట్లు & ఇన్నర్‌వేర్ – రాజమహేంద్రవరంలో 20 ఏళ్ల నమ్మకం","image":"","link":"shop.html","active":true}]'),
 ('offers','[]'), ('testimonials','[]')
on conflict (key) do nothing;
-- IMPORTANT: In Authentication -> Providers -> Email, turn OFF "Allow new users to sign up".
-- Then create the owner's login manually under Authentication -> Users -> Add user.
