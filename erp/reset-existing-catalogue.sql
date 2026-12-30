-- Owner-approved one-time reset of the old storefront catalogue.
-- Old product rows remain inactive so existing order snapshots and inventory history are safe.
begin;
select pg_advisory_xact_lock(hashtext('detara-erp-v1'));
do $$
begin
 if not exists(select 1 from public.erp_documents where path='migration/legacy-catalogue-reset-v1') then
   update public.products set active=false where erp_listing is null;
   update public.erp_documents set doc=jsonb_set(doc,'{products}',coalesce((select jsonb_agg(v) from jsonb_array_elements(doc->'products') v where coalesce((v->>'legacyListing')::boolean,false)=false),'[]'::jsonb)),updated=now()
   where path='detara-erp-demo/state-v2.json';
   insert into public.erp_documents(path,doc) values('migration/legacy-catalogue-reset-v1',jsonb_build_object('appliedAt',now()));
 end if;
end $$;
commit;
