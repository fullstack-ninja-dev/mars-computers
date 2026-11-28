-- Run as postgres against a disposable Supabase development database.
-- Apply all three catalogue migrations first. Configure the runner to stop on errors.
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
('10000000-0000-0000-0000-000000000005', 'suspended@catalogue-test.invalid'),
('10000000-0000-0000-0000-000000000006', 'nonmember@catalogue-test.invalid');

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
    perform 1 from public.admin_audit_log;
    raise exception 'Anonymous audit SELECT unexpectedly succeeded';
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
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000006', true);
-- User-controlled metadata must never confer database membership or approval.
select set_config('request.jwt.claims',
  '{"sub":"10000000-0000-0000-0000-000000000006","role":"authenticated","user_metadata":{"role":"owner","approved":true,"active":true}}', true);
select private.catalogue_test_assert(
  not private.is_staff() and not private.is_owner() and not private.can_read_dealer_prices(),
  'forged user metadata does not confer privileges');
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'nonmember has no prices');
select private.catalogue_test_assert(
  (select count(*) = 0 from public.dealer_profiles), 'nonmember has no dealer profiles');
do $$
begin
  begin
    insert into public.dealer_profiles (user_id, business_name, approved, active)
    values (auth.uid(), 'Unauthorized self-registration', true, true);
    raise exception 'Nonmember dealer self-registration unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select set_config('request.jwt.claims', '{}', true);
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
  delete from public.product_prices
  where product_id = '30000000-0000-0000-0000-000000000001';
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot delete prices');
  delete from public.dealer_profiles where user_id = auth.uid();
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot delete their profile');
  delete from public.products where sku like 'RLS-TEST-%';
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'dealer cannot delete products');
  begin
    insert into public.categories (slug, name)
    values ('unauthorized-category', 'Unauthorized category');
    raise exception 'Dealer category INSERT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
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
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
reset role;
update public.product_prices set visibility = 'contact_for_price'
where product_id = '30000000-0000-0000-0000-000000000001';
set local role authenticated;
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'same session loses hidden product price');
reset role;
update public.product_prices set visibility = 'dealer_price'
where product_id = '30000000-0000-0000-0000-000000000001';
update public.products set status = 'archived' where sku = 'RLS-TEST-1';
set local role authenticated;
select private.catalogue_test_assert(
  (select count(*) = 0 from public.product_prices), 'same session loses archived product price');
reset role;
update public.products set status = 'published' where sku = 'RLS-TEST-1';
set local role authenticated;
select private.catalogue_test_assert(
  (select count(*) = 1 from public.product_prices), 'restored visibility returns eligible price');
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

do $$
declare affected integer;
begin
  update public.product_prices set amount_paise = 1;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'suspended staff cannot update prices');
  update public.dealer_profiles set approved = true;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'suspended staff cannot approve dealers');
  update public.store_settings set dealer_prices_enabled = false;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'suspended staff cannot change controls');
  begin
    insert into public.categories (slug, name)
    values ('suspended-category', 'Suspended category');
    raise exception 'Suspended staff category INSERT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Confirm denied mutations did not change authoritative fixture state.
reset role;
select private.catalogue_test_assert(
  (select amount_paise = 56789 from public.product_prices
   where product_id = '30000000-0000-0000-0000-000000000001'),
  'only the authorized staff price update persisted inside the transaction');
select private.catalogue_test_assert(
  (select count(*) = 5 from public.products where sku like 'RLS-TEST-%'),
  'denied product deletes preserved fixtures');
select private.catalogue_test_assert(
  not exists (select 1 from public.dealer_profiles
    where user_id = '10000000-0000-0000-0000-000000000006'),
  'denied self-registration did not create a profile');
select private.catalogue_test_assert(
  (select not approved from public.dealer_profiles
   where user_id = '10000000-0000-0000-0000-000000000003'),
  'suspended staff did not restore dealer approval');
-- Audit records contain field names only and reflect the initiating identity.
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
set local role authenticated;
do $$
declare
  original_version timestamptz;
  next_version timestamptz;
  affected integer;
begin
  select updated_at into original_version from public.products where sku = 'RLS-TEST-1';
  update public.products set availability = 'limited_stock'
    where sku = 'RLS-TEST-1' and updated_at = original_version;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 1, 'current version permits owner edit');
  select updated_at into next_version from public.products where sku = 'RLS-TEST-1';
  perform private.catalogue_test_assert(next_version > original_version,
    'row version advances within the same transaction');
  update public.products set availability = 'out_of_stock'
    where sku = 'RLS-TEST-1' and updated_at = original_version;
  get diagnostics affected = row_count;
  perform private.catalogue_test_assert(affected = 0, 'stale version cannot overwrite owner edit');
  update public.products set availability = 'limited_stock'
    where sku = 'RLS-TEST-1' and updated_at = next_version;
  perform private.catalogue_test_assert(
    (select updated_at > next_version from public.products where sku = 'RLS-TEST-1'),
    'even no-op updates advance the version');
end;
$$;
select private.catalogue_test_assert(
  exists (select 1 from public.admin_audit_log
    where product_id = '30000000-0000-0000-0000-000000000001'
      and actor_id = auth.uid() and action = 'update'
      and changed_fields = array['availability']),
  'owner sees field-name-only audit record with authoritative actor');
do $$
begin
  begin
    insert into public.admin_audit_log (actor_id, product_id, action, changed_fields)
    values (auth.uid(), '30000000-0000-0000-0000-000000000001', 'update', array['forged']);
    raise exception 'Owner audit INSERT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.admin_audit_log;
    raise exception 'Owner audit DELETE unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.admin_audit_log set changed_fields = array['forged'];
    raise exception 'Owner audit UPDATE unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Reactivate staff solely to test the non-owner audit read boundary.
reset role;
update public.staff_members set active = true
where user_id = '10000000-0000-0000-0000-000000000002';
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select private.catalogue_test_assert(
  (select count(*) = 0 from public.admin_audit_log), 'active non-owner staff cannot read audits');
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select private.catalogue_test_assert(
  (select count(*) = 0 from public.admin_audit_log), 'dealer cannot read audits');

-- Exercise retention using synthetic audit records; everything remains rollback-only.
reset role;
insert into public.admin_audit_log (action, changed_fields, created_at)
values ('insert', array['record'], now() - interval '91 days');
insert into public.admin_audit_log (action, changed_fields)
select 'insert', array['record'] from generate_series(1, 10001);
update public.products set availability = 'enquire' where sku = 'RLS-TEST-1';
select private.catalogue_test_assert(
  (select count(*) <= 10000 from public.admin_audit_log), 'audit retention caps rows after changes');
select private.catalogue_test_assert(
  not exists (select 1 from public.admin_audit_log where created_at < now() - interval '90 days'),
  'audit retention removes expired records after changes');
rollback;
-- A successful run reaches ROLLBACK without any assertion or permission errors.