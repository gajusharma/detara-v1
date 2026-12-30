-- Additive migration; never reset existing orders, products, accounts or ERP records.
create table if not exists public.erp_documents(path text primary key, doc jsonb not null, updated timestamptz not null default now());
create table if not exists public.erp_files(path text primary key, bytes bytea not null, content_type text not null);
alter table public.erp_documents enable row level security;
alter table public.erp_files enable row level security;
revoke all on public.erp_documents,public.erp_files from public,anon,authenticated;
alter table public.products add column if not exists erp_listing jsonb;
alter table public.orders add column if not exists erp_id text unique;
alter table public.orders add column if not exists erp_manual boolean not null default false;
create or replace function checkout(token uuid,contact jsonb,basket jsonb,payment text) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare line jsonb; p products%rowtype; amount int:=0; snap jsonb:='[]'; q int; variant jsonb; unit_price int;
begin
if auth.uid() is null or token is null then raise exception 'Sign in required'; end if;
perform pg_advisory_xact_lock(hashtext('detara-erp-v1'));
perform pg_advisory_xact_lock(hashtext(token::text));
if exists(select from orders where id=token and owner_id=auth.uid()) then return token; end if;
if payment is null or payment not in ('Bank transfer','Concierge','Card') or coalesce(jsonb_array_length(basket),0) not between 1 and 30 or coalesce(length(trim(contact->>'address')),0)<5 or coalesce(length(trim(contact->>'name')),0)<2 or coalesce(contact->>'email','') not like '%_@_%._%' or length(contact::text)>1500 then raise exception 'Check delivery details and bag'; end if;
for line in select value from jsonb_array_elements(basket) order by value->>'id' loop
select * into p from products where id=line->>'id' and active for update;
q:=(line->>'qty')::int;
if not found or q is null or q not between 1 and 10 or p.stock<q then raise exception 'Stock changed. Refresh and check your bag.'; end if;
if p.erp_listing is not null then
select v into variant from jsonb_array_elements(p.erp_listing->'variants') v
where v->>'metal'=line->>'metal' and v->>'size'=line->>'size'
and coalesce(v->>'origin','')=coalesce(line->>'origin','')
and coalesce(v->>'carat','')=coalesce(line->>'carat','') limit 1;
if variant is null then raise exception 'Invalid product configuration'; end if;
unit_price=(variant->>'price')::int;
else
unit_price=p.price;
if coalesce(line->>'metal','') !~ '^(14|18)K (yellow|white|rose) gold$' or coalesce(line->>'size','') !~ (case p.category when 'Rings' then '^[H-T]$' when 'Bracelets' then '^1[5-9] cm$' else '^One size$' end) then raise exception 'Check size and metal'; end if;
if p.id in ('ring','eternity') and (coalesce(line->>'origin','') not in ('Lab-grown','Natural') or coalesce(line->>'carat','') not in ('1.00 ct','0.50 ct','0.75 ct','1.50 ct','0.25 ct','0.70 ct','2.00 ct')) then raise exception 'Invalid diamond'; end if;
end if;
if unit_price is distinct from (line->>'price')::int then raise exception 'Price changed. Refresh and check your bag.'; end if;
update products set stock=stock-q where id=p.id;
amount:=amount+unit_price*q;
snap:=snap||jsonb_build_object('id',p.id,'name',p.name,'price',unit_price,'qty',q,'origin',line->>'origin','carat',line->>'carat','size',line->>'size','metal',line->>'metal');
end loop;
insert into orders(id,customer,items,total,method,status) values(token,contact,snap,amount,payment,'Awaiting payment');
update saved set bag='[]' where owner_id=auth.uid();
return token;
end $$;

revoke execute on function checkout(uuid,jsonb,jsonb,text) from public,anon;
grant execute on function checkout(uuid,jsonb,jsonb,text) to authenticated;
