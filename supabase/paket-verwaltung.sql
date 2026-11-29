-- ANAS CUTZ – Einstellungen, Stornierungsfrist, Stempelkarte, Galerie, Bewertungs-Anfrage
-- ===================== TEIL 1: Einstellungen + Stornierungsfrist =====================
alter table public.shop_settings add column if not exists cancel_hours int not null default 12 check (cancel_hours between 0 and 168);
alter table public.shop_settings add column if not exists stamps_needed int not null default 10 check (stamps_needed between 2 and 50);
alter table public.shop_settings add column if not exists stamp_reward text not null default '5 € Rabatt' check (char_length(stamp_reward) <= 60);
alter table public.shop_settings add column if not exists week_template jsonb;

create or replace function public.cancel_booking(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare b public.bookings; beginn timestamp; h int;
begin
  select * into b from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if b.user_id <> auth.uid() and not public.is_admin() then raise exception 'forbidden'; end if;
  if not public.is_admin() then
    select (s.day + s.time) into beginn from public.slots s where s.id = b.slot_id;
    select cancel_hours into h from public.shop_settings where id = 1;
    if beginn - make_interval(hours => coalesce(h, 0)) < (now() at time zone 'Europe/Berlin') then
      raise exception 'too_late';
    end if;
  end if;
  perform set_config('app.freed_user', b.user_id::text, true);
  delete from public.bookings where id = p_id;
  update public.slots set booked = false where id = b.slot_id;
end $$;

-- ===================== TEIL 2: Galerie =====================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
drop policy if exists "galerie lesen admin" on storage.objects;
drop policy if exists "galerie hochladen" on storage.objects;
drop policy if exists "galerie ändern" on storage.objects;
drop policy if exists "galerie löschen" on storage.objects;
create policy "galerie lesen admin" on storage.objects for select to authenticated using (bucket_id = 'gallery' and public.is_admin());
create policy "galerie hochladen" on storage.objects for insert to authenticated with check (bucket_id = 'gallery' and public.is_admin());
create policy "galerie ändern" on storage.objects for update to authenticated using (bucket_id = 'gallery' and public.is_admin()) with check (bucket_id = 'gallery' and public.is_admin());
create policy "galerie löschen" on storage.objects for delete to authenticated using (bucket_id = 'gallery' and public.is_admin());

create table if not exists public.gallery (
  id bigint generated always as identity primary key,
  path text not null unique check (char_length(path) <= 200),
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.gallery enable row level security;
drop policy if exists "galerie zeigen" on public.gallery;
drop policy if exists "galerie admin" on public.gallery;
create policy "galerie zeigen" on public.gallery for select using (true);
create policy "galerie admin" on public.gallery for all using (public.is_admin()) with check (public.is_admin());

-- ===================== TEIL 3: Bewertung automatisch anfragen =====================
alter table public.bookings add column if not exists review_asked_at timestamptz;

create or replace function public.send_review_requests() returns integer
language plpgsql security definer set search_path = public as $$
declare r record; jetzt timestamp := now() at time zone 'Europe/Berlin'; n integer := 0;
begin
  for r in
    select b.id, b.user_id from public.bookings b join public.slots s on s.id = b.slot_id
     where b.review_asked_at is null
       and (b.paid is null or b.paid > 0)
       and (s.day + s.time + make_interval(mins => b.minutes)) between jetzt - interval '24 hours' and jetzt - interval '2 hours'
       and not exists (select 1 from public.reviews v where v.user_id = b.user_id)
       and not exists (select 1 from public.bookings b2 where b2.user_id = b.user_id and b2.review_asked_at > now() - interval '30 days')
     for update of b skip locked
  loop
    update public.bookings set review_asked_at = now() where id = r.id;
    perform public.push_send_i18n(array[r.user_id],
      'Wie war dein Cut? ⭐', 'Ich freu mich über deine Bewertung – dauert nur 10 Sekunden.',
      'How was your cut? ⭐', 'I''d love your review – it only takes 10 seconds.',
      './#bew', 'review');
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.send_review_requests() from public, anon, authenticated;

select cron.unschedule('bewertung-anfragen') where exists (select 1 from cron.job where jobname = 'bewertung-anfragen');
select cron.schedule('bewertung-anfragen', '30 * * * *', 'select public.send_review_requests()');
