import { randomUUID } from 'node:crypto';
import { db } from './store.mjs';
const cats={Rings:'Engagement Rings',Earrings:'Diamond Jewellery — Earrings',Necklaces:'Diamond Jewellery — Necklaces & Pendants',Bracelets:'Diamond Jewellery — Bracelets & Bangles'};
const uk=[...'HIJKLMNOPQRST'];
const metals=['14K Yellow Gold','14K White Gold','14K Rose Gold','18K Yellow Gold','18K White Gold','18K Rose Gold'];
const stageMap={'Awaiting payment':0,'Paid (test)':0,'Paid':0,'In production':1,'Shipped':5,'Delivered':6,'Cancelled':0,'Expired':0};
const paidStatus=s=>['Paid (test)','Paid','In production','Shipped','Delivered'].includes(s);
const metalLabel=s=>String(s).replace(/Gold|Yellow|White|Rose/g,m=>m.toLowerCase());
const originLabel=s=>/^lab/i.test(s)?'Lab-grown':s;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const publicImage=s=>/^\/api\/(?:erp\/)?files\/[A-Za-z0-9-]+$/.test(s)?'/api/erp-media/'+s.split('/').pop():/^https:\/\//i.test(s)||/^\/updated\/[\w-]+\.webp$/.test(s)?s:null;
function category(p){
 if(/earring/i.test(p.category+' '+p.jewelleryType))return 'Earrings';
 if(/necklace|pendant/i.test(p.category+' '+p.jewelleryType))return 'Necklaces';
 if(/bracelet|bangle/i.test(p.category+' '+p.jewelleryType))return 'Bracelets';
 if(/ring|band/i.test(p.category+' '+p.jewelleryType))return 'Rings';
 return 'All jewellery';
}
function imported(p){
 return {id:p.id,sku:p.id,webId:p.id,legacyListing:true,name:p.name,title:p.name,slug:p.id,category:cats[p.category]||p.category,jewelleryType:p.category,pricingMode:['ring','eternity'].includes(p.id)?'Centre Diamond':'Plain Metal',setting:'Classic Solitaire',shape:'—',metals:[...metals],origins:['ring','eternity'].includes(p.id)?['Natural','Lab-Grown']:[],caratSteps:['ring','eternity'].includes(p.id)?[0.25,0.5,0.7,0.75,1,1.5,2]:[],baseWeight:0,melee:0,meleeMm:0,manualPrice:p.price,stock:p.stock,status:p.active?'Live':'Draft',images:['/updated/'+p.id+'.webp'],imageUrl:'/updated/'+p.id+'.webp',primaryImage:'/updated/'+p.id+'.webp',videos:[],ringSizes:uk.map((x,i)=>'US '+(4+i/2)+' / UK '+x),description:'',shortDescription:'',collection:'Core',tags:[]};
}
export async function pullShared(state,{createCustomer,createOrder,refreshOrderStatus}){
 const tx=db(); let changed=false;
 // Lock product and order rows for the entire transaction; website checkout uses same rows.
 const products=await tx`select * from products order by id for update`;
 for(const p of products){
  let x=state.products.find(x=>(x.webId||x.id)===p.id);
  if(!x && !p.erp_listing && !p.active)continue;
  if(!x){x=imported(p);state.products.push(x);changed=true;}
  else if(x.stock!==p.stock){x.stock=p.stock;changed=true;}
 }
 const rows=await tx`select * from orders order by created for update`;
 for(const row of rows){
  let o=state.orders.find(o=>o.webId===row.id||o.id===row.erp_id);
  if(!o){
   const contact=row.customer||{}, lines=row.items||[], first=lines[0]||{};
   const existing=state.customers.find(c=>c.webOwnerId&&c.webOwnerId===row.owner_id)||state.customers.find(c=>contact.email&&String(c.email).toLowerCase()===String(contact.email).toLowerCase());
   const c=existing||createCustomer(state,{name:contact.name,email:contact.email,phone:contact.phone,address:contact.address,source:'Website',force:true}).customer;
   if(row.owner_id)c.webOwnerId=row.owner_id;
   const p=state.products.find(p=>(p.webId||p.id)===first.id);
   o=createOrder(state,{customerId:c.id,productId:p?.id,productTitle:lines.map(l=>l.name+' × '+l.qty).join('; '),source:'Website',setting:p?.setting,shape:p?.shape,origin:first.origin,carat:parseFloat(first.carat)||0,metal:first.metal,size:uk.includes(first.size)?4+uk.indexOf(first.size)/2:undefined,paymentMethod:row.method,notes:'Website order '+row.id+' · '+lines.map(l=>l.name+' × '+l.qty+' · '+(l.metal||'')+' · '+(l.size||'')).join('; ')});
   o.webId=row.id;o.items=lines;o.price=row.total;o.total=row.total;o.priceBreak=null;o.estCost=0;o.actCost=0;o.actualCost=0;
   o.createdAt=new Date(row.created).toISOString();o.orderDate=o.createdAt.slice(0,10);o.paymentMethod=row.method;
   o.webOwnerId=row.owner_id;o.webSource=true;
   await tx`update orders set erp_id=${o.id} where id=${row.id}`;
   changed=true;
  }
  if(o.webStatus!==row.status||o.webReference!==row.reference||o.webTracking!==row.tracking){
   if(paidStatus(row.status))o.paid=row.total;
   else if(['Cancelled','Expired'].includes(row.status))o.cancelled=true;
   o.stage=Math.max(o.stage||0,stageMap[row.status]||0);
   refreshOrderStatus(o);
   if(o.cancelled)o.status=row.status;
   o.webStatus=row.status;o.webReference=row.reference;o.webTracking=row.tracking;
   changed=true;
  }
 }
 // Existing website enquiries are the original source, not sample leads.
 const enquiries=await tx`select * from enquiries order by created`;
 for(const e of enquiries){
  let l=state.leads.find(l=>l.webId===e.id);
  if(!l){const d=e.details||{};l={id:'WEB-'+e.id,webId:e.id,name:d.name||d.email||'Website enquiry',email:d.email||'',phone:d.phone||'',source:'Website',type:d.type||d.kind||'Enquiry',message:d.message||JSON.stringify(d),notes:JSON.stringify(d),status:e.done?'Converted':'New',date:new Date(e.created).toISOString().slice(0,10),createdAt:e.created};state.leads.push(l);changed=true;}
 }
 return changed;
}
function listing(p,state,priceProduct){
 const cat=category(p);
 const sizes=cat==='Rings'?(p.ringSizes||[]).map(s=>/UK\s+([H-T])\b/i.exec(String(s))?.[1]).filter(Boolean):cat==='Bracelets'?['15 cm','16 cm','17 cm','18 cm','19 cm']:['One size'];
 const ms=p.metals||[], os=p.pricingMode==='Plain Metal'||p.pricingMode==='Personalised'?['']:(p.origins?.length?p.origins:['']), cs=os[0]?(p.caratSteps?.length?p.caratSteps:[0]):[0];
 const variants=[];
 for(const m of ms)for(const origin of os)for(const carat of cs)for(const size of sizes){
  const total=p.manualPrice>0?Math.round(p.manualPrice):priceProduct(p,{metal:m,origin,carat,size:cat==='Rings'?4+uk.indexOf(size)/2:5},state.rate).total;
  if(total>0)variants.push({metal:metalLabel(m),origin:originLabel(origin),carat:carat?Number(carat).toFixed(2)+' ct':'',size,price:total});
 }
 return {sku:p.sku,description:p.shortDescription||p.description||'',fullDescription:p.description||'',collection:p.collection||'',shape:p.shape||'',qualityColour:p.qualityColour||'',clarity:p.clarity||'',cut:p.cut||'',certificate:p.certificate||'',warranty:p.warranty||'',returnsNote:p.returnsNote||'',deliveryDays:p.deliveryDays||null,slug:p.slug||'',featured:!!p.featured,seoTitle:p.seoTitle||'',seoDescription:p.seoDescription||'',images:(p.images||[]).map(publicImage).filter(Boolean),videos:(p.videos||[]).map(v=>({type:v.type,src:publicImage(v.src)})).filter(v=>v.src&&v.type==='file'),metals:ms.map(metalLabel),origin:os.map(originLabel),carats:cs.filter(Boolean).map(n=>Number(n).toFixed(2)+' ct'),sizes,variants,legacy:!!p.legacyListing};
}
export async function pushShared(state,{priceProduct}){
 const tx=db();
 const all=await tx`select * from products for update`;
 const known=new Map(all.map(x=>[x.id,x]));
 for(const p of state.products||[]){
  const id=p.webId||p.id, old=known.get(id);
  // Unmodified imported SKUs retain the legacy checkout contract.
  const l=listing(p,state,priceProduct);
  const price=Math.round(p.manualPrice||Math.min(...l.variants.map(v=>v.price)));
  const cat=category(p),active=p.status==='Live'&&!p.archived;
  if(!Number.isFinite(price)||price<=0){if(active)throw Error('Live product requires a valid price');continue;}
  const publicListing=p.legacyListing&&!p.webConfigured?null:l;
  if(!old||old.name!==p.name||old.price!==price||old.active!==active||old.stock!==(p.stock||0)||old.category!==cat||!same(old.erp_listing,publicListing)){
   await tx`insert into products(id,name,category,price,stock,active,erp_listing) values(${id},${p.name},${cat},${price},${Math.max(0,p.stock||0)},${active},${publicListing?tx.json(publicListing):null}) on conflict(id) do update set name=excluded.name,category=excluded.category,price=excluded.price,stock=excluded.stock,active=excluded.active,erp_listing=excluded.erp_listing`;
  }
  p.webId=id;known.delete(id);
 }
 // A deleted or archived catalogue product must not remove historical order snapshots.
 for(const [id,p] of known)if(p.active)await tx`update products set active=false where id=${id}`;
 for(const o of state.orders||[]){
  if(!o.webId){
   const c=state.customers.find(c=>c.id===o.customerId);if(!c)continue;
   const owner=c.webOwnerId||null;
   const p=state.products.find(p=>p.id===o.productId);
   const id=randomUUID();
   const lines=[{id:p?.webId||p?.id||'custom',name:o.productTitle||p?.name||o.setting,qty:1,price:o.price,metal:o.metal,size:o.ukSize||String(o.size),origin:o.origin,carat:o.carat+' ct'}];
   const method=o.paymentMethod||'Concierge';
   await tx`insert into orders(id,owner_id,customer,items,total,method,status,erp_id,erp_manual) values(${id},${owner},${tx.json({name:c.name,email:c.email,address:c.address||''})},${tx.json(lines)},${o.price},${method},'Awaiting payment',${o.id},true)`;
   o.webId=id;o.webStatus='Awaiting payment';o.items=lines;
  }
  const row=(await tx`select * from orders where id=${o.webId} for update`)[0];if(!row)continue;
  if(['Cancelled','Expired'].includes(row.status))continue;
  const ship=(state.shipments||[]).find(sh=>sh.orderId===o.id);
  let status=row.status,ref=row.reference;
  const payment=(state.payments||[]).find(p=>p.orderId===o.id&&p.status==='Completed');
  if(o.paid>=row.total && row.total>0 && !paidStatus(status)){
   if(row.method==='Card')throw Error('Card payments must be confirmed by Stripe, not ERP.');
   status='Paid (test)';ref=payment?.reference||o.webReference||'ERP-'+o.id;
  }
  if(paidStatus(status)){
   if(o.stage>=6)status='Delivered';
   else if(ship?.status==='Dispatched'||ship?.trackingStatus==='Dispatched')status='Shipped';
   else if(o.stage>=1&&!['Shipped','Delivered'].includes(status))status='In production';
  }
  const tracking=ship?.trackingNo||ship?.trackingNumber||row.tracking;
  if(status!==row.status||ref!==row.reference||tracking!==row.tracking||row.milestone!==o.stageName)await tx`update orders set status=${status},reference=${ref},tracking=${tracking||null},milestone=${o.stageName||null} where id=${row.id}`;
  o.webStatus=status;o.webReference=ref;o.webTracking=tracking;
 }
 for(const l of state.leads||[])if(l.webId)await tx`update enquiries set done=${['Converted','Closed','Resolved'].includes(l.status)} where id=${l.webId}`;
}
