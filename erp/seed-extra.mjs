// Production starts empty; original partner operations remain intact.
export function makeSeedExtra(){return {seedJewellery:()=>({}),seedStorefront:()=>{}};}
export function makePartners(deps){
 const {money,dateOffset,logEvent,priceProduct,createCustomer,createOrder,formatAddress,resolveAddresses}=deps;
 const QUOTE_OPEN=['Draft','Sent — Pending Admin Approval'];
 function vatRateFor(country){return /norway/i.test(String(country||''))?0.25:0.20}
 function commissionEstimate(total,country,pct){
  const vat=vatRateFor(country);
  return money((Number(total)||0)/(1+vat)*(Number(pct)||0)/100);
 }
 function buildItem(state,raw){
  const product=(state.products||[]).find(p=>p.id===raw.productId||p.sku===raw.productId);
  if(!product)throw new Error('Product not found: '+(raw.productId||''));
  if(product.archived)throw new Error(product.name+' is archived and cannot be quoted. Restore it first.');
  if(product.status!=='Live'&&!product.quotable)throw new Error(product.name+' is not live yet and cannot be quoted.');
  const metals=product.metals&&product.metals.length?product.metals:['18K White Gold'];
  const metal=metals.includes(raw.metal)?raw.metal:metals[0];
  const origins=product.origins&&product.origins.length?product.origins:[];
  let origin=raw.origin||origins[0]||'';
  if(origins.length&&!origins.includes(origin))origin=origins[0];
  const steps=(product.caratSteps||[]).map(Number).filter(n=>n>0);
  let carat=steps.length?Number(raw.carat):0;
  if(steps.length&&!steps.includes(carat))carat=steps.includes(1)?1:steps[0];
  let size=Number(raw.size)||7;
  size=Math.min(13,Math.max(3,Math.round(size*2)/2));
  const qty=Math.min(10,Math.max(1,Math.round(Number(raw.qty)||1)));
  const priced=priceProduct(product,{metal,origin,carat,size},state.rate);
  if(!(priced.total>0))throw new Error('Could not price '+product.name+' — check the rate card.');
  return {productId:product.id,sku:product.sku,name:product.name,category:product.category,
   setting:product.setting,shape:product.shape,metal,origin:origin||'—',carat,size,qty,
   unitPrice:priced.total,lineTotal:priced.total*qty,
   priceBreak:{metalGbp:priced.metalGbp,diamondGbp:priced.diamondGbp,meleeGbp:priced.meleeGbp,weight:priced.weight}};
 }
 function quoteTotals(state,partner,customer,items){
  const subtotal=items.reduce((a,i)=>a+i.lineTotal,0);
  return {subtotal,total:subtotal,
   commissionEstimate:commissionEstimate(subtotal,customer.country,partner.commissionPct)};
 }
 function shareText(quote,partner){
  const lines=quote.items.map(i=>'- '+i.name+' · '+i.metal+(i.carat?' · '+i.carat+'ct '+i.origin:'')
   +' · Size US '+i.size+' · Qty '+i.qty+' — £'+i.lineTotal.toLocaleString('en-GB'));
  const addr=quote.shippingAddress&&formatAddress?formatAddress(quote.shippingAddress):'';
  return 'DETARA — Quotation '+quote.id+'\nPrepared for '+quote.customerName+' by '+partner.name+' (DETARA Sales Partner)\n'
   +(addr?'Delivery address: '+addr+'\n':'')+'\n'
   +lines.join('\n')+'\n\nTotal: £'+quote.total.toLocaleString('en-GB')
   +(quote.discount?' (includes admin-approved discount of £'+quote.discount.toLocaleString('en-GB')+')':'')
   +'\nOne final price — VAT and delivery duties are handled by DETARA. No surprise charges.'
   +'\nValid until '+quote.expiryDate+' (7 days — metal and diamond rates can change after this date).'
   +'\nMade to order · Certified diamonds · Insured delivery'
   +'\nTo proceed, reply to '+partner.name+' and DETARA will confirm your order.';
 }
 function makeQuote(state,partner,customer,rawItems,note){
  const items=(rawItems||[]).slice(0,10).map(r=>buildItem(state,r));
  if(!items.length)throw new Error('Add at least one product to the quote.');
  const maxN=(state.partnerQuotes||[]).reduce((m,q)=>{const n=Number(String(q.id).split('-').pop());return Number.isFinite(n)?Math.max(m,n):m},0);
  const totals=quoteTotals(state,partner,customer,items);
  const addrs=resolveAddresses?resolveAddresses({},customer):{};
  const quote={id:'PQT-'+String(maxN+1).padStart(3,'0'),partnerId:partner.id,partnerName:partner.name,partnerCode:partner.code,
   customerId:customer.id,customerName:customer.name,customerEmail:customer.email||'',country:customer.country||'UK',
   shippingAddress:addrs.shippingAddress?{...addrs.shippingAddress}:undefined,
   billingAddress:addrs.billingAddress?{...addrs.billingAddress}:undefined,
   billingSameAsShipping:addrs.billingSameAsShipping,
   customerAddress:addrs.shippingAddress&&formatAddress?formatAddress(addrs.shippingAddress):'',
   items,subtotal:totals.subtotal,discount:0,discountPct:0,total:totals.total,currency:'GBP',
   commissionPct:partner.commissionPct,commissionEstimate:totals.commissionEstimate,
   status:'Draft',note:String(note||'').slice(0,300),createdAt:dateOffset(0),expiryDate:dateOffset(7),
   sentAt:null,orderId:null,adminNote:'',decidedAt:null,decidedBy:''};
  quote.shareText=shareText(quote,partner);
  state.partnerQuotes.unshift(quote);
  return quote;
 }
 function expireQuotes(state){
  let changed=false;const today=dateOffset(0);
  (state.partnerQuotes||[]).forEach(q=>{
   if(QUOTE_OPEN.includes(q.status)&&q.expiryDate<today){q.status='Expired';changed=true}
  });
  return changed;
 }
 function ensurePartners(state){
  let changed=false;
  for(const k of ['partners','partnerLeads','partnerQuotes','commissionPayouts'])if(!Array.isArray(state[k])){state[k]=[];changed=true;}
  return expireQuotes(state)||changed;
 }
 function partnerOf(state,body){
  return (state.partners||[]).find(p=>p.id===body.partnerId||p.code===String(body.code||body.partnerCode||'').toUpperCase());
 }
 // ctx: {user, role} — role is the effective role (Super Admin preview counts
 // as the previewed role, so admin-only actions stay blocked in preview).
 function applyPartnerAction(state,body,ctx={}){
  ensurePartners(state);
  const type=body.type;
  const role=ctx.role||'Super Admin';
  const isAdmin=role==='Super Admin';
  const isPartner=role==='Sales Partner';
  const myPartnerId=isPartner?((ctx.user&&ctx.user.linkedPartnerId)||(state.partners[0]&&state.partners[0].id)):null;
  const ownPartner=()=>{ // the partner this action is allowed to act for
   if(isPartner)return state.partners.find(p=>p.id===myPartnerId)||null;
   return partnerOf(state,body);
  };
  const blocked=(msg)=>'BLOCKED:'+msg;

  if(type==='partner-create'||type==='partner-save'){
   // Admin adds/edits a partner from the Sales Partners page itself.
   if(!isAdmin)return blocked('Only the Super Admin can add or edit sales partners.');
   const name=String(body.name||'').trim().slice(0,80);
   if(!name)return blocked('Partner name is required.');
   const email=String(body.email||'').trim().toLowerCase().slice(0,120);
   if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return blocked('Enter a valid partner email.');
   const existing=body.id?state.partners.find(p=>p.id===body.id):null;
   if(body.id&&!existing)return blocked('Partner not found.');
   if(email&&state.partners.some(p=>p!==existing&&String(p.email||'').toLowerCase()===email))
    return blocked('A sales partner with this email already exists.');
   const commissionPct=Math.min(50,Math.max(0,body.commissionPct===undefined||body.commissionPct==='' ? 10 : Number(body.commissionPct)));
   if(!Number.isFinite(commissionPct))return blocked('Enter a commission % between 0 and 50.');
   let code=String(body.code||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16);
   if(!code&&existing)code=existing.code;
   if(!code)code=(name.replace(/[^A-Za-z]/g,'').slice(0,8).toUpperCase()||'PARTNER')+Math.round(commissionPct||10);
   if(state.partners.some(p=>p!==existing&&String(p.code||'').toUpperCase()===code))
    return blocked('Referral code already exists: '+code+' — choose another code.');
   const fields={name,email,phone:String(body.phone||'').trim().slice(0,30),
    country:String(body.country||'Norway').trim().slice(0,60)||'Norway',
    city:String(body.city||'').trim().slice(0,60),commissionPct,code,
    currency:['GBP','EUR','NOK'].includes(body.currency)?body.currency:'EUR',
    status:body.status==='Inactive'?'Inactive':'Active'};
   if(existing){
    const oldCode=existing.code;
    Object.assign(existing,fields,{updatedAt:dateOffset(0)});
    (state.partnerQuotes||[]).forEach(q=>{if(q.partnerId===existing.id)q.partnerName=name});
    (state.orders||[]).forEach(o=>{if(o.partnerId===existing.id&&oldCode!==code)o.partnerCode=code});
    logEvent(state,'Sales partner updated: '+name+' ('+code+', '+commissionPct+'%)','partner','Partner');
    return {partner:existing,updated:true};
   }
   const maxNum=state.partners.reduce((a,p)=>Math.max(a,Number(String(p.id).replace(/\D/g,''))||0),0);
   const p={id:'PTR-'+String(maxNum+1).padStart(3,'0'),...fields,payoutStatus:'Pending',created:dateOffset(0)};
   state.partners.unshift(p);logEvent(state,'Sales partner added: '+name+' ('+code+', '+commissionPct+'%)','partner','Partner');
   return {partner:p,created:true};
  }
  if(type==='partner-customer-create'){
   const p=ownPartner(); if(!p)return blocked('Partner not found.');
   const name=String(body.name||'').trim(); if(!name)return blocked('Customer name is required.');
   const email=String(body.email||'').trim().toLowerCase();
   const phoneDigits=String(body.phone||'').replace(/\D/g,'');
   if(email&&p.email&&email===String(p.email).toLowerCase())
    return blocked('This is your own email — partners cannot create orders for themselves.');
   const duplicate=(state.customers||[]).find(c=>
    (email&&String(c.email||'').toLowerCase()===email)||
    (phoneDigits.length>=7&&String(c.phone||'').replace(/\D/g,'')===phoneDigits));
   if(duplicate){
    if(duplicate.partnerId===p.id)
     return {duplicate:true,own:true,customer:{id:duplicate.id,name:duplicate.name},
      warning:'Duplicate warning: '+duplicate.name+' ('+duplicate.id+') is already your customer. Use the existing customer in the quote.'};
    return {duplicate:true,own:false,
     warning:'Duplicate warning: a customer with this email/phone already exists in DETARA. To avoid commission disputes the customer was not created — please contact the DETARA team.'};
   }
   const result=createCustomer(state,{name,email:body.email||'',phone:body.phone||'',
    country:body.country||p.country,city:body.city||'',source:'Sales Partner',salesperson:p.name,
    shippingAddress:body.shippingAddress,billingAddress:body.billingAddress,
    billingSameAsShipping:body.billingSameAsShipping,address:body.address});
   if(!result.customer)return blocked('Customer could not be created.');
   result.customer.partnerId=p.id;
   logEvent(state,'Partner '+p.name+' added customer '+result.customer.name+' ('+result.customer.id+')','partner','Partner Customer');
   return {customer:result.customer};
  }
  if(type==='partner-customer-update'){
   const p=ownPartner(); if(!p)return blocked('Partner not found.');
   const customer=(state.customers||[]).find(c=>c.id===body.customerId);
   if(!customer)return blocked('Customer not found.');
   if(isPartner&&customer.partnerId!==p.id)return blocked('That customer does not belong to you.');
   ['name','email','phone'].forEach(k=>{if(body[k]!==undefined&&String(body[k]).trim())customer[k]=String(body[k]).trim().slice(0,120)});
   const addrs=resolveAddresses?resolveAddresses(body,customer):null;
   if(addrs){
    customer.shippingAddress=addrs.shippingAddress;
    customer.billingAddress=addrs.billingAddress;
    customer.billingSameAsShipping=addrs.billingSameAsShipping;
    customer.address=addrs.address;
    customer.country=addrs.shippingAddress.country||customer.country;
    customer.city=addrs.shippingAddress.city||customer.city;
   }
   logEvent(state,'Partner '+p.name+' updated customer '+customer.name+' address ('+customer.id+')','partner','Partner Customer');
   return {customer};
  }
  if(type==='partner-quote-create'||type==='partner-quote-send-new'){
   const p=ownPartner(); if(!p)return blocked('Partner not found.');
   if(Number(body.discount)>0||Number(body.discountPct)>0)
    return blocked('Discounts can only be approved by the Super Admin. Send the quote at the rate-card price.');
   if(p.archived)return blocked('This sales partner is archived. Restore the partner first.');
   const customer=(state.customers||[]).find(c=>c.id===body.customerId);
   if(!customer)return blocked('Select one of your customers first.');
   if(customer.archived)return blocked('This customer is archived. Restore the customer first.');
   if(isPartner&&customer.partnerId!==p.id)return blocked('That customer does not belong to you.');
   if(p.email&&customer.email&&String(customer.email).toLowerCase()===String(p.email).toLowerCase())
    return blocked('Self-order: partners do not earn commission on their own orders.');
   if((body.shippingAddress||body.billingAddress||body.billingSameAsShipping!==undefined)&&resolveAddresses){
    const addrs=resolveAddresses(body,customer);
    customer.shippingAddress=addrs.shippingAddress;customer.billingAddress=addrs.billingAddress;
    customer.billingSameAsShipping=addrs.billingSameAsShipping;customer.address=addrs.address;
    customer.country=addrs.shippingAddress.country||customer.country;
    customer.city=addrs.shippingAddress.city||customer.city;
   }
   let quote;
   try{quote=makeQuote(state,p,customer,body.items,body.note)}catch(e){return blocked(e.message)}
   if(type==='partner-quote-send-new'){
    quote.status='Sent — Pending Admin Approval';quote.sentAt=dateOffset(0);quote.shareText=shareText(quote,p);
   }
   logEvent(state,'Partner quote '+quote.id+' by '+p.name+' for '+customer.name+': £'+quote.total
    +' ('+quote.items.length+' item(s), expires '+quote.expiryDate+', status '+quote.status+')','partner','Partner Quote');
   return {quote};
  }
  if(type==='partner-quote-send'||type==='partner-quote-delete'||type==='partner-quote-renew'){
   const quote=(state.partnerQuotes||[]).find(q=>q.id===body.quoteId);
   if(!quote)return blocked('Quote not found.');
   if(isPartner&&quote.partnerId!==myPartnerId)return blocked('That quote does not belong to you.');
   const p=state.partners.find(x=>x.id===quote.partnerId);
   if(type==='partner-quote-send'){
    if(quote.status!=='Draft')return blocked('Only a draft quote can be sent. Current status: '+quote.status);
    if(quote.expiryDate<dateOffset(0)){quote.status='Expired';return blocked('This quote has expired — renew it to re-price at today\'s rate card.')}
    quote.status='Sent — Pending Admin Approval';quote.sentAt=dateOffset(0);
    if(p)quote.shareText=shareText(quote,p);
    logEvent(state,'Partner quote '+quote.id+' sent to '+quote.customerName+' — pending Super Admin approval','partner','Partner Quote');
    return {quote};
   }
   if(type==='partner-quote-delete'){
    if(quote.status!=='Draft')return blocked('Only a draft quote can be deleted.');
    state.partnerQuotes=state.partnerQuotes.filter(q=>q.id!==quote.id);
    return {deleted:quote.id};
   }
   // renew: fresh draft, re-priced at today's rate card
   const customer=(state.customers||[]).find(c=>c.id===quote.customerId);
   if(!p||!customer)return blocked('Partner or customer no longer exists.');
   let fresh;
   try{fresh=makeQuote(state,p,customer,quote.items.map(i=>({productId:i.productId,metal:i.metal,origin:i.origin,carat:i.carat,size:i.size,qty:i.qty})),'Renewed from '+quote.id)}
   catch(e){return blocked(e.message)}
   logEvent(state,'Partner quote '+quote.id+' renewed as '+fresh.id+' at today\'s rate card','partner','Partner Quote');
   return {quote:fresh};
  }
  if(type==='partner-quote-approve'||type==='partner-quote-reject'){
   if(!isAdmin)return blocked('Only the Super Admin can approve partner quotes and discounts. The partner cannot confirm the order.');
   const quote=(state.partnerQuotes||[]).find(q=>q.id===body.quoteId);
   if(!quote)return blocked('Quote not found.');
   if(quote.status!=='Sent — Pending Admin Approval')
    return blocked('Only a quote pending approval can be decided. Current status: '+quote.status);
   if(quote.expiryDate<dateOffset(0)){quote.status='Expired';return blocked('This quote expired on '+quote.expiryDate+' — ask the partner to renew it at today\'s rate card.')}
   const p=state.partners.find(x=>x.id===quote.partnerId);
   quote.decidedAt=dateOffset(0);quote.decidedBy=(ctx.user&&ctx.user.name)||'Super Admin';
   quote.adminNote=String(body.adminNote||'').slice(0,300);
   if(type==='partner-quote-reject'){
    quote.status='Rejected';
    logEvent(state,'Partner quote '+quote.id+' rejected by Super Admin'+(quote.adminNote?': '+quote.adminNote:''),'partner','Partner Quote');
    return {quote};
   }
   const discountPct=Math.min(25,Math.max(0,Number(body.discountPct)||0));
   quote.discountPct=discountPct;
   quote.discount=money(quote.subtotal*discountPct/100);
   quote.total=quote.subtotal-quote.discount;
   quote.commissionEstimate=commissionEstimate(quote.total,quote.country,quote.commissionPct);
   if(p)quote.shareText=shareText(quote,p);
   const first=quote.items[0];
   const order=createOrder(state,{customerId:quote.customerId,setting:first.setting,shape:first.shape,
    origin:first.origin==='Natural'?'Natural':'Lab',carat:first.carat||1,metal:first.metal,size:first.size,
    country:quote.country,source:'Sales Partner Quote',partnerId:quote.partnerId,
    shippingAddress:quote.shippingAddress,billingAddress:quote.billingAddress,
    billingSameAsShipping:quote.billingSameAsShipping,
    notes:'Created from partner quote '+quote.id+' ('+(p?p.name:quote.partnerId)+'): '
     +quote.items.map(i=>i.qty+' x '+i.name+' '+i.metal+(i.carat?' '+i.carat+'ct':'')).join('; ')
     +(quote.discount?' · Admin discount £'+quote.discount+' ('+discountPct+'%)':'')});
   order.price=quote.total;order.total=quote.total;order.balance=quote.total;
   order.paid=0;order.payment='Unpaid';order.paymentStatus='Unpaid';
   order.estCost=money(quote.total*0.58);order.quoteId=quote.id;order.partnerQuoteId=quote.id;
   order.items=quote.items;order.quoteDiscount=quote.discount;
   quote.status='Approved — Order Created';quote.orderId=order.id;
   logEvent(state,'Partner quote '+quote.id+' APPROVED by Super Admin — order '+order.id+' created (£'+quote.total
    +(quote.discount?', discount £'+quote.discount:'')+', partner '+(p?p.name:quote.partnerId)+')','partner','Partner Quote Approved');
   return {quote,order};
  }
  if(type==='partner-lead'){
   const p=ownPartner(); if(!p)throw new Error('Partner not found');
   if(!String(body.customerName||'').trim())throw new Error('Customer name required');
   const lead={id:'PLEAD-'+String(state.partnerLeads.length+1).padStart(3,'0'),partnerId:p.id,
    customerName:String(body.customerName).slice(0,80),contact:String(body.contact||''),spec:String(body.spec||'').slice(0,300),
    budget:Math.max(0,Number(body.budget)||0),currency:['GBP','EUR','NOK'].includes(body.currency)?body.currency:p.currency,
    status:'New',created:dateOffset(0)};
   state.partnerLeads.unshift(lead);logEvent(state,'Partner lead from '+p.name+': '+lead.customerName,'partner','Partner Lead');
   return {lead};
  }
  if(type==='partner-lead-status'){
   const lead=state.partnerLeads.find(l=>l.id===body.leadId); if(!lead)throw new Error('Lead not found');
   if(isPartner&&lead.partnerId!==myPartnerId)return blocked('That lead does not belong to you.');
   lead.status=['New','Contacted','Converted','Lost'].includes(body.status)?body.status:lead.status;
   if(body.orderId)lead.orderId=body.orderId;
   return {lead};
  }
  if(type==='partner-attribute'){
   if(isPartner)return blocked('Only the DETARA team can attribute an order to a partner.');
   const p=partnerOf(state,body); const o=(state.orders||[]).find(x=>x.id===body.orderId);
   if(!p)throw new Error('Partner/code not found'); if(!o)throw new Error('Order not found');
   if(String(o.customerEmail||'').toLowerCase()===String(p.email||'').toLowerCase()&&p.email)
     throw new Error('Self-order: partners do not earn commission on their own orders');
   o.partnerId=p.id;o.partnerCode=p.code;o.partnerCommissionPct=p.commissionPct;
   logEvent(state,'Order '+o.id+' attributed to partner '+p.name+' ('+p.code+')','partner','Partner');
   return {orderId:o.id,partnerId:p.id};
  }
  if(type==='partner-payout'){
   if(isPartner)return blocked('Payouts are approved by the DETARA team, not by the partner.');
   const p=partnerOf(state,body); if(!p)throw new Error('Partner not found');
   const amount=money(body.amount); if(amount<=0)throw new Error('Payout amount required');
   const pay={id:'PAY-'+String(state.commissionPayouts.length+1).padStart(3,'0'),partnerId:p.id,amount,
    currency:p.currency,status:body.approve?'Approved / Paid':'Pending Approval',date:dateOffset(0),
    invoiceNo:'COM-'+dateOffset(0).slice(0,4)+'-'+String(state.commissionPayouts.length+1).padStart(3,'0')};
   state.commissionPayouts.unshift(pay);p.payoutStatus=pay.status;
   logEvent(state,'Commission payout '+pay.status+': '+p.name+' £'+amount,'partner','Commission');
   return {payout:pay};
  }
  if(type==='partner-return'){
   if(isPartner)return blocked('Returns are recorded by the DETARA team.');
   const o=(state.orders||[]).find(x=>x.id===body.orderId); if(!o)throw new Error('Order not found');
   o.returned=true;o.status='Returned';
   logEvent(state,'Order '+o.id+' returned — partner commission reversed','partner','Commission');
   return {orderId:o.id,returned:true};
  }
  return null;
 }
 return {ensurePartners,applyPartnerAction};
}
