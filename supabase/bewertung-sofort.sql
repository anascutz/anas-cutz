-- Bewertungen erscheinen sofort (nur Kunden mit vergangenem Termin dürfen bewerten),
-- Anas bekommt eine Push-Nachricht und kann ausblenden oder löschen.
create or replace function public.review_fill() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id  := auth.uid();
  new.approved := true;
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

update public.reviews set approved = true where not approved;

create or replace function public.push_on_review() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.push_send_i18n((select array_agg(user_id) from public.admins),
    'Neue Bewertung ' || repeat('⭐', new.stars),
    coalesce(new.name, 'Kunde') || coalesce(': ' || nullif(new.text, ''), ' hat dich bewertet.'),
    'New review ' || repeat('⭐', new.stars),
    coalesce(new.name, 'Customer') || coalesce(': ' || nullif(new.text, ''), ' left a review.'),
    './#bew', 'review-' || new.id);
  return null;
end $$;
create or replace trigger push_on_review after insert on public.reviews
  for each row execute function public.push_on_review();
