-- Push zuverlässiger: in Paketen à 40 Geräte senden (der Versanddienst nimmt max. 50 pro Aufruf),
-- längere Wartezeit, alle Push-Wege laufen über dieselbe Funktion.
create or replace function public.push_send_i18n(p_users uuid[], p_title_de text, p_body_de text, p_title_en text, p_body_en text, p_url text, p_tag text) returns void
language plpgsql security definer set search_path = public as $$
declare s jsonb; sec text; l text;
begin
  select decrypted_secret into sec from vault.decrypted_secrets where name = 'push_hook_secret' limit 1;
  if sec is null then return; end if;
  foreach l in array array['de', 'en'] loop
    for s in
      select jsonb_agg(jsonb_build_object('endpoint', x.endpoint, 'p256dh', x.p256dh, 'auth', x.auth))
        from (select ps.endpoint, ps.p256dh, ps.auth, (row_number() over (order by ps.id) - 1) / 40 as grp
                from public.push_subscriptions ps join public.profiles p on p.id = ps.user_id
               where ps.user_id = any(p_users) and coalesce(p.lang, 'de') = l) x
       group by x.grp
    loop
      perform net.http_post(
        url := 'https://grnpodeijxjksjqhpjcj.supabase.co/functions/v1/push',
        body := jsonb_build_object('subs', s,
          'title', case when l = 'en' then p_title_en else p_title_de end,
          'body', left(case when l = 'en' then p_body_en else p_body_de end, 160),
          'url', p_url, 'tag', p_tag),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', sec),
        timeout_milliseconds := 20000);
    end loop;
  end loop;
exception when others then
  null;
end $$;
revoke execute on function public.push_send_i18n(uuid[], text, text, text, text, text, text) from public, anon, authenticated;

create or replace function public.push_send(p_users uuid[], p_title text, p_body text, p_url text, p_tag text) returns void
language sql security definer set search_path = public as $$
  select public.push_send_i18n(p_users, p_title, p_body, p_title, p_body, p_url, p_tag);
$$;
revoke execute on function public.push_send(uuid[], text, text, text, text) from public, anon, authenticated;
