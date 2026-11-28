-- Review and test on a disposable database before applying.
begin;

-- now() is transaction-stable. Ensure every update advances the row version,
-- even during repeated updates in a single transaction or clock adjustments.
create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = greatest(clock_timestamp(), old.updated_at + interval '1 microsecond');
  return new;
end;
$$;
revoke all on function private.touch_updated_at() from public;

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  product_id uuid,
  action text not null check (action in ('insert', 'update', 'delete')),
  changed_fields text[] not null,
  created_at timestamptz not null default now()
);
create index admin_audit_created_idx on public.admin_audit_log(created_at);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;
create policy audit_owner_read on public.admin_audit_log
  for select to authenticated using ((select private.is_owner()));

-- Trigger-owned records contain field names only, never prices or descriptions.
create function private.audit_product_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  fields text[];
begin
  if TG_OP = 'UPDATE' then
    select array_agg(key order by key) into fields
    from jsonb_each(to_jsonb(new)) as entry(key, value)
    where key <> 'updated_at' and value is distinct from to_jsonb(old)->key;
    if fields is null then return new; end if;
  else
    fields := array['record'];
  end if;

  -- Serialize audit insertion/pruning to maintain a hard record cap.
  perform pg_advisory_xact_lock(611270003);
  insert into public.admin_audit_log(actor_id, product_id, action, changed_fields)
  values (auth.uid(), case when TG_OP = 'DELETE' then old.id else new.id end,
    lower(TG_OP), fields);
  delete from public.admin_audit_log
  where created_at < now() - interval '90 days';
  delete from public.admin_audit_log
  where id in (
    select id from public.admin_audit_log order by id desc offset 10000
  );
  if TG_OP = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function private.audit_product_change() from public;
create trigger products_audit after insert or update or delete on public.products
  for each row execute function private.audit_product_change();

commit;