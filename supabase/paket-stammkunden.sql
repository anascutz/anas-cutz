-- =====================================================================
--  ANAS CUTZ – Warteliste, Wiederbuchen-Erinnerung, Tagesübersicht,
--  Kalender-Abo. In 4 Teilen ausführen (TEIL 1 … TEIL 4).
-- =====================================================================

-- ============================ TEIL 1: Warteliste ============================
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  unique (user_id, day)
);
alter table public.waitlist enable row level security;
drop policy if exists "warteliste lesen" on public.waitlist;
drop policy if exists "warteliste eintragen" on public.waitlist;
drop policy if exists "warteliste austragen" on public.waitlist;
create policy "warteliste lesen" on public.waitlist for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "warteliste eintragen" on public.waitlist for insert to authenticated
  with check (user_id = auth.uid() and day >= (now() at time zone 'Europe/Berlin')::date);
create policy "warteliste austragen" on public.waitlist for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());
grant select, insert, delete on public.waitlist to authenticated;

create or replace function public.waitlist_notify(p_day date, p_time time) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid[];
begin
  select array_agg(user_id) into u from public.waitlist
   where day = p_day
     and user_id is distinct from auth.uid()
     and user_id is distinct from nullif(current_setting('app.freed_user', true), '')::uuid
     and (notified_at is null or notified_at < now() - interval '10 minutes');
  if u is null then return; end if;
  update public.waitlist set notified_at = now() where day = p_day and user_id = any(u);
  perform public.push_send_i18n(u, 'Warteliste: Termin frei! 🔔',
    'Am ' || to_char(p_day, 'DD.MM.') || ' um ' || to_char(p_time, 'HH24:MI') || ' Uhr ist ein Termin frei – schnell buchen!',
    'Waitlist: slot available! 🔔',
    'A slot opened up on ' || to_char(p_day, 'FMDD Mon') || ' at ' || to_char(p_time, 'HH24:MI') || ' – book now!',
    './#buchen', 'wait-' || p_day);
end $$;
revoke execute on function public.waitlist_notify(date, time) from public, anon, authenticated;

create or replace function public.waitlist_on_slot() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not new.booked and (tg_op = 'INSERT' or old.booked)
     and (new.day + new.time) > (now() at time zone 'Europe/Berlin') + interval '30 minutes' then
    perform public.waitlist_notify(new.day, new.time);
  end if;
  return null;
end $$;
drop trigger if exists waitlist_on_slot on public.slots;
create trigger waitlist_on_slot after insert or update of booked on public.slots
  for each row execute function public.waitlist_on_slot();

create or replace function public.waitlist_on_booking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.waitlist w using public.slots s
   where s.id = new.slot_id and w.user_id = new.user_id and w.day = s.day;
  return null;
end $$;
drop trigger if exists waitlist_on_booking on public.bookings;
create trigger waitlist_on_booking after insert on public.bookings
  for each row execute function public.waitlist_on_booking();

-- ===================== TEIL 2: Einstellungen + Wiederbuchen =====================
alter table public.shop_settings add column if not exists rebook_days integer not null default 28 check (rebook_days between 0 and 120);
alter table public.shop_settings add column if not exists daily_summary boolean not null default true;
alter table public.shop_settings add column if not exists last_daily_on date;
alter table public.shop_settings add column if not exists last_rebook_on date;
alter table public.bookings add column if not exists rebook_sent_at timestamptz;

