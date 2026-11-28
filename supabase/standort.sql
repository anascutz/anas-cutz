-- ANAS CUTZ – Standort des Ladens (Adresse + Hinweis), nur Anas darf ändern
create table if not exists public.shop_settings (
  id int primary key default 1 check (id = 1),
  address text not null default '' check (char_length(address) <= 200),
  note text not null default '' check (char_length(note) <= 200),
  updated_at timestamptz not null default now()
);
insert into public.shop_settings (id) values (1) on conflict do nothing;
alter table public.shop_settings enable row level security;
drop policy if exists "shop lesen" on public.shop_settings;
drop policy if exists "shop admin" on public.shop_settings;
create policy "shop lesen" on public.shop_settings for select using (true);
create policy "shop admin" on public.shop_settings for update using (public.is_admin()) with check (public.is_admin());
revoke insert, delete on public.shop_settings from anon, authenticated;
