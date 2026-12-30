insert into products(id,name,category,price,stock) values ('kiss_drop','Kiss Drop Earrings','Earrings',1890,8),('cuff','Arc Cuff','Bracelets',2200,7),('stud','Lyra Studs','Earrings',680,6),('signet','Nord Signet Ring','Rings',1590,4),('astrid','Astrid Studs','Earrings',2250,5) on conflict do nothing;
create or replace function checkout(token uuid,contact jsonb,basket jsonb,payment text) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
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