create or replace function public.send_rebook_reminders() returns integer
language plpgsql security definer set search_path = public as $$
declare r record; d int; jetzt timestamp := now() at time zone 'Europe/Berlin'; nf timestamp; txt text; txte text; n int := 0;
  wd text[] := array['So','Mo','Di','Mi','Do','Fr','Sa']; wde text[] := array['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
begin
  select rebook_days into d from public.shop_settings where id = 1;
  if coalesce(d, 0) = 0 then return 0; end if;
  select min(day + time) into nf from public.slots where not booked and (day + time) > jetzt + interval '2 hours';
  if nf is not null then
    txt := 'Nächster freier Termin: ' || wd[extract(dow from nf)::int + 1] || ', ' || to_char(nf, 'DD.MM.') || ' um ' || to_char(nf, 'HH24:MI') || ' Uhr – jetzt buchen!';
    txte := 'Next free slot: ' || wde[extract(dow from nf)::int + 1] || ' ' || to_char(nf, 'FMDD Mon') || ' at ' || to_char(nf, 'HH24:MI') || ' – book now!';
  else
    txt := 'Schau in die App – neue Termine kommen regelmäßig.';
    txte := 'Check the app – new slots are added regularly.';
  end if;
  for r in
    select distinct on (b.user_id) b.id, b.user_id, s.day, b.rebook_sent_at
      from public.bookings b join public.slots s on s.id = b.slot_id
     where (s.day + s.time) < jetzt and (b.paid is null or b.paid > 0 or b.discount_note is not null)
     order by b.user_id, s.day desc, s.time desc
  loop
    continue when r.rebook_sent_at is not null;
    continue when r.day > jetzt::date - d or r.day < jetzt::date - d - 14;
    continue when exists (select 1 from public.admins a where a.user_id = r.user_id);
    continue when exists (select 1 from public.bookings b2 join public.slots s2 on s2.id = b2.slot_id
                           where b2.user_id = r.user_id and (s2.day + s2.time) >= jetzt);
    update public.bookings set rebook_sent_at = now() where id = r.id;
    perform public.push_send_i18n(array[r.user_id], 'Zeit für einen frischen Cut? ✂️', txt,
      'Time for a fresh cut? ✂️', txte, './#buchen', 'rebook');
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.send_rebook_reminders() from public, anon, authenticated;

-- ===================== TEIL 3: Tagesübersicht + Zeitplan =====================
create or replace function public.send_daily_summary() returns void
language plpgsql security definer set search_path = public as $$
declare jetzt timestamp := now() at time zone 'Europe/Berlin'; n int; erst time; summe numeric; w int; t text; te text;
begin
  select count(*), min(s.time), coalesce(sum(coalesce(b.paid, b.price)), 0) into n, erst, summe
    from public.bookings b join public.slots s on s.id = b.slot_id where s.day = jetzt::date;
  select count(*) into w from public.waitlist where day = jetzt::date;
  if n = 0 and w = 0 then return; end if;
  t := 'Heute ' || n || case when n = 1 then ' Termin' else ' Termine' end
    || case when n > 0 then ', erster um ' || to_char(erst, 'HH24:MI') || ' Uhr · ' || replace(to_char(summe, 'FM99990.00'), '.', ',') || ' € geplant' else '' end
    || case when w > 0 then ' · ' || w || ' auf der Warteliste' else '' end;
  te := 'Today ' || n || case when n = 1 then ' appointment' else ' appointments' end
    || case when n > 0 then ', first at ' || to_char(erst, 'HH24:MI') || ' · €' || to_char(summe, 'FM99990.00') || ' planned' else '' end
    || case when w > 0 then ' · ' || w || ' on the waitlist' else '' end;
  perform public.push_send_i18n((select array_agg(user_id) from public.admins),
    'Guten Morgen ☀️', t, 'Good morning ☀️', te, './#admin', 'daily');
end $$;
revoke execute on function public.send_daily_summary() from public, anon, authenticated;

create or replace function public.daily_jobs() returns void
language plpgsql security definer set search_path = public as $$
declare jetzt timestamp := now() at time zone 'Europe/Berlin'; h int := extract(hour from now() at time zone 'Europe/Berlin'); st public.shop_settings;
begin
  delete from public.waitlist where day < jetzt::date;
  select * into st from public.shop_settings where id = 1;
  if h between 8 and 11 and st.daily_summary and st.last_daily_on is distinct from jetzt::date then
    update public.shop_settings set last_daily_on = jetzt::date where id = 1;
    perform public.send_daily_summary();
  end if;
  if h between 11 and 19 and st.last_rebook_on is distinct from jetzt::date then
    update public.shop_settings set last_rebook_on = jetzt::date where id = 1;
    perform public.send_rebook_reminders();
  end if;
end $$;
revoke execute on function public.daily_jobs() from public, anon, authenticated;

select cron.unschedule('taegliche-nachrichten') where exists (select 1 from cron.job where jobname = 'taegliche-nachrichten');
select cron.schedule('taegliche-nachrichten', '5 * * * *', 'select public.daily_jobs()');

-- ============================ TEIL 4: Kalender-Abo ============================
create table if not exists public.app_secrets (name text primary key, value text not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;

create or replace function public.admin_calendar_token(p_new boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select value into t from public.app_secrets where name = 'calendar_token';
  if t is null or p_new then
    t := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
    insert into public.app_secrets (name, value) values ('calendar_token', t)
      on conflict (name) do update set value = excluded.value;
  end if;
  return t;
end $$;
revoke execute on function public.admin_calendar_token(boolean) from public, anon;
grant execute on function public.admin_calendar_token(boolean) to authenticated;

do $$ begin create domain "text/calendar" as text; exception when duplicate_object then null; end $$;

create or replace function public.ics_esc(t text) returns text language sql immutable as $$
  select replace(replace(replace(replace(coalesce(t, ''), '\', '\\'), ';', '\;'), ',', '\,'), E'\n', '\n');
$$;

create or replace function public.calendar_feed(token text, apikey text default null) returns "text/calendar"
language plpgsql stable security definer set search_path = public as $$
declare ok boolean; body text; adr text; nl text := E'\r\n'; f text := 'YYYYMMDD"T"HH24MISS"Z"';
begin
  select exists (select 1 from public.app_secrets where name = 'calendar_token' and value = token) into ok;
  select address into adr from public.shop_settings where id = 1;
  if ok then
    select string_agg(
      'BEGIN:VEVENT' || nl || 'UID:booking-' || b.id || '@anascutz.de' || nl ||
      'DTSTAMP:' || to_char(now() at time zone 'UTC', f) || nl ||
      'DTSTART:' || to_char(((s.day + s.time) at time zone 'Europe/Berlin') at time zone 'UTC', f) || nl ||
      'DTEND:' || to_char(((s.day + s.time + make_interval(mins => coalesce(b.minutes, 30))) at time zone 'Europe/Berlin') at time zone 'UTC', f) || nl ||
      'SUMMARY:' || public.ics_esc('💈 ' || coalesce(p.name, 'Kunde') || ' – ' || b.service) || nl ||
      'DESCRIPTION:' || public.ics_esc(coalesce(p.phone, '') || E'\n' || replace(to_char(coalesce(b.paid, b.price), 'FM99990.00'), '.', ',') || ' €' || coalesce(' (' || b.discount_note || ')', '')) || nl ||
      case when coalesce(adr, '') <> '' then 'LOCATION:' || public.ics_esc(adr) || nl else '' end ||
      'END:VEVENT' || nl, '' order by s.day, s.time)
      into body
      from public.bookings b join public.slots s on s.id = b.slot_id left join public.profiles p on p.id = b.user_id
     where s.day >= (now() at time zone 'Europe/Berlin')::date - 30;
  end if;
  return 'BEGIN:VCALENDAR' || nl || 'VERSION:2.0' || nl || 'PRODID:-//Anas Cutz//Termine//DE' || nl ||
    'CALSCALE:GREGORIAN' || nl || 'METHOD:PUBLISH' || nl || 'X-WR-CALNAME:Anas Cutz Termine' || nl ||
    'REFRESH-INTERVAL;VALUE=DURATION:PT15M' || nl || 'X-PUBLISHED-TTL:PT15M' || nl ||
    coalesce(body, '') || 'END:VCALENDAR' || nl;
end $$;
revoke execute on function public.calendar_feed(text, text) from public;
grant execute on function public.calendar_feed(text, text) to anon, authenticated;

-- ============ TEIL 4c: Kalender für jedes Gerät (immer als .ics) ============
do $$ begin create domain "*/*" as bytea; exception when duplicate_object then null; end $$;
create or replace function public.calendar_ics(token text, apikey text default null) returns "*/*"
language plpgsql stable security definer set search_path = public as $$
begin
  perform set_config('response.headers', '[{"Content-Type": "text/calendar; charset=utf-8"}, {"Cache-Control": "no-cache"}]', true);
  return convert_to(public.calendar_feed(token)::text, 'UTF8');
end $$;
revoke execute on function public.calendar_ics(text, text) from public;
grant execute on function public.calendar_ics(text, text) to anon, authenticated;
