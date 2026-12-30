begin;
create table products(id text primary key,name text not null,category text not null,price int check(price>0) not null,stock int check(stock>=0) not null,active boolean default true);
insert into products(id,name,category,price,stock) values
('ring','Kiss Oval Ring','Rings',1290,8),('alba','Alba Pavé Hoops','Earrings',980,5),('pendant','Sola Pendant','Necklaces',790,7),('tennis','Lumière Tennis Bracelet','Bracelets',2450,10),('elan','Élan Diamond Drops','Earrings',1480,4),('lune','Lune Huggies','Earrings',460,9),('nora','Nora Studs','Earrings',690,3),('halo','Halo Hoops','Earrings',890,6),('eternity','Kiss Eternity Ring','Rings',1490,5),('dome','Forma Dome Ring','Rings',890,7),('chain','Link Bracelet','Bracelets',950,3),('fleur','Fleur Pendant','Necklaces',1190,4);
insert into products(id,name,category,price,stock) values ('kiss_drop','Kiss Drop Earrings','Earrings',1890,8),('cuff','Arc Cuff','Bracelets',2200,7),('stud','Lyra Studs','Earrings',680,6),('signet','Nord Signet Ring','Rings',1590,4),('astrid','Astrid Studs','Earrings',2250,5) on conflict do nothing;
create table staff(uid uuid primary key references auth.users);
create table orders(id uuid primary key,owner_id uuid default auth.uid() references auth.users,created timestamptz default now(),customer jsonb,items jsonb,total int,method text,status text,reference text unique);
create table enquiries(id uuid primary key default gen_random_uuid(),created timestamptz default now(),details jsonb not null,done boolean default false);
create table saved(owner_id uuid primary key default auth.uid() references auth.users,hearts text[],bag jsonb);
create function is_staff() returns boolean language sql stable security definer set search_path=public,pg_temp as $$ select exists(select from staff where uid=auth.uid()) $$;
alter table products enable row level security;
alter table orders enable row level security;
alter table staff enable row level security;
alter table enquiries enable row level security;
alter table saved enable row level security;
revoke all on products,orders,staff,enquiries,saved from public,anon,authenticated;
grant select on products to anon,authenticated;
grant update(price,stock,active) on products to authenticated;
grant select on orders,enquiries to authenticated;
grant update(done) on enquiries to authenticated;
grant insert(details) on enquiries to anon,authenticated;
grant select,insert,update on saved to authenticated;
create policy visible on products for select using(active or is_staff());
create policy manage on products for update using(is_staff());
create policy mine on orders for select using(owner_id=auth.uid() or is_staff());
create policy own on saved using(owner_id=auth.uid());
create policy contact on enquiries for insert with check(jsonb_typeof(details)='object' and length(details::text) between 10 and 5000);
create policy inbox on enquiries for select using(is_staff());
create policy resolve on enquiries for update using(is_staff());
create function checkout(token uuid,contact jsonb,basket jsonb,payment text) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare line jsonb; p products%rowtype; amount int:=0; snap jsonb:='[]'; q int;
begin
if auth.uid() is null or token is null then raise exception 'Sign in required'; end if;
perform pg_advisory_xact_lock(hashtext(token::text));
if exists(select from orders where id=token and owner_id=auth.uid()) then return token; end if;
if payment is null or payment not in ('Bank transfer','Concierge') or coalesce(jsonb_array_length(basket),0) not between 1 and 30 or coalesce(length(trim(contact->>'address')),0)<5 or coalesce(length(trim(contact->>'name')),0)<2 or coalesce(contact->>'email','') not like '%_@_%._%' or length(contact::text)>1500 then raise exception 'Check delivery details and bag'; end if;
for line in select value from jsonb_array_elements(basket) order by value->>'id' loop
select * into p from products where id=line->>'id' and active for update;
q:=(line->>'qty')::int;
if not found or q is null or q not between 1 and 10 or p.stock<q or p.price is distinct from (line->>'price')::int then raise exception 'Stock or price changed. Refresh and check your bag.'; end if;
if coalesce(line->>'metal','') !~ '^(14|18)K (yellow|white|rose) gold$' or coalesce(line->>'size','') !~ (case p.category when 'Rings' then '^[H-T]$' when 'Bracelets' then '^1[5-9] cm$' else '^One size$' end) then raise exception 'Check size and metal'; end if;
if p.id in ('ring','eternity') and (coalesce(line->>'origin','') not in ('Lab-grown','Natural') or coalesce(line->>'carat','') not in ('1.00 ct','0.50 ct','0.75 ct','1.50 ct','0.25 ct','0.70 ct','2.00 ct')) then raise exception 'Invalid diamond'; end if;
update products set stock=stock-q where id=p.id;
amount:=amount+p.price*q;
snap:=snap||jsonb_build_object('id',p.id,'name',p.name,'price',p.price,'qty',q,'origin',case when p.id in ('ring','eternity') then line->>'origin' end,'carat',case when p.id in ('ring','eternity') then line->>'carat' end,'size',line->>'size','metal',line->>'metal');
end loop;
insert into orders(id,customer,items,total,method,status) values(token,contact,snap,amount,payment,'Awaiting payment');
update saved set bag='[]' where owner_id=auth.uid();
return token;
end $$;
create function change_order(token uuid,action text,ref text default null) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare o orders%rowtype; i jsonb;
begin
if not is_staff() then raise exception 'Staff only'; end if;
select * into strict o from orders where id=token for update;
if action='Cancel' and o.method<>'Card' and o.status in ('Awaiting payment','Paid (test)') then
for i in select value from jsonb_array_elements(o.items) loop
update products set stock=stock+(i->>'qty')::int where id=i->>'id';
end loop;
update orders set status='Cancelled' where id=token;
elsif action='Paid' and o.method<>'Card' and o.status='Awaiting payment' and length(trim(ref)) between 3 and 80 then
update orders set status='Paid (test)',reference=trim(ref) where id=token;
elsif (action='Shipped' and o.status='Paid (test)') or (action='Delivered' and o.status='Shipped') then
update orders set status=action where id=token;
else raise exception 'Invalid status or reference'; end if;
end $$;
revoke execute on function checkout(uuid,jsonb,jsonb,text),change_order(uuid,text,text) from public,anon;
grant execute on function checkout(uuid,jsonb,jsonb,text),change_order(uuid,text,text) to authenticated;
commit;
