-- =====================================================================
--  ANAS CUTZ – Bewertungen nur nach einem vergangenen Termin
--  In Supabase: SQL Editor -> "New query" -> alles einfügen -> "Run"
-- =====================================================================

create or replace function public.review_fill() returns trigger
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
