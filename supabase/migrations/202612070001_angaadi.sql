-- Angaadi has its own shop-scoped data. The original SheFits tables are untouched.
create table public.angaadi_shops (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  info jsonb not null check (jsonb_typeof(info) = 'object'),
  baseline jsonb not null check (jsonb_typeof(baseline) = 'object')
);

create table public.angaadi_categories (
  shop_slug text not null references public.angaadi_shops(slug) on delete cascade,
  id text not null check (id ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
  name text not null check (length(name) between 1 and 90),
  primary key (shop_slug, id)
);

create table public.angaadi_products (
  shop_slug text not null references public.angaadi_shops(slug) on delete cascade,
  id text not null check (id ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and data->>'id' = id),
  category_id text generated always as (data->>'categoryId') stored not null,
  primary key (shop_slug, id),
  foreign key (shop_slug, category_id) references public.angaadi_categories(shop_slug, id)
);

create table public.angaadi_memberships (
  shop_slug text not null references public.angaadi_shops(slug) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (shop_slug, user_id)
);

alter table public.angaadi_shops enable row level security;
alter table public.angaadi_categories enable row level security;
alter table public.angaadi_products enable row level security;
alter table public.angaadi_memberships enable row level security;
revoke all on public.angaadi_shops, public.angaadi_categories, public.angaadi_products, public.angaadi_memberships from public, anon, authenticated;
grant select, insert on public.angaadi_shops to service_role;
grant select, insert, update, delete on public.angaadi_categories, public.angaadi_products, public.angaadi_memberships to service_role;

create function public.angaadi_read(target text, include_hidden boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'shop', s.info,
    'categories', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name)
      from public.angaadi_categories c where c.shop_slug = s.slug), '[]'::jsonb),
    'products', coalesce((select jsonb_agg(p.data order by p.data->>'name')
      from public.angaadi_products p where p.shop_slug = s.slug and (include_hidden or p.data->'active' = 'true'::jsonb)), '[]'::jsonb)
  ) from public.angaadi_shops s where s.slug = target
$$;

create function public.angaadi_seed(reference jsonb) returns void
language plpgsql set search_path = '' as $$
declare
  target text := reference->'shop'->>'slug';
begin
  insert into public.angaadi_shops(slug, info, baseline)
    values(target, reference->'shop', reference) on conflict do nothing;
  if not found then return; end if;

  insert into public.angaadi_categories(shop_slug, id, name)
    select target, item->>'id', item->>'name' from jsonb_array_elements(reference->'categories') item;
  insert into public.angaadi_products(shop_slug, id, data)
    select target, item->>'id', item from jsonb_array_elements(reference->'products') item;
end;
$$;

create function public.angaadi_change(target text, actor uuid, change jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  original jsonb;
  item jsonb;
begin
  -- All catalogue changes take the same per-shop row lock.
  select baseline into original from public.angaadi_shops where slug = target for update;
  if original is null or not exists (
    select 1 from public.angaadi_memberships where shop_slug = target and user_id = actor
  ) then
    raise exception 'Access denied' using errcode = '42501';
  end if;

  case change->>'type'
    when 'save-product' then
      item := change->'product';
      insert into public.angaadi_products(shop_slug, id, data) values(target, item->>'id', item)
        on conflict (shop_slug, id) do update set data = excluded.data;
    when 'delete-product' then
      delete from public.angaadi_products where shop_slug = target and id = change->>'id';
    when 'save-category' then
      item := change->'category';
      insert into public.angaadi_categories(shop_slug, id, name) values(target, item->>'id', item->>'name')
        on conflict (shop_slug, id) do update set name = excluded.name;
    when 'delete-category' then
      delete from public.angaadi_categories where shop_slug = target and id = change->>'id';
    when 'reset' then
      delete from public.angaadi_products where shop_slug = target;
      delete from public.angaadi_categories where shop_slug = target;
      insert into public.angaadi_categories(shop_slug, id, name)
        select target, entry->>'id', entry->>'name' from jsonb_array_elements(original->'categories') entry;
      insert into public.angaadi_products(shop_slug, id, data)
        select target, entry->>'id', entry from jsonb_array_elements(original->'products') entry;
    else
      raise exception 'Unknown catalogue action' using errcode = '22023';
  end case;
  return public.angaadi_read(target, true);
end;
$$;

revoke all on function public.angaadi_read(text, boolean), public.angaadi_seed(jsonb), public.angaadi_change(text, uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.angaadi_read(text, boolean), public.angaadi_seed(jsonb), public.angaadi_change(text, uuid, jsonb)
  to service_role;
