-- =====================================================================
--  ANAS CUTZ – Datenbank einrichten
--  In Supabase: SQL Editor -> "New query" -> alles einfügen -> "Run"
--  Nur EINMAL ausführen.
-- =====================================================================

-- ---------- Tabellen ----------
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null check (char_length(name) between 2 and 60),
  phone      text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  email      text not null,
  created_at timestamptz not null default now()
);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.services (
  id      text primary key,
  name    text not null,
  price   int  not null check (price >= 0),
  minutes int  not null check (minutes > 0),
  sort    int  not null default 0
);

create table public.slots (
  id     bigint generated always as identity primary key,
  day    date not null,
  time   time not null,
  booked boolean not null default false,
  unique (day, time)
);

create table public.bookings (
  id         bigint generated always as identity primary key,
  slot_id    bigint not null unique references public.slots(id) on delete cascade,
  user_id    uuid   not null references public.profiles(id) on delete cascade,
  service    text   not null,
  price      int    not null,
  minutes    int    not null,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id         bigint generated always as identity primary key,
  user_id    uuid not null unique references public.profiles(id) on delete cascade,
  name       text not null default '',
  stars      int  not null check (stars between 1 and 5),
  text       text not null default '' check (char_length(text) <= 300),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Deine Services (Preise kannst du später im Table Editor ändern) ----------
insert into public.services (id, name, price, minutes, sort) values
  ('cut',       'Anas Special Cut', 27, 40, 1),
  ('mod',       'Anas ModCut ✂️',   30, 30, 2),
  ('cutbeard',  'Haircut + Bart',   40, 60, 3),
  ('cutdesign', 'Haircut + Design', 32, 60, 4);

-- ---------- Hilfsfunktionen ----------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Legt beim Registrieren automatisch das Profil an (Name, Telefon, E-Mail)
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, phone, email)
  values (new.id,
          trim(new.raw_user_meta_data->>'name'),
          new.raw_user_meta_data->>'phone',
          new.email);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Name bei Bewertungen automatisch aus dem Profil übernehmen
create function public.review_fill() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id  := auth.uid();
  new.approved := false;
  -- Nur wer schon einen Termin hatte, der vorbei ist, darf bewerten
  if not exists (
    select 1 from public.bookings b join public.slots s on s.id = b.slot_id
     where b.user_id = auth.uid()
       and (s.day + s.time + make_interval(mins => b.minutes)) <= (now() at time zone 'Europe/Berlin')
  ) then
    raise exception 'no_past_booking';
  end if;
  select name into new.name from public.profiles where id = auth.uid();
  return new;
end $$;

create trigger review_fill before insert on public.reviews
  for each row execute function public.review_fill();

-- Termin buchen (prüft: angemeldet, Slot frei, nicht vorbei, max. 2 offene Termine)
create function public.book_slot(p_slot bigint, p_service text) returns bigint
language plpgsql security definer set search_path = public as $$
declare s public.services; sl public.slots; bid bigint; open_count int;
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  select * into s from public.services where id = p_service;
  if not found then raise exception 'bad_service'; end if;
  select * into sl from public.slots where id = p_slot for update;
  if not found then raise exception 'no_slot'; end if;
  if sl.booked then raise exception 'slot_taken'; end if;
  if (sl.day + sl.time) < (now() at time zone 'Europe/Berlin') then raise exception 'slot_past'; end if;
  select count(*) into open_count from public.bookings b join public.slots x on x.id = b.slot_id
   where b.user_id = auth.uid() and (x.day + x.time) >= (now() at time zone 'Europe/Berlin');
  if open_count >= 2 then raise exception 'too_many'; end if;
  update public.slots set booked = true where id = p_slot;
  insert into public.bookings (slot_id, user_id, service, price, minutes)
  values (p_slot, auth.uid(), s.name, s.price, s.minutes) returning id into bid;
  return bid;
end $$;

