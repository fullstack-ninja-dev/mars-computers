-- Foundation only. Apply to a new Supabase project after reviewing and testing.
-- No users, staff grants, prices, or demo products are provisioned here.
begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create table public.staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff')),
  active boolean not null default true
);

create table public.dealer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  business_name text not null check (length(business_name) between 1 and 200),
  approved boolean not null default false,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text unique not null
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique not null,
  name text not null,
  brand text not null default '',
  model text not null default '',
  category_id uuid not null references public.categories(id),
  description text not null default '',
  specifications jsonb not null default '{}'::jsonb,
  availability text not null default 'enquire'
    check (availability in ('in_stock', 'limited_stock', 'out_of_stock', 'enquire')),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  updated_at timestamptz not null default now(),
  check (jsonb_typeof(specifications) = 'object')
);

create table public.product_prices (
  product_id uuid primary key references public.products(id) on delete cascade,
  amount_paise bigint check (amount_paise > 0),
  visibility text not null default 'contact_for_price'
    check (visibility in ('dealer_price', 'contact_for_price')),
  updated_at timestamptz not null default now()
);

-- Protected controls only. Put public contact/branding settings in a separate table later.
create table public.store_settings (
  id boolean primary key default true check (id = true),
  dealer_prices_enabled boolean not null default false
);
insert into public.store_settings (id) values (true);

create index products_category_status_idx on public.products(category_id, status);
create index products_status_name_idx on public.products(status, name);
create index products_search_idx on public.products using gin (
  to_tsvector('simple', name || ' ' || brand || ' ' || model)
);

-- These functions read protected tables without recursive RLS evaluation.
-- Current database identity is authoritative; user-controlled JWT metadata is not.
create function private.is_staff()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members
    where user_id = (select auth.uid()) and active
  );
$$;

create function private.is_owner()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members
    where user_id = (select auth.uid()) and active and role = 'owner'
  );
$$;

create function private.can_read_dealer_prices()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.dealer_profiles d
    cross join public.store_settings s
    where d.user_id = (select auth.uid()) and d.approved and d.active
      and s.id = true and s.dealer_prices_enabled
  );
$$;

revoke all on function private.is_staff() from public;
revoke all on function private.is_owner() from public;
revoke all on function private.can_read_dealer_prices() from public;
grant execute on function private.is_staff() to authenticated;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.can_read_dealer_prices() to authenticated;

alter table public.staff_members enable row level security;
alter table public.dealer_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_prices enable row level security;
alter table public.store_settings enable row level security;

-- Reset default grants: especially do not leave TRUNCATE available to API roles.
revoke all on public.staff_members, public.dealer_profiles, public.categories,
  public.products, public.product_prices, public.store_settings from anon, authenticated;
grant select on public.categories, public.products to anon, authenticated;
grant select, insert, update, delete on public.staff_members, public.dealer_profiles,
  public.categories, public.products, public.product_prices to authenticated;
grant select, update on public.store_settings to authenticated;

create policy categories_public_read on public.categories
  for select to anon, authenticated using (true);
create policy products_public_read on public.products
  for select to anon, authenticated using (status = 'published');

create policy categories_staff_manage on public.categories
  for all to authenticated using ((select private.is_staff()))
  with check ((select private.is_staff()));
create policy products_staff_manage on public.products
  for all to authenticated using ((select private.is_staff()))
  with check ((select private.is_staff()));

create policy prices_staff_manage on public.product_prices
  for all to authenticated using ((select private.is_staff()))
  with check ((select private.is_staff()));
create policy prices_approved_dealer_read on public.product_prices
  for select to authenticated using (
    (select private.can_read_dealer_prices())
    and visibility = 'dealer_price'
    and amount_paise is not null
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  );

create policy dealer_self_read on public.dealer_profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy dealers_staff_manage on public.dealer_profiles
  for all to authenticated using ((select private.is_staff()))
  with check ((select private.is_staff()));
create policy staff_self_read on public.staff_members
  for select to authenticated using (user_id = (select auth.uid()));
create policy staff_owner_manage on public.staff_members
  for all to authenticated using ((select private.is_owner()))
  with check ((select private.is_owner()));
create policy settings_staff_read on public.store_settings
  for select to authenticated using ((select private.is_staff()));
create policy settings_staff_update on public.store_settings
  for update to authenticated using ((select private.is_staff()))
  with check ((select private.is_staff()));

create function private.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.touch_updated_at() from public;

create trigger products_updated_at before update on public.products
  for each row execute function private.touch_updated_at();
create trigger prices_updated_at before update on public.product_prices
  for each row execute function private.touch_updated_at();

-- Bootstrap the first owner through trusted project administration only.
-- Never accept a client-supplied role, approval flag, or privileged API key.
-- Storage buckets/policies will be added with the authenticated upload workflow.
commit;