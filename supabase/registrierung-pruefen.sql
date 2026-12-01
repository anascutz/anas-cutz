-- Registrierung: Telefonnummer und E-Mail strenger prüfen, eine Telefonnummer pro Konto
create or replace function public.phone_key(p text) returns text language sql immutable as $$
  select case when p ~ '^00' then '+' || substr(p, 3)
              when p ~ '^0' then '+49' || substr(p, 2)
              else p end;
$$;

create or replace function public.phone_ok(p text) returns boolean language sql immutable as $$
  select p ~ '^\+[1-9][0-9]{7,14}$'
     and (p !~ '^\+49' or p ~ '^\+491[5-7][0-9]{8,9}$' or p ~ '^\+49[2-9][0-9]{6,11}$')
     and p !~ '([0-9])\1{6,}';
$$;

create or replace function public.phone_available(p_phone text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where public.phone_key(phone) = public.phone_key(p_phone));
$$;
grant execute on function public.phone_available(text) to anon, authenticated;

create or replace function public.check_new_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.phone_ok(new.phone) then raise exception 'phone_invalid'; end if;
  if exists (select 1 from public.profiles where public.phone_key(phone) = public.phone_key(new.phone) and id <> new.id) then
    raise exception 'phone_taken';
  end if;
  if lower(split_part(new.email, '@', 2)) in ('mailinator.com','yopmail.com','trashmail.com','trashmail.de','10minutemail.com',
     'guerrillamail.com','temp-mail.org','tempmail.com','wegwerfmail.de','sharklasers.com','getnada.com','dispostable.com',
     'maildrop.cc','mailnesia.com','throwawaymail.com','fakeinbox.com','spam4.me','emailondeck.com') then
    raise exception 'email_disposable';
  end if;
  return new;
end $$;
create or replace trigger check_new_profile before insert or update of phone on public.profiles
  for each row execute function public.check_new_profile();
