-- TikTok-Follower und -Likes im Titelbild selbst ändern
alter table public.shop_settings add column if not exists tiktok_followers integer;
alter table public.shop_settings add column if not exists tiktok_likes integer;
