-- Run as postgres against a disposable Supabase development database.
-- Apply both catalogue migrations first. Configure the runner to stop on errors.
-- All fixtures and the assertion helper are rolled back; never run in production.
begin;

create function private.catalogue_test_assert(ok boolean, message text)
returns void language plpgsql set search_path = ''
as $$
begin
  if ok is distinct from true then
    raise exception 'Catalogue RLS assertion failed: %', message;
  end if;
end;
$$;
revoke all on function private.catalogue_test_assert(boolean, text) from public;
grant execute on function private.catalogue_test_assert(boolean, text) to anon, authenticated;

-- Fixed IDs deliberately fail on collision rather than overwrite existing data.
insert into auth.users (id, email) values
('10000000-0000-0000-0000-000000000001', 'owner@catalogue-test.invalid'),
('10000000-0000-0000-0000-000000000002', 'staff@catalogue-test.invalid'),
('10000000-0000-0000-0000-000000000003', 'dealer@catalogue-test.invalid'),
('10000000-0000-0000-0000-000000000004', 'unapproved@catalogue-test.invalid'),
('10000000-0000-0000-0000-000000000005', 'suspended@catalogue-test.invalid');

insert into public.staff_members (user_id, role) values
('10000000-0000-0000-0000-000000000001', 'owner'),
('10000000-0000-0000-0000-000000000002', 'staff');
insert into public.dealer_profiles (user_id, business_name, approved, active) values
('10000000-0000-0000-0000-000000000003', 'Synthetic approved dealer', true, true),
('10000000-0000-0000-0000-000000000004', 'Synthetic unapproved dealer', false, true),
('10000000-0000-0000-0000-000000000005', 'Synthetic suspended dealer', true, false);

insert into public.categories (id, slug, name) values
('20000000-0000-0000-0000-000000000001', 'rls-test-category', 'Synthetic RLS test category');
insert into public.products (id, slug, sku, name, category_id, status) values
('30000000-0000-0000-0000-000000000001', 'rls-visible', 'RLS-TEST-1', 'Synthetic visible',
 '20000000-0000-0000-0000-000000000001', 'published'),
('30000000-0000-0000-0000-000000000002', 'rls-contact', 'RLS-TEST-2', 'Synthetic contact',
 '20000000-0000-0000-0000-000000000001', 'published'),
('30000000-0000-0000-0000-000000000003', 'rls-draft', 'RLS-TEST-3', 'Synthetic draft',
 '20000000-0000-0000-0000-000000000001', 'draft'),
('30000000-0000-0000-0000-000000000004', 'rls-archived', 'RLS-TEST-4', 'Synthetic archived',
 '20000000-0000-0000-0000-000000000001', 'archived'),
('30000000-0000-0000-0000-000000000005', 'rls-missing-price', 'RLS-TEST-5', 'Synthetic missing price',
 '20000000-0000-0000-0000-000000000001', 'published');
insert into public.product_prices (product_id, amount_paise, visibility) values
('30000000-0000-0000-0000-000000000001', 12345, 'dealer_price'),
('30000000-0000-0000-0000-000000000002', 23456, 'contact_for_price'),
('30000000-0000-0000-0000-000000000003', 34567, 'dealer_price'),
('30000000-0000-0000-0000-000000000004', 45678, 'dealer_price'),
('30000000-0000-0000-0000-000000000005', null, 'dealer_price');
update public.store_settings set dealer_prices_enabled = true where id = true;

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select private.catalogue_test_assert(
  (select count(*) = 3 from public.products where sku like 'RLS-TEST-%'),
  'anonymous users see only published fixtures');
do $$
begin
  begin
    perform 1 from public.product_prices;
    raise exception 'Anonymous price SELECT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.dealer_profiles;
    raise exception 'Anonymous dealer SELECT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.staff_members;
    raise exception 'Anonymous staff SELECT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.store_settings;
    raise exception 'Anonymous settings SELECT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.products set name = 'Unauthorized' where sku = 'RLS-TEST-1';
    raise exception 'Anonymous product UPDATE unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select private.catalogue_test_assert(
  (select count(*) = 1 from public.product_prices
   where product_id::text like '30000000-0000-0000-0000-%'),
  'approved dealer sees only the eligible published price');
select private.catalogue_test_assert(
  (select amount_paise = 12345 from public.product_prices
   where product_id = '30000000-0000-0000-0000-000000000001'),
  'approved dealer receives the precise price');
select private.catalogue_test_assert(
  (select count(*) = 1 from public.dealer_profiles),
  'dealer sees only their own profile');
select private.catalogue_test_assert(
  (select count(*) = 0 from public.staff_members),
  'dealer cannot read staff identities');
select private.catalogue_test_assert(
  (select count(*) = 0 from public.store_settings),
  'dealer cannot read protected settings');
do $$
declare affected integer;
begin
  update public.dealer_profiles set approved = true, active = true;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot update profiles');
  update public.product_prices set amount_paise = 1;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot update prices');
  update public.products set status = 'published' where sku like 'RLS-TEST-%';
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot publish products');
  update public.store_settings set dealer_prices_enabled = false;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot change global controls');
  begin
    insert into public.staff_members (user_id, role)
    values ('10000000-0000-0000-0000-000000000003', 'owner');
    raise exception 'Dealer self-promotion unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000004', true);
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'unapproved dealer has no prices');
do $$
declare affected integer;
begin
  update public.dealer_profiles set approved = true where user_id = auth.uid();
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'unapproved dealer cannot self-approve');
end;
$$;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000005', true);
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'suspended dealer has no prices');

-- Keep the same dealer identity while changing authoritative database state.
reset role;
update public.store_settings set dealer_prices_enabled = false where id = true;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'global toggle revokes price access');
reset role;
update public.store_settings set dealer_prices_enabled = true where id = true;
update public.dealer_profiles set active = false
where user_id = '10000000-0000-0000-0000-000000000003';
set local role authenticated;
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'same session loses access after suspension');
reset role;
update public.dealer_profiles set active = true, approved = false
where user_id = '10000000-0000-0000-0000-000000000003';
set local role authenticated;
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'same session loses access after approval revocation');

select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select private.catalogue_test_assert(
  (select count(*) = 5 from public.product_prices
   where product_id::text like '30000000-0000-0000-0000-%'),
  'active staff can manage all fixture prices');
do $$
declare affected integer;
begin
  update public.product_prices set amount_paise = 56789
  where product_id = '30000000-0000-0000-0000-000000000001';
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 1, 'staff can update prices');
  update public.staff_members set role = 'owner' where user_id = auth.uid();
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'staff cannot promote themselves');
end;
$$;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
do $$
declare affected integer;
begin
  update public.staff_members set active = false
  where user_id = '10000000-0000-0000-0000-000000000002';
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 1, 'owner can suspend staff');
end;
$$;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'suspended staff lose price access');

reset role;
rollback;
-- A successful run reaches ROLLBACK without any assertion or permission errors.