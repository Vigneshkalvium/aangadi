-- SheFits uses same-origin Next.js APIs. All database writes/reads are server-side.
create table if not exists public.categories (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  slug text generated always as (data->>'slug') stored not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  active boolean generated always as (coalesce((data->>'active')::boolean, false)) stored,
  archived boolean generated always as (coalesce((data->>'archived')::boolean, false)) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.products (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  slug text generated always as (data->>'slug') stored not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id text generated always as (data->>'categoryId') stored not null references public.categories(id) on delete restrict,
  active boolean generated always as (coalesce((data->>'active')::boolean, false)) stored,
  archived boolean generated always as (coalesce((data->>'archived')::boolean, false)) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_visible_idx on public.products(active,archived);
create table if not exists public.settings (id text primary key check (id = 'public'), data jsonb not null);
create table if not exists public.admin_sessions (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists admin_sessions_expiry_idx on public.admin_sessions(expires_at);
create table if not exists public.admin_login_attempts (
  key text primary key, window_start timestamptz not null, attempts integer not null
);
create table if not exists public.image_cleanup (
  url text primary key, created_at timestamptz not null default now()
);
create or replace function public.allow_admin_login(login_key text) returns boolean
language plpgsql set search_path = '' as $$
declare n integer;
begin
  if login_key !~ '^[a-f0-9]{64}$' then return false; end if;
  delete from public.admin_login_attempts where window_start < now() - interval '1 day';
  insert into public.admin_login_attempts as a(key,window_start,attempts) values(login_key,now(),1)
  on conflict(key) do update set
    attempts = case when a.window_start < now()-interval '15 minutes' then 1 else a.attempts+1 end,
    window_start = case when a.window_start < now()-interval '15 minutes' then now() else a.window_start end
  returning attempts into n;
  return n <= 10;
end $$;
revoke all on function public.allow_admin_login(text) from public,anon,authenticated;
grant execute on function public.allow_admin_login(text) to service_role;
create or replace function public.catalog_changed() returns trigger
language plpgsql set search_path = '' as $$
declare candidate text; kept jsonb;
begin
  if tg_op = 'UPDATE' then new.updated_at = now(); end if;
  if tg_op in ('UPDATE','DELETE') then
    kept = case when tg_op = 'UPDATE' then new.data else '{}'::jsonb end;
    for candidate in
      select jsonb_array_elements_text(coalesce(old.data->'images','[]'::jsonb))
      union select old.data->>'image' union select old.data->>'cardImage'
    loop
      if candidate is not null and candidate <> '' and not (
        coalesce(kept->'images','[]'::jsonb) ? candidate or
        coalesce(kept->>'image','') = candidate or coalesce(kept->>'cardImage','') = candidate
      ) then insert into public.image_cleanup(url) values(candidate) on conflict do nothing; end if;
    end loop;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
revoke all on function public.catalog_changed() from public,anon,authenticated;
drop trigger if exists products_changed on public.products;
create trigger products_changed before update or delete on public.products for each row execute function public.catalog_changed();
drop trigger if exists categories_changed on public.categories;
create trigger categories_changed before update or delete on public.categories for each row execute function public.catalog_changed();
-- Defense in depth: no browser key, including a signed-in user's JWT, accesses tables directly.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.admin_login_attempts enable row level security;
alter table public.image_cleanup enable row level security;
revoke all on table public.categories,public.products,public.settings,public.admin_sessions,public.admin_login_attempts,public.image_cleanup from anon,authenticated;
grant all on table public.categories,public.products,public.settings,public.admin_sessions,public.admin_login_attempts,public.image_cleanup to service_role;
-- Public product photos, server-only uploads. No client INSERT/UPDATE/DELETE policy is added.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('catalog','catalog',true,4194304,array['image/webp','image/jpeg','image/png'])
on conflict(id) do nothing;
create or replace function public.catalog_image_used(image_url text) returns boolean
language sql stable set search_path = '' as $$
  select exists(select 1 from public.products where data->'images' ? image_url or data->>'cardImage'=image_url)
      or exists(select 1 from public.categories where data->>'image'=image_url);
$$;
revoke all on function public.catalog_image_used(text) from public,anon,authenticated;
grant execute on function public.catalog_image_used(text) to service_role;
