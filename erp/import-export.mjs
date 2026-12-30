// CSV import/export — split from backend.mjs for deploy file size.
export function makeImportExport(deps){
const { ensureCosting, productBom, formatAddress, createCustomer, createOrder, createProduct, logEvent } = deps;
function parseCsv(text){
 const rows=[];let row=[],cell='',q=false;const src=String(text||'').replace(/^\uFEFF/,'');
 for(let i=0;i<src.length;i++){const c=src[i],n=src[i+1];
  if(q){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"')q=false;else cell+=c}
  else if(c==='"')q=true;else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell=''}
  else if(c!=='\r')cell+=c;}
 if(cell||row.length){row.push(cell);rows.push(row)}
 const clean=rows.filter(r=>r.some(x=>String(x).trim()));if(!clean.length)return{headers:[],records:[]};
 const headers=clean[0].map(h=>String(h).trim());
 return{headers,records:clean.slice(1).map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||'').trim()])))};
}
const csvCell=v=>{const x=Array.isArray(v)?v.join('|'):String(v??'');return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};
const toCsv=(heads,rows)=>[heads.join(','),...rows.map(r=>r.map(csvCell).join(','))].join('\n');
function bulkImport(state,body){
 const kind=body.kind||'products';const {records}=parseCsv(body.csv||'');
 if(!records.length)return{error:'No data rows found in the CSV. Download the template and add rows below the header.'};
 let created=0;const errors=[];
 records.slice(0,500).forEach((r,i)=>{
  try{
   if(kind==='products'){
    if(!r.name&&!r.title)throw new Error('name required');
    createProduct(state,{...r,name:r.name||r.title,images:r.images||r.imageUrl,tags:r.tags,countries:r.countries,ringSizes:r.ringSizes,personalisationFields:r.personalisationFields});created++;
   }else if(kind==='customers'){
    if(!r.name)throw new Error('name required');
    const res=createCustomer(state,{...r,force:true});if(res.customer)created++;else throw new Error('duplicate');
   }else if(kind==='orders'){
    createOrder(state,{...r,carat:Number(r.carat)||1,size:Number(r.size)||7,paid:Number(r.paid)||0});created++;
   }else throw new Error('unknown kind');
  }catch(e){errors.push(`Row ${i+2}: ${e.message}`)}
 });
 logEvent(state,`Bulk import ${kind}: ${created} created, ${errors.length} errors`,'import','Bulk import');
 return{created,errors,kind};
}
function exportData(state,kind){
 ensureCosting(state);
 if(kind==='products')return{filename:'detara-products.csv',csv:toCsv(['sku','name','slug','category','collection','setting','shape','pricingMode','metals','origins','caratSteps','baseWeight','melee','meleeMm','status','featured','stock','comparePrice','fromPrice','grossProfit','marginPct','imageUrl','tags','seoTitle','seoDescription','countries','deliveryDays'],state.products.map(p=>{const b=productBom(state,p);return[p.sku,p.name,p.slug||'',p.category,p.collection||'',p.setting,p.shape,p.pricingMode,p.metals,p.origins,p.caratSteps,p.baseWeight,p.melee,p.meleeMm,p.status,p.featured?'Yes':'No',p.stock||0,p.comparePrice||0,b.sellingPrice,b.grossProfit,b.marginPct,(p.images||[])[0]||p.imageUrl||'',p.tags||[],p.seoTitle||'',p.seoDescription||'',p.countries||['UK','Norway'],p.deliveryDays||28]}))};
 if(kind==='customers')return{filename:'detara-customers.csv',csv:toCsv(['id','name','email','phone','shippingLine1','shippingLine2','city','state','postalCode','country','billingSameAsShipping','billingLine1','billingLine2','billingCity','billingState','billingPostalCode','billingCountry','source','salesperson','tier','creditBalance','birthday','anniversary','notes'],state.customers.map(c=>{const s=c.shippingAddress||{},b=c.billingAddress||{};return[c.id,c.name,c.email,c.phone,s.line1||'',s.line2||'',s.city||c.city||'',s.state||'',s.postalCode||'',s.country||c.country||'',c.billingSameAsShipping!==false?'Yes':'No',b.line1||'',b.line2||'',b.city||'',b.state||'',b.postalCode||'',b.country||'',c.source,c.salesperson,c.tier,c.creditBalance||0,c.birthday||'',c.anniversary||'',c.notes||'']}))};
 if(kind==='buybacks')return{filename:'detara-buyback-report.csv',csv:toCsv(['record','customer','kind','metal','weight','customerGets','resaleMode','vendor','resaleValue','received','profitLoss','status','receiptStatus'],(state.buybacks||[]).map(b=>[b.id,b.customerName,b.kind,b.metal,b.weight,b.total,b.resaleMode||'',b.resaleParty||'',b.resaleValue||'',b.receivedAmount||'',b.profitLoss??'',b.status,b.receiptStatus||'']))};
 if(kind==='profit')return{filename:'detara-profit-report.csv',csv:toCsv(['order','customer','country','price','vatInside','vendorPaid','vendorBalance','netProfit','marginPct','routeModel','stage','status'],state.orders.map(o=>[o.id,o.customerName,o.country,o.price,o.costing?.vatInside||0,o.costing?.vendorPaid||0,o.costing?.vendorBalance||0,o.costing?.netProfit||0,o.costing?.marginPct||0,o.costing?.routeModel||o.routeModel||'A',o.stageName,o.status]))};
 return{filename:'detara-orders.csv',csv:toCsv(['order','customer','shippingAddress','country','source','setting','shape','origin','carat','metal','size','price','paid','balance','stage','status','deliveryDate'],state.orders.map(o=>[o.id,o.customerName,formatAddress(o.shippingAddress),o.country,o.source,o.setting,o.shape,o.origin,o.carat,o.metal,o.size,o.price,o.paid,o.balance,o.stageName,o.status,o.deliveryDate]))};
}


return { bulkImport, exportData };
}
