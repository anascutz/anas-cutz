-- =====================================================================
--  ANAS CUTZ – Chat-Funktion hinzufügen
--  In Supabase: SQL Editor -> "New query" -> alles einfügen -> "Run"
--  Nur EINMAL ausführen.
-- =====================================================================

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
