-- Apply after the foundation migration. No data is inserted or modified.
begin;

alter table public.products add column search_document tsvector
  generated always as (
    to_tsvector('simple', name || ' ' || brand || ' ' || model)
  ) stored;

drop index public.products_search_idx;
create index products_search_document_idx
  on public.products using gin (search_document);

commit;