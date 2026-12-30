create table public.erp_records (
 id uuid primary key, kind text not null, order_id uuid references public.orders, vendor_id uuid references public.erp_records,
 fields jsonb not null, stage text not null, due date, revision int not null default 1, updated timestamptz not null default now());
create table public.erp_events (
 id bigint generated always as identity primary key, record_id uuid not null references public.erp_records, actor uuid not null, snapshot jsonb not null, created timestamptz default now());
alter table public.erp_records enable row level security;
alter table public.erp_events enable row level security;
revoke all on public.erp_records,public.erp_events from public,anon,authenticated;
grant select on public.erp_records,public.erp_events to authenticated;
create policy staff_read on public.erp_records for select to authenticated using(public.is_staff());
create policy staff_history on public.erp_events for select to authenticated using(public.is_staff());
create index erp_orders on public.erp_records(order_id,kind);
create unique index erp_unique on public.erp_records(kind,lower(trim(fields->>0))) where kind in ('Diamonds','Certificates','Vendor invoices','Credits');
create unique index erp_job on public.erp_records(order_id,kind) where kind in ('Production','Shipping','QC','CAD');
alter table public.orders add column milestone text, add column tracking text;
create function public.erp_save(rid uuid, module text, vals jsonb, target text, rev integer, job uuid, supplier uuid, deadline date) returns public.erp_records language plpgsql security definer set search_path=public,pg_temp as $$
declare config jsonb:=$cfg${
"Vendors":["Active|Paused","Vendor name","Speciality","Email","Currency:GBP,INR,USD,EUR"],
"CAD":["Assigned|In review|Revision,Approved","Designer","Revision number","Design reference"],
"Procurement":["Requested|Quoted|Approved|Ordered|Received","Requirement","Supplier quote reference","Amount GBP"],
"Materials":["Issued|Returned|Reconciled","Material","Ownership:DETARA,Vendor","Weight g","Issue reference"],
"Production":["Scheduled|Casting|Setting|Polishing|Finished","Workshop","Route:Single manufacturer,Split vendors"],
"QC":["Inspection|Rework,Passed","Inspector","Check report","Dimensions:Verified,Failed","Setting:Verified,Failed","Finish:Verified,Failed"],
"Certificates":["Pending|Verified","Report number","Laboratory:IGI,GIA,Other","Stone ID"],
"Hallmarking":["Submitted|Hallmarked","Assay office","Sponsor mark","Weight g"],
"Diamonds":["Available|Allocated|Set","Stone serial","Origin:Natural,Lab-grown","Carat","Grade"],
"Metal ledger":["Recorded","Metal","Movement:Received,Issued,Returned,Loss","Weight g","Reference"],
"Vendor invoices":["Outstanding|Settled","Invoice number","Amount GBP"],
"Costs":["Recorded","Cost item","Type:Metal,Diamond,Labour,Shipping,Customs,Other","Amount GBP"],
"Shipping":["Packing|Shipped|Delivered","Carrier","Tracking number","Packaging:Checked","Address:Confirmed"],
"Customs":["Draft|Submitted|Cleared","Declaration","HS code","Destination","Terms:DDP,DAP","Amount GBP"],
"After-sales":["Opened|In progress|Resolved","Subject","Service:Repair,Resize,Warranty","Customer instructions"],
"Returns":["Requested|Accepted,Declined|Received|Closed","Reason","Resolution:Replacement,Refund,Buyback","Case reference"],
"Leads":["New|Contacted|Won,Lost","Client name","Email","Interest"],
"Proposals":["Draft|Sent|Accepted,Declined","Proposal","Email","Amount GBP"],
"Contacts":["Active|Archived","Name","Email","Phone","Address"],
"Partners":["Active|Paused","Partner name","Email","Commission percent"],
"Rate card":["Draft|Active|Retired","Rate name","Unit:Gram,Carat,Piece","Amount GBP"],
"Announcements":["Draft|Published|Archived","Message"],
"VIP clients":["Active|Archived","Client name","Email","Tier:Silver,Gold,Platinum,Diamond"],
"Credits":["Recorded","Reference","Email","Movement:Issue,Redeem","Amount GBP"]
}
$cfg$; def jsonb:=config->module; r erp_records; o orders; stages text[]; idx integer; k int; label text; val text; spec text; balance numeric; 
begin
if not is_staff() then raise exception 'Staff only'; end if;
if def is null or rid is null or rev is null or target is null or vals is null or jsonb_typeof(vals)<>'array' or jsonb_array_length(vals)<>jsonb_array_length(def) or length(vals::text)>5000 then raise exception 'Invalid record'; end if;
for k in 1..jsonb_array_length(def)-1 loop
spec:=def->>k;label:=split_part(spec,':',1);val:=trim(vals->>(k-1));
if coalesce(val,'')='' or jsonb_typeof(vals->(k-1))<>'string' or (position(':' in spec)>0 and not val=any(string_to_array(split_part(spec,':',2),','))) then raise exception 'Check %',label; end if;
if label in ('Amount GBP','Weight g','Carat','Commission percent','Revision number') then
if val !~ '^[0-9]{1,9}([.][0-9]{1,3})?$' or val::numeric<=0 or (label='Amount GBP' and scale(val::numeric)>2) or (label='Commission percent' and val::numeric>100) then raise exception 'Check %',label; end if;
end if;
if label='Email' and val not like '%_@_%._%' then raise exception 'Invalid email';end if;
end loop;
if module in ('CAD','Production','QC','Shipping','Materials','Certificates','Hallmarking','After-sales','Returns','Costs','Customs') and job is null then raise exception 'Choose order';end if;
if module in ('Procurement','Vendor invoices','Materials') and supplier is null then raise exception 'Choose vendor';end if;
if supplier is not null and not exists(select from erp_records where id=supplier and kind='Vendors' and stage='Active') then raise exception 'Choose an active vendor';end if;
if job is not null then
select * into strict o from orders where id=job for update;
if o.status in ('Cancelled','Expired') then raise exception 'Order cancelled';end if;
if module in ('CAD','QC','Production','Shipping') and o.status='Awaiting payment' then raise exception 'Confirm payment first';end if;
end if;
stages:=string_to_array(def->>0,'|');
if rev=0 then
if target<>stages[1] then raise exception 'Invalid initial stage';end if;
else
select * into strict r from erp_records where id=rid for update;
if r.revision<>rev or r.kind<>module or (r.order_id is distinct from job and not (module='Diamonds' and r.order_id is null)) or r.vendor_id is distinct from supplier then raise exception 'Record changed. Refresh before saving.';end if;
select ord into idx from unnest(stages) with ordinality as s(item,ord) where r.stage=any(string_to_array(item,','));
if r.stage in ('Revision','Rework') then idx:=case r.stage when 'Revision' then 1 else 0 end;end if;
if r.stage in ('Declined','Lost') or idx>=array_length(stages,1) or not coalesce(target=any(string_to_array(stages[idx+1],',')),false) then raise exception 'Invalid transition';end if;
end if;
if rev>0 and module in ('Credits','Metal ledger','Costs') then raise exception 'Immutable entry';end if;
if rev>0 and module in ('Vendor invoices','Diamonds','Certificates','Announcements') and vals->>0 is distinct from r.fields->>0 then raise exception 'Cannot change identifier';end if;
if module='Diamonds' and target='Allocated' and job is null then raise exception 'Choose an order before allocating';end if;
if module='QC' and target='Passed' and (vals->>2<>'Verified' or vals->>3<>'Verified' or vals->>4<>'Verified') then raise exception 'Complete all QC checks';end if;
if module='Production' and target='Casting' and exists(select from erp_records where order_id=job and kind='CAD' and stage<>'Approved') then raise exception 'Approve CAD before casting';end if;
if module='QC' and target='Passed' and not exists(select from erp_records where order_id=job and kind='Production' and stage='Finished') then raise exception 'Complete production first';end if;
if module='Credits' then
perform pg_advisory_xact_lock(hashtext(lower(vals->>1)));
select coalesce(sum((fields->>3)::numeric*case fields->>2 when 'Issue' then 1 else -1 end),0) into balance from erp_records where kind='Credits' and lower(fields->>1)=lower(vals->>1);
if vals->>2='Redeem' and (vals->>3)::numeric>balance then raise exception 'Insufficient credit';end if;
end if;
if module='Shipping' and target in ('Shipped','Delivered') then
if target='Shipped' and (not exists(select from erp_records where order_id=job and kind='QC' and stage='Passed') or exists(select from erp_records where order_id=job and kind in ('Certificates','Hallmarking','Customs','CAD') and stage not in ('Verified','Hallmarked','Cleared','Approved'))) then raise exception 'Pass QC and clear outstanding checks first';end if;
perform erp_move(job,target,null);
update orders set tracking=vals->>0||' · '||(vals->>1),milestone=target where id=job;
elsif module in ('CAD','Production','QC') and o.status='Paid (test)' then
update orders set milestone=case module when 'CAD' then 'Design preparation' when 'Production' then 'In production' else case when target='Passed' then 'Ready for dispatch' else 'Quality checks' end end where id=job;
end if;
if rev=0 then insert into erp_records(id,kind,order_id,vendor_id,fields,stage,due) values(rid,module,job,supplier,vals,target,deadline) returning * into r;
else update erp_records set order_id=job,stage=target,fields=vals,due=deadline,revision=revision+1,updated=clock_timestamp() where id=rid returning * into r;end if;
insert into erp_events(record_id,actor,snapshot) values(r.id,auth.uid(),to_jsonb(r));
return r;
end $$;
alter function public.change_order(uuid,text,text) rename to erp_move;
revoke execute on function public.erp_move(uuid,text,text) from public,anon,authenticated;
create function public.change_order(token uuid,action text,ref text default null) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
if not is_staff() or action not in ('Cancel','Paid') then raise exception 'Use shipping for dispatch and delivery';end if;
perform erp_move(token,action,ref);
end $$;
create function public.erp_manual(token uuid,contact jsonb,basket jsonb,payment text) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare before_bag jsonb;
begin
if not is_staff() then raise exception 'Staff only';end if;
select bag into before_bag from saved where owner_id=auth.uid() for update;
perform checkout(token,contact,basket,payment);
update saved set bag=before_bag where owner_id=auth.uid() and before_bag is not null;
update orders set owner_id=null where id=token and owner_id=auth.uid();
return token;
end $$;
create function public.live_announcement() returns text language sql stable security definer set search_path=public,pg_temp as $$select fields->>0 from erp_records where kind='Announcements' and stage='Published' order by updated desc limit 1$$;
revoke execute on function public.erp_save(uuid,text,jsonb,text,int,uuid,uuid,date),public.change_order(uuid,text,text),public.erp_manual(uuid,jsonb,jsonb,text) from public,anon;
grant execute on function public.erp_save(uuid,text,jsonb,text,int,uuid,uuid,date),public.change_order(uuid,text,text),public.erp_manual(uuid,jsonb,jsonb,text) to authenticated;
grant execute on function public.live_announcement() to authenticated,anon;