-- Termin stornieren (eigener Termin, oder Admin)
create function public.cancel_booking(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if b.user_id <> auth.uid() and not public.is_admin() then raise exception 'forbidden'; end if;
  delete from public.bookings where id = p_id;
  update public.slots set booked = false where id = b.slot_id;
end $$;

-- Eigenes Konto komplett löschen (DSGVO)
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  update public.slots set booked = false
   where id in (select slot_id from public.bookings where user_id = auth.uid());
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.book_slot(bigint, text)  from public, anon;
revoke execute on function public.cancel_booking(bigint)    from public, anon;
revoke execute on function public.delete_my_account()       from public, anon;
grant  execute on function public.book_slot(bigint, text)  to authenticated;
grant  execute on function public.cancel_booking(bigint)    to authenticated;
grant  execute on function public.delete_my_account()       to authenticated;

-- ---------- Zugriffsregeln (Row Level Security) ----------
alter table public.profiles enable row level security;
alter table public.admins   enable row level security;
alter table public.services enable row level security;
alter table public.slots    enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews  enable row level security;

-- Profile: jeder sieht nur sich selbst, du (Admin) siehst alle
create policy "profil lesen"   on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profil ändern"  on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "admin sich selbst" on public.admins for select using (user_id = auth.uid());

-- Services & Slots: alle dürfen lesen, nur du darfst ändern
create policy "services lesen" on public.services for select using (true);
create policy "services admin" on public.services for all using (public.is_admin()) with check (public.is_admin());
create policy "slots lesen"    on public.slots    for select using (true);
create policy "slots admin"    on public.slots    for all using (public.is_admin()) with check (public.is_admin());

-- Buchungen: Kunde sieht eigene, du siehst alle (Buchen/Stornieren nur über die Funktionen oben)
create policy "buchung lesen"  on public.bookings for select using (user_id = auth.uid() or public.is_admin());

-- Bewertungen: freigeschaltete sieht jeder; eigene sieht man selbst; du siehst & verwaltest alle
create policy "bewertung lesen"     on public.reviews for select using (approved or user_id = auth.uid() or public.is_admin());
create policy "bewertung schreiben" on public.reviews for insert to authenticated with check (true);
create policy "bewertung löschen"   on public.reviews for delete using (user_id = auth.uid() or public.is_admin());
create policy "bewertung freigeben" on public.reviews for update using (public.is_admin()) with check (public.is_admin());

-- Bewertungen dürfen nur über "approved" geändert werden
revoke update on public.reviews from anon, authenticated;
grant  update (approved) on public.reviews to authenticated;
revoke update on public.profiles from anon, authenticated;
grant  update (name, phone) on public.profiles to authenticated;


-- ===================== CHAT (nachträglich hinzugefügt) =====================
create table public.messages (
  id          bigint generated always as identity primary key,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  from_admin  boolean not null default false,
  body        text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index messages_customer_created on public.messages (customer_id, created_at);

alter table public.messages enable row level security;

-- Kunde sieht nur seinen eigenen Chat, du siehst alle
create policy "chat lesen" on public.messages for select
  using (customer_id = auth.uid() or public.is_admin());

-- Kunde schreibt nur in seinen eigenen Chat; nur du darfst als "Anas" schreiben
create policy "chat schreiben" on public.messages for insert to authenticated
  with check ((customer_id = auth.uid() and from_admin = false)
           or (public.is_admin() and from_admin = true));

revoke update, delete on public.messages from anon, authenticated;

-- Spam-Schutz: max. 10 Nachrichten pro Minute pro Kunde
create function public.messages_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.read_at := null;
  new.created_at := now();
  if not new.from_admin and (select count(*) from public.messages
        where customer_id = new.customer_id and not from_admin
          and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'too_fast';
  end if;
  return new;
end $$;
create trigger messages_limit before insert on public.messages
  for each row execute function public.messages_limit();

-- Nachrichten als gelesen markieren
create function public.mark_read(p_customer uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then
    update public.messages set read_at = now()
     where customer_id = p_customer and not from_admin and read_at is null;
  elsif auth.uid() is not null then
    update public.messages set read_at = now()
     where customer_id = auth.uid() and from_admin and read_at is null;
  end if;
end $$;
revoke execute on function public.mark_read(uuid) from public, anon;
grant  execute on function public.mark_read(uuid) to authenticated;

-- Neue Nachrichten sofort anzeigen (Realtime)
alter publication supabase_realtime add table public.messages;


-- ===================== PROFILBILDER & MITGLIEDER (nachträglich hinzugefügt) =====================
alter table public.profiles add column avatar_v bigint;
grant update (name, phone, avatar_v) on public.profiles to authenticated;

-- Speicherplatz für Profilbilder (max. 2 MB, nur Bilder)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Jeder darf nur sein eigenes Bild hochladen, ändern und löschen
create policy "avatar lesen eigenes" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar ändern" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Dein Name und Bild für die Startseite und den Chat (öffentlich, nur diese zwei Angaben)
create function public.owner_profile() returns table (id uuid, name text, avatar_v bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.avatar_v
    from public.admins a join public.profiles p on p.id = a.user_id
   order by p.created_at limit 1;
$$;
grant execute on function public.owner_profile() to anon, authenticated;


-- ===================== MITGLIEDERZAHL (nachträglich hinzugefügt) =====================
create or replace function public.member_count() returns bigint
language sql stable security definer set search_path = public as $$
  select count(*) from public.profiles p
   where not exists (select 1 from public.admins a where a.user_id = p.id);
$$;
grant execute on function public.member_count() to anon, authenticated;
