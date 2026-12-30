import { DETARA_LOGO_PATH } from './certificate.mjs';
export const HTML2C = `
var DETARA_LOGO_PATH="${DETARA_LOGO_PATH}";
var selPartnerInvoice="";var previewProductId="",previewMedia=0;var selPartnerCustomerId="";
var FX={GBP:1,EUR:1.17,NOK:13.5};
function curMoney(gbp,cur){var sym=cur==="EUR"?"€":cur==="NOK"?"kr ":"£";
 return sym+Math.round(num(gbp)*(FX[cur]||1)).toLocaleString("en-GB")}
function partnerStats(pid){
 var orders=arr(S.orders).filter(function(o){return o.partnerId===pid});
 function comm(o){return o.partnerCommissionAmount!=null?num(o.partnerCommissionAmount):num(o.costing&&o.costing.partnerCommission)}
 var earned=orders.reduce(function(a,o){return a+comm(o)},0);
 var confirmed=orders.filter(function(o){return o.commissionStatus==="Confirmed"})
  .reduce(function(a,o){return a+comm(o)},0);
 var paidOut=arr(S.commissionPayouts).filter(function(x){return x.partnerId===pid&&/Paid/.test(str(x.status))})
  .reduce(function(a,x){return a+num(x.amount)},0);
 var quotes=arr(S.partnerQuotes).filter(function(q){return q.partnerId===pid});
 return {orders:orders,quotes:quotes,earned:earned,confirmed:confirmed,paidOut:paidOut,
  balance:Math.max(0,earned-paidOut),
  sale:orders.reduce(function(a,o){return a+num(o.price)},0)}}
function quoteItemsText(q){
 return arr(q.items).map(function(i){return i.qty+" × "+i.name+" ("+i.metal+(num(i.carat)?", "+i.carat+"ct "+i.origin:"")+", US "+i.size+")"}).join("; ")}
function quoteStatusPill(q){
 if((q.status==="Draft"||/Pending Admin/.test(str(q.status)))&&q.expiryDate&&q.expiryDate<todayStr())return pill("Expired");
 return pill(q.status)}
function partnerQuotesCard(isPartner,partners){
 var quotes=arr(S.partnerQuotes);
 var canApprove=currentRole==="Super Admin";
 var h='<div class="card"><h3>'+(isPartner?"My Quotes":"Partner Quotes — Approval Queue")+'</h3>'
  +'<p class="muted small">Quote is valid for 7 days. '+(isPartner
   ?"Send the quote to your customer, then the Super Admin approves it and the order is created. Discounts can only be approved by the Super Admin."
   :"Approve to create the order with partner attribution. Discount (admin only) is applied before the order is created.")+'</p>';
 h+=tbl(["Quote","Partner","Customer","Items","#Total","#Commission Est.","Expiry","Status","Actions"],
  quotes.map(function(q){
   var pending=/Pending Admin/.test(str(q.status))&&!(q.expiryDate<todayStr());
   var acts='<div class="btnrow">'
    +'<button class="btn outline sm" data-act="partner-quote-copy" data-id="'+esc(q.id)+'">Copy Share Text</button>'
    +'<button class="btn outline sm" data-act="partner-quote-print" data-id="'+esc(q.id)+'">🖨 Print Quote</button>';
   if(isPartner&&q.status==="Draft")
    acts+='<button class="btn sm" data-act="partner-quote-send" data-id="'+esc(q.id)+'">Send to Customer</button>';
   if(!isPartner)acts+=archivedPill(q)+recordAdminButtons("quote",q.id,"Quote "+q.id,q.archived);
   if(isPartner&&(/Expired|Rejected/.test(str(q.status))||q.expiryDate<todayStr()))
    acts+='<button class="btn sm" data-act="partner-quote-renew" data-id="'+esc(q.id)+'">Renew Quote</button>';
   if(!isPartner&&pending){
    if(canApprove)acts+='<input id="pq-discount-'+esc(q.id)+'" type="number" min="0" max="25" step="1" value="0" style="width:76px" title="Admin discount %">'
     +'<button class="btn sm" data-act="partner-quote-approve" data-id="'+esc(q.id)+'">Approve &amp; Create Order</button>'
     +'<button class="btn outline sm" data-act="partner-quote-reject" data-id="'+esc(q.id)+'">Reject</button>';
    else acts+='<span class="muted small">Super Admin approval required</span>';
   }
   if(q.orderId)acts+='<span class="muted small">Order '+esc(q.orderId)+'</span>';
   acts+="</div>";
   return "<tr><td><b>"+esc(q.id)+"</b><br><span class='muted'>"+esc(fmtDate(q.createdAt))+"</span></td>"
    +"<td>"+esc(q.partnerName||q.partnerId)+"</td>"
    +"<td><b>"+esc(q.customerName)+"</b><br><span class='muted'>"+esc(q.customerAddress||fmtAddr(q.shippingAddress||{}))+"</span></td>"
    +"<td>"+esc(quoteItemsText(q))+(num(q.discount)?"<br><span class='muted'>Admin discount −"+money(q.discount)+" ("+esc(q.discountPct)+"%)</span>":"")+"</td>"
    +'<td class="num"><b>'+money(q.total)+'</b></td>'
    +'<td class="num">'+money(q.commissionEstimate)+' ('+esc(q.commissionPct)+'%)</td>'
    +"<td>"+esc(q.expiryDate)+"</td><td>"+quoteStatusPill(q)+"</td><td>"+acts+"</td></tr>"}).join(""),
  isPartner?"No quotes yet — create your first quote below.":"No partner quotes yet.");
 return h+"</div>"}
/* ---- Partner quote builder (multi-product, live rate-card price) ---- */
var pqItems=null,pqCustomerId="";
function pqDefaultItem(){
 var live=arr(S.products).filter(function(p){return p.status==="Live"||p.quotable});
 var p=live.filter(function(x){return x.category==="Engagement Rings"})[0]||live[0];
 if(!p)return null;
 return {productId:p.id,metal:(arr(p.metals)[3]||arr(p.metals)[0]||"18K White Gold"),
  origin:arr(p.origins).indexOf("Lab-Grown")>-1?"Lab-Grown":(arr(p.origins)[0]||""),
  carat:arr(p.caratSteps).indexOf(1)>-1?1:(arr(p.caratSteps)[0]||0),size:7,qty:1}}
function pqPrice(product,it){
 var r=S.rate||{},fx=num(r.fx)||1.35,inc=num(r.sizeIncrement,0.12);
 var size=num(it.size)||7,extra=size>5?(size-5)*2*inc:0;
 var weight=num(product.baseWeight)+extra;
 var metalUsd=num((r.metals||{})[it.metal]);
 if(!metalUsd)metalUsd=/14K/.test(it.metal)?150:/Platinum/.test(it.metal)?160:/Silver/.test(it.metal)?18:193;
 var metalGbp=Math.round(weight*metalUsd/fx);
 var carat=num(it.carat),diamondGbp=0;
 if(carat>0&&product.pricingMode!=="Plain Metal"&&product.pricingMode!=="Personalised"){
  var caps=[0.49,0.69,0.99,1.49,1.99,99],bi=0;
  while(bi<caps.length-1&&carat>caps[bi])bi++;
  var natural=/natural/i.test(str(it.origin));
  var table=natural?arr(r.natural):arr(r.lab);
  var perCarat=num(table[bi]);
  var fancy=product.shape&&String(product.shape).toLowerCase()!=="round"&&product.shape!=="—";
  if(fancy){if(!natural&&carat>=1&&carat<=1.49)perCarat=1350;else perCarat*=0.9}
  diamondGbp=Math.round(carat*perCarat/fx)}
 var meleeRate=/natural/i.test(str(it.origin))?num(r.meleeNatural):num(r.meleeLab);
 var meleeGbp=Math.round(num(product.melee)*0.01*meleeRate/fx);
 var pers=product.pricingMode==="Personalised"?35:0;
 return metalGbp+diamondGbp+meleeGbp+pers}
function pqCalc(me){
 var total=0,lines=[];
 arr(pqItems).forEach(function(it){
  var p=byId(S.products,it.productId);if(!p)return;
  var unit=pqPrice(p,it),line=unit*Math.max(1,num(it.qty)||1);
  total+=line;lines.push({unit:unit,line:line})});
 var cust=byId(S.customers,pqCustomerId);
 var vat=cust&&/norway/i.test(str(cust.country))?0.25:0.20;
 var estimate=Math.round(total/(1+vat)*num(me&&me.commissionPct)/100);
 return {total:total,estimate:estimate,lines:lines}}
function pqSyncFromDom(){
 document.querySelectorAll(".pq-row").forEach(function(row){
  var idx=num(row.getAttribute("data-idx"));if(!pqItems||!pqItems[idx])return;
  row.querySelectorAll("[data-pq]").forEach(function(el){
   var k=el.getAttribute("data-pq");
   pqItems[idx][k]=(k==="carat"||k==="size"||k==="qty")?num(el.value):el.value})});
 var cs=document.getElementById("pq-customer");if(cs)pqCustomerId=cs.value}
function pqRefreshTotals(me){
 pqSyncFromDom();
 var c=pqCalc(me);
 c.lines.forEach(function(l,i){
  var u=document.getElementById("pq-unit-"+i),t=document.getElementById("pq-line-"+i);
  if(u)u.textContent=money(l.unit);if(t)t.textContent=money(l.line)});
 var te=document.getElementById("pq-total"),ee=document.getElementById("pq-estimate");
 if(te)te.textContent=money(c.total);
 if(ee)ee.textContent=curMoney(c.estimate,me?me.currency:"GBP")+" ("+(me?me.commissionPct:0)+"% of ex-VAT)"}
function partnerQuoteBuilder(me){
 if(!pqItems||!pqItems.length){var d=pqDefaultItem();pqItems=d?[d]:[]}
 var customers=activeList(S.customers);
 if(!pqCustomerId||!byId(customers,pqCustomerId))pqCustomerId=customers.length?customers[0].id:"";
 var live=arr(S.products).filter(function(p){return p.status==="Live"||p.quotable});
 var h='<div class="card"><h3>Create Quote — Add Products, Get Price</h3>'
  +'<p class="muted small">Select your customer, add one or more products and the price is calculated from the DETARA rate card. '
  +'The quote is valid for 7 days and your commission estimate is shown. Discounts can only be approved by the Super Admin.</p>'
  +'<div class="formgrid"><div class="field"><label>My Customer</label><select id="pq-customer" data-change="inline-customer" data-prefix="pq"><option value="__new__">+ New Customer (create here)</option>'
  +customers.map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===pqCustomerId?" selected":"")+">"+esc(c.name)+" ("+esc(c.country)+")</option>"}).join("")
  +'</select></div>'+inlineCustomerFields("pq")+'<div class="field" style="grid-column:span 2"><label>Customer Delivery Address</label>'
  +'<div id="pq-addr-preview" class="addrview" style="padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:#FCFAF5">'
  +esc((function(){var cc=byId(customers,pqCustomerId);return cc?fmtAddr(addrOf(cc)):"Add your customer with address first."})())
  +"</div></div></div>"
  +'<p class="muted small">This address is saved on the quote and used for delivery when the Super Admin approves it. To change it, edit the customer address above.</p>';
 var preCalc=pqCalc(me);
 pqItems.forEach(function(it,idx){
  var p=byId(S.products,it.productId)||live[0];if(!p)return;
  var metals=arr(p.metals),origins=arr(p.origins),steps=arr(p.caratSteps);
  h+='<div class="pq-row" data-idx="'+idx+'" style="border:1px solid var(--line);border-radius:12px;padding:12px;margin:12px 0">'
   +'<div class="formgrid">'
   +'<div class="field" style="grid-column:span 2"><label>Product '+(idx+1)+'</label>'
   +'<select data-pq="productId" data-change="pq-product">'+live.map(function(x){
      return '<option value="'+esc(x.id)+'"'+(x.id===it.productId?" selected":"")+">"+esc(x.name)+" — "+esc(x.category)+"</option>"}).join("")+'</select></div>'
   +'<div class="field"><label>Metal</label><select data-pq="metal" data-change="pq-field">'+opts(metals,it.metal)+'</select></div>'
   +(origins.length?'<div class="field"><label>Diamond Origin</label><select data-pq="origin" data-change="pq-field">'+opts(origins,it.origin)+'</select></div>':"")
   +(steps.length?'<div class="field"><label>Carat</label><select data-pq="carat" data-change="pq-field">'
      +steps.map(function(s){return '<option value="'+esc(s)+'"'+(num(s)===num(it.carat)?" selected":"")+">"+esc(s)+" ct</option>"}).join("")+'</select></div>':"")
   +'<div class="field"><label>Ring Size (US)</label><input data-pq="size" data-change="pq-field" type="number" step="0.5" min="3" max="13" value="'+esc(it.size)+'"></div>'
   +'<div class="field"><label>Quantity</label><input data-pq="qty" data-change="pq-field" type="number" step="1" min="1" max="10" value="'+esc(it.qty)+'"></div>'
   +'</div><div class="btnrow" style="justify-content:space-between;margin-top:8px">'
   +'<span class="muted">Unit price <b id="pq-unit-'+idx+'">'+money(preCalc.lines[idx]?preCalc.lines[idx].unit:0)+'</b> · Line total <b id="pq-line-'+idx+'">'+money(preCalc.lines[idx]?preCalc.lines[idx].line:0)+'</b></span>'
   +(pqItems.length>1?'<button class="btn outline sm" data-act="pq-remove" data-id="'+idx+'">Remove Product</button>':"")
   +'</div></div>'});
 var c=pqCalc(me);
 h+='<div class="btnrow"><button class="btn outline" data-act="pq-add">+ Add Another Product</button></div>'
  +'<div class="pricebox"><div><small>Quote Total</small><span class="total" id="pq-total">'+money(c.total)+'</span></div>'
  +'<div class="part"><small>My Commission Estimate</small><b id="pq-estimate">'+curMoney(c.estimate,me.currency)+" ("+me.commissionPct+'% of ex-VAT)</b></div>'
  +'<div class="part"><small>Valid</small><b>7 days</b></div></div>'
  +'<div class="btnrow"><button class="btn outline" data-act="partner-quote-create" data-id="'+esc(me.id)+'">Save Draft Quote</button>'
  +'<button class="btn" data-act="partner-quote-send-new" data-id="'+esc(me.id)+'">Create &amp; Send Quote to Customer</button></div>'
  +'<p class="muted small">Sending shares the quote text with your customer and puts it in front of the Super Admin for approval. '
  +'You cannot confirm the order or give a discount — approval is with the Super Admin.</p></div>';
 return h}
/* ---- Admin: add / edit sales partner on this page (step-wise, with login) ---- */
var ptEditId="",ptStep=1;
var PT_STEPS=["Partner Details","Commission","Login","Review & Save"];
function partnerLoginUser(p){
 return arr(S.users).filter(function(u){return u.linkedPartnerId===p.id
  ||(p.email&&str(u.email).toLowerCase()===str(p.email).toLowerCase())})[0]||null}
function ptField(label,inner){return '<div class="field"><label>'+label+'</label>'+inner+'</div>'}
function partnerAdminForm(){
 if(currentRole!=="Super Admin")
  return '<div class="card"><h3>Add / Edit Sales Partner</h3><p class="muted">Only the Super Admin can add or edit sales partners and create their login — from this page.</p></div>';
 var p=ptEditId?byId(S.partners,ptEditId):null;
 if(ptEditId&&!p)ptEditId="";
 var login=p?partnerLoginUser(p):null;
 function val(k,d){return esc(p&&p[k]!=null?p[k]:(d||""))}
 function stepNav(n){
  var h='<div class="np-nav" style="padding:18px 0 16px">';
  if(n>1)h+='<button class="btn outline np-big" data-act="pt-step" data-id="'+(n-1)+'">← Back</button>';
  h+='<span class="spacer"></span>';
  if(n<4)h+='<button class="btn np-big" data-act="pt-step" data-id="'+(n+1)+'">Continue →</button>';
  return h+"</div>"}
 function step(n,title,sub,body){
  return '<section class="np-step pt-step'+(ptStep===n?" on":"")+'" data-step="'+n+'"><h4>'+n+". "+title+'</h4><p class="np-sub">'+sub+"</p>"+body+stepNav(n)+"</section>"}
 var h='<div class="card np-card" id="partner-admin-form"><div class="np-head"><h3>'
  +(p?"Edit Sales Partner — "+esc(p.name):"Add Sales Partner")+'</h3>'
  +'<p>Everything from this page — details, commission and login. No need to open Settings.</p></div>'
  +'<div class="np-steps">'+PT_STEPS.map(function(t,i){
     return '<button type="button" class="np-pill pt-pill'+(ptStep===i+1?" on":ptStep>i+1?" done":"")+'" data-act="pt-step" data-id="'+(i+1)+'"><i>'+(i+1)+"</i>"+t+"</button>"}).join("")+"</div>"
  +'<div class="np-progress"><i id="pt-progress-bar" style="width:'+Math.round(ptStep/4*100)+'%"></i></div>';
 h+=step(1,"Partner Details","Name, phone and country — the partner sells in their own country.",
  '<div class="formgrid">'
  +ptField("Partner Name *",'<input id="pt-name" placeholder="Partner full name" value="'+val("name")+'">')
  +ptField("Phone (WhatsApp)",'<input id="pt-phone" placeholder="+47 ..." value="'+val("phone")+'">')
  +ptField("Country",countrySelect("pt-country",p?p.country:"Norway"))
  +ptField("City",'<input id="pt-city" placeholder="Oslo" value="'+val("city")+'">')
  +"</div>");
 h+=step(2,"Commission","Commission is on the paid ex-VAT amount, confirmed after the return period, reversed on returns.",
  '<div class="formgrid">'
  +ptField("Commission % *",'<input id="pt-pct" type="number" min="0" max="50" step="0.5" value="'+val("commissionPct",10)+'">')
  +ptField("Payout Currency",'<select id="pt-currency">'+opts(["EUR","NOK","GBP"],p?p.currency:"EUR")+"</select>")
  +ptField("Referral Code (blank = auto)",'<input id="pt-code" placeholder="Auto from name" value="'+val("code")+'" style="text-transform:uppercase">')
  +ptField("Status",'<select id="pt-status">'+opts(["Active","Inactive"],p?p.status:"Active")+"</select>")
  +'</div><p class="muted small">Referral link: detara.store/?ref=<b id="pt-code-preview">'+esc(p?p.code:"CODE")+"</b> — orders from this link are attributed to the partner.</p>");
 var loginBody;
 if(login){
  loginBody='<div class="np-ok">✓ Login already created — <b>'+esc(login.email)+'</b> (Sales Partner profile, only their own customers, quotes, orders and commission visible).</div>'
   +'<div class="btnrow"><button class="btn outline" data-act="user-reset" data-id="'+esc(login.id)+'">Reset Temporary Password</button>'
   +'<button class="btn outline" data-act="user-toggle" data-id="'+esc(login.id)+'" data-next="'+(login.disabled?"enable":"disable")+'">'+(login.disabled?"Enable Login":"Disable Login")+"</button></div>"
   +'<p class="muted small">The partner signs in with this email. Password is never shown here — reset it and share the temporary password privately; they must change it on first sign-in.</p>';
 }else{
  loginBody='<div class="formgrid">'
   +ptField("Login Email *",'<input id="pt-email" type="email" placeholder="partner@example.com" value="'+val("email")+'">')
   +ptField("Create Login?",'<select id="pt-login-create">'+opts(["Yes — create login now","No — partner record only"],"Yes — create login now")+"</select>")
   +ptField("Temporary Password (min 8 characters)",'<input id="pt-password" type="text" placeholder="Set a temporary password" autocomplete="off">')
   +'</div><p class="muted small">The partner signs in with this email and temporary password, and must change it on first sign-in. They see only their own customers, quotes, orders and commission — never profit, vendor or other partner data. Share the temporary password privately, never in a group.</p>';
 }
 h+=step(3,"Login","One login for the partner, linked to this partner record.",loginBody);
 h+=step(4,"Review & Save","Check once, then save. "+(p?"Changes apply everywhere — quotes, orders and commission.":"The referral code and login are ready immediately."),
  '<div class="np-summary" id="pt-summary">Tap Continue / this step to see the summary.</div>'
  +'<div class="np-nav" style="padding:0 0 16px"><button class="btn outline np-big" data-act="pt-step" data-id="3">← Back</button><span class="spacer"></span>'
  +(p?'<button class="btn outline np-big" data-act="partner-edit-cancel">Cancel Edit</button>':"")
  +'<button class="btn np-big" data-act="partner-save" data-id="'+esc(p?p.id:"")+'">'+(p?"✓ Save Partner Changes":"+ Add Partner")+"</button></div>");
 return h+"</div>"}
function ptGoStep(n){
 ptStep=Math.max(1,Math.min(4,num(n)||1));
 document.querySelectorAll(".pt-step").forEach(function(el){el.classList.toggle("on",num(el.getAttribute("data-step"))===ptStep)});
 document.querySelectorAll(".pt-pill").forEach(function(el,i){
  el.classList.toggle("on",ptStep===i+1);el.classList.toggle("done",ptStep>i+1)});
 var bar=document.getElementById("pt-progress-bar");if(bar)bar.style.width=Math.round(ptStep/4*100)+"%";
 var cp=document.getElementById("pt-code-preview"),codeEl=document.getElementById("pt-code"),nameEl=document.getElementById("pt-name"),pctEl=document.getElementById("pt-pct");
 if(cp)cp.textContent=(codeEl&&codeEl.value.trim()?codeEl.value.trim().toUpperCase()
  :((nameEl?nameEl.value.replace(/[^A-Za-z]/g,"").slice(0,8).toUpperCase():"")||"PARTNER")+(pctEl?Math.round(num(pctEl.value)||10):10));
 if(ptStep===4){
  function gv(i){var e=document.getElementById(i);return e?e.value.trim():""}
  var loginSel=document.getElementById("pt-login-create");
  var sum=document.getElementById("pt-summary");
  if(sum)sum.innerHTML="<b>"+esc(gv("pt-name")||"—")+"</b> · "+esc(gv("pt-country"))+(gv("pt-city")?", "+esc(gv("pt-city")):"")
   +(gv("pt-phone")?" · "+esc(gv("pt-phone")):"")
   +"<br>Commission <b>"+esc(gv("pt-pct")||"0")+"%</b> of paid ex-VAT · Payout "+esc(gv("pt-currency"))
   +" · Code <b>"+esc(cp?cp.textContent:"")+"</b> · "+esc(gv("pt-status"))
   +"<br>Login: "+(loginSel?(loginSel.value.indexOf("Yes")===0
      ?"<b>"+esc(gv("pt-email")||"email required")+"</b> — temporary password set, partner must change it on first sign-in"
      :"not created — partner record only")
     :"already created for this partner");
 }
}
function vPartners(){
 var isPartner=currentRole==="Sales Partner";
 var partners=arr(S.partners);
 var h=pageHead(isPartner?"My Partner Dashboard":"Sales Partners & Commission",
  isPartner?"Only your customers, quotes, orders and commission are visible. Other partner and customer data is hidden."
   :"Europe friends/partners — customers, quotes, admin approval, commission on paid orders, payout approval");
 if(isPartner&&!partners.length)return h+'<div class="card">Your partner record is not set up yet — please contact the DETARA team.</div>';
 if(isPartner){
  var me=partners[0],st=partnerStats(me.id);
  var pendingQuotes=st.quotes.filter(function(q){return /Pending Admin/.test(str(q.status))}).length;
  h+='<div class="kpis">'+kpi("My Sales",curMoney(st.sale,me.currency),st.orders.length+" orders","gold")
   +kpi("Quotes Pending Approval",pendingQuotes,st.quotes.length+" quotes total","amber")
   +kpi("Commission Earned",curMoney(st.earned,me.currency),me.commissionPct+"% of paid ex-VAT","green")
   +kpi("Commission Confirmed",curMoney(st.confirmed,me.currency),"after return period","green")
   +kpi("Paid Out",curMoney(st.paidOut,me.currency),"approved payouts","")
   +kpi("Balance Due",curMoney(st.balance,me.currency),"earned, subject to return period","amber")+"</div>"
   +'<div class="card"><h3>My Referral Link / Code</h3><p style="font-size:18px"><b>'+esc(me.code)+'</b> · detara.store/?ref='+esc(me.code)+'</p>'
   +'<p class="muted">Add your customer, build a quote with products and send it. The Super Admin approves the quote and the order is created in your name. '
   +'Commission is calculated on the paid amount (ex-VAT), confirmed after the return period and reversed on returns. No commission is paid on your own orders.</p>'
   +'<button class="btn sm" data-act="partner-invoice" data-id="'+esc(me.id)+'">Generate Commission Invoice</button></div>'
   +'<div class="card"><h3>My Customers</h3><div class="formgrid">'
   +'<div class="field"><label>Customer Name</label><input id="pc-name" placeholder="Customer name"></div>'
   +'<div class="field"><label>Email</label><input id="pc-email" type="email" placeholder="customer@example.com"></div>'
   +'<div class="field"><label>Phone</label><input id="pc-phone" placeholder="+47 ..."></div></div>'
   +addressForm("pc",{shippingAddress:{country:ADDR_COUNTRIES.indexOf(me.country)>-1?me.country:"Norway"},billingSameAsShipping:true})
   +'<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="partner-customer-create" data-id="'+esc(me.id)+'">+ Add My Customer</button></div>'
   +tbl(["Customer","Contact","Delivery Address","Since","Actions"],
    arr(S.customers).map(function(c){return "<tr><td><b>"+esc(c.name)+"</b><br><span class='muted'>"+esc(c.id)+"</span></td>"
     +"<td>"+esc(c.email)+"<br><span class='muted'>"+esc(c.phone)+"</span></td>"
     +'<td><span class="addrview">'+esc(fmtAddr(addrOf(c)))+"</span>"
     +(c.billingSameAsShipping===false?'<br><span class="muted">Billing: '+esc(fmtAddr(billOf(c)))+"</span>":"")
     +"</td><td>"+esc(fmtDate(c.since))+"</td>"
     +'<td><button class="btn outline sm" data-act="partner-customer-edit" data-id="'+esc(c.id)+'">'
     +(selPartnerCustomerId===c.id?"Close":"Edit Address")+"</button></td></tr>"}).join(""),
    "No customers yet — add your first customer above.")
   +(function(){var ec=byId(S.customers,selPartnerCustomerId);if(!ec)return "";
     return '<div class="addrblock"><h4>Edit Address — '+esc(ec.name)+"</h4>"+addressForm("pce",ec)
      +'<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="partner-customer-update" data-id="'+esc(ec.id)+'">Save Customer Address</button></div></div>'})()
   +"</div>"
   +partnerQuoteBuilder(me)
   +partnerQuotesCard(true,partners)
   +'<div class="card"><h3>Add Customer Lead</h3><div class="formgrid">'
   +'<div class="field"><label>Customer Name</label><input id="pl-name" placeholder="Customer name"></div>'
   +'<div class="field"><label>Contact (email/phone)</label><input id="pl-contact" placeholder="customer@example.com"></div>'
   +'<div class="field"><label>Specification / Requirement</label><input id="pl-spec" placeholder="Oval 1.5ct, 18K yellow gold, EU 54"></div>'
   +'<div class="field"><label>Budget</label><input id="pl-budget" type="number" placeholder="4000"></div>'
   +'<div class="field"><label>Currency</label><select id="pl-currency">'+opts(["EUR","NOK","GBP"],me.currency)+'</select></div></div>'
   +'<button class="btn" data-act="partner-lead" data-id="'+esc(me.id)+'">+ Submit Lead</button></div>';
 }else{
  var allQuotes=arr(S.partnerQuotes);
  h+='<div class="kpis">'+kpi("Partners",partners.length,"Europe sales partners","gold")
   +kpi("Quotes Pending Approval",allQuotes.filter(function(q){return /Pending Admin/.test(str(q.status))}).length,allQuotes.length+" quotes total","amber")
   +kpi("Partner Orders",arr(S.orders).filter(function(o){return o.partnerId}).length,"attributed","")
   +kpi("Commission Earned",money(partners.reduce(function(a,p){return a+partnerStats(p.id).earned},0)),"on paid ex-VAT","green")
   +kpi("Balance Due",money(partners.reduce(function(a,p){return a+partnerStats(p.id).balance},0)),"payout pending","amber")+"</div>"
   +employeeCommissionCardHtml()
   +partnerAdminForm()
   +partnerQuotesCard(false,partners)
   +'<div class="card"><h3>All Partners</h3>'+tbl(["Partner","Country","Code / Link","%","Login","#Orders","#Sale","#Earned","#Paid","#Balance","Actions"],
    partners.map(function(p){var st=partnerStats(p.id);var lu=partnerLoginUser(p);
     return "<tr><td><b>"+esc(p.name)+"</b>"+(p.status==="Inactive"?" "+pill("Inactive"):"")+"<br><span class='muted'>"+esc(p.email)+(p.phone?" · "+esc(p.phone):"")+"</span></td><td>"+esc(p.country)+(p.city?"<br><span class='muted'>"+esc(p.city)+"</span>":"")+"</td>"
     +"<td><b>"+esc(p.code)+"</b><br><span class='muted'>detara.store/?ref="+esc(p.code)+"</span></td><td>"+esc(p.commissionPct)+"%</td>"
     +"<td>"+(lu?"✓ "+esc(lu.email)+(lu.disabled?"<br>"+pill("Login Disabled"):""):'<span class="muted">No login yet</span>')+"</td>"
     +'<td class="num">'+st.orders.length+'</td><td class="num">'+curMoney(st.sale,p.currency)+'</td>'
     +'<td class="num">'+curMoney(st.earned,p.currency)+'</td><td class="num">'+curMoney(st.paidOut,p.currency)+'</td>'
     +'<td class="num"><b>'+curMoney(st.balance,p.currency)+'</b></td>'
     +'<td><div class="btnrow">'
     +(currentRole==="Super Admin"?'<button class="btn outline sm" data-act="partner-edit" data-id="'+esc(p.id)+'">✎ Edit</button>':"")
     +'<button class="btn sm" data-act="partner-payout" data-id="'+esc(p.id)+'">Payout Approve</button>'
     +'<button class="btn outline sm" data-act="partner-invoice" data-id="'+esc(p.id)+'">Invoice</button>'+archivedPill(p)+recordAdminButtons("partner",p.id,"Sales Partner "+p.name,p.archived)+"</div></td></tr>"}).join(""),
    "No partners yet — add the first partner in the form above.")+"</div>";
 }
 var leads=arr(S.partnerLeads);
 h+='<div class="card"><h3>'+(isPartner?"My Leads":"Partner Leads")+'</h3>'
  +tbl(["Lead","Partner","Customer","Spec","#Budget","Status","Order"],
   leads.map(function(l){var p=byId(partners,l.partnerId)||{};
    return "<tr><td>"+esc(l.id)+"</td><td>"+esc(p.name||l.partnerId)+"</td><td><b>"+esc(l.customerName)+"</b><br><span class='muted'>"+esc(l.contact)+"</span></td>"
    +"<td>"+esc(l.spec)+'</td><td class="num">'+esc(l.currency)+" "+num(l.budget).toLocaleString()+"</td><td>"+pill(l.status)+"</td><td>"+esc(l.orderId||"—")+"</td></tr>"}).join(""),
   "No leads yet.")+"</div>";
 var myOrders=isPartner?partnerStats(partners[0].id).orders:arr(S.orders).filter(function(o){return o.partnerId});
 h+='<div class="card"><h3>'+(isPartner?"My Orders & Commission":"Partner Orders & Commission")+'</h3>'
  +tbl(["Order","Partner","Customer","#Sale","#Paid","#Commission","Commission Status","Order Status"],
   myOrders.map(function(o){var p=byId(partners,o.partnerId)||{};
    var comm=o.partnerCommissionAmount!=null?o.partnerCommissionAmount:(o.costing&&o.costing.partnerCommission);
    return "<tr><td>"+esc(o.id)+(o.quoteId?"<br><span class='muted'>Quote "+esc(o.quoteId)+"</span>":"")+"</td><td>"+esc(p.name||o.partnerCode)+"</td><td>"+esc(o.customerName)+'</td><td class="num">'+money(o.price)
    +'</td><td class="num">'+money(o.paid)+'</td><td class="num"><b>'+money(comm)+"</b> ("+esc(o.partnerCommissionPct)+"%)</td><td>"
    +pill(o.commissionStatus||"Pending payment")+"</td><td>"
    +(o.returned?pill("Returned — commission reversed"):pill(o.status))+"</td></tr>"}).join(""),"No partner orders yet.")+"</div>";
 if(selPartnerInvoice){
  var ip=byId(partners,selPartnerInvoice);
  if(ip){var ist=partnerStats(ip.id);
   h+='<div class="card printdoc" id="commissionInvoice">'+docHead("Commission Invoice",ip.code+" · "+todayStr())
    +'<p><b>Partner:</b> '+esc(ip.name)+' · '+esc(ip.country)+' · '+esc(ip.email)+'<br><b>Referral code:</b> '+esc(ip.code)
    +' · <b>Rate:</b> '+esc(ip.commissionPct)+'% of paid ex-VAT value</p>'
    +tbl(["Order","#Sale £","#Paid £","#Commission £","Commission Status"],
     ist.orders.map(function(o){var comm=o.partnerCommissionAmount!=null?o.partnerCommissionAmount:(o.costing&&o.costing.partnerCommission);
      return "<tr><td>"+esc(o.id)+(o.returned?" (returned — reversed)":"")+'</td><td class="num">'+money(o.price)
      +'</td><td class="num">'+money(o.paid)+'</td><td class="num">'+money(comm)+"</td><td>"+pill(o.commissionStatus||"Pending payment")+"</td></tr>"}).join(""))
    +'<p style="font-size:16px"><b>Total earned: '+curMoney(ist.earned,ip.currency)+' · Confirmed: '+curMoney(ist.confirmed,ip.currency)
    +' · Paid: '+curMoney(ist.paidOut,ip.currency)+' · Balance due: '+curMoney(ist.balance,ip.currency)+'</b></p>'
    +'<p class="muted">Currency display rate approx: £1 = €'+FX.EUR+' / kr '+FX.NOK+' (indicative). Commission is earned on the paid ex-VAT amount, confirmed after the return period, reversed on returns and is not paid on self-orders.</p>'
    +docFoot("Commission confirmed after the return period.")+'<button class="btn no-print" data-act="print-invoice">🖨 Print Invoice</button></div>';
  }
 }
 return h}


function vAnalytics(){
 var seedBase=arr(S.orders).length*137+arr(S.products).length*11;
 function rnd(n){seedBase=(seedBase*9301+49297)%233280;return Math.floor(seedBase/233280*n)}
 var visitors=4200+rnd(900),sessions=Math.round(visitors*1.24),live=6+rnd(14);
 var pv=Math.round(sessions*3.8),bag=Math.round(sessions*0.11),checkout=Math.round(bag*0.42),orders=Math.max(1,Math.round(checkout*0.38));
 var h=pageHead("Website Analytics","Shopify-style store analytics — sample data until a website pixel / Google Analytics is connected for live numbers.");
 h+='<div class="kpis">'+kpi("Visitors (30d)",visitors.toLocaleString(),"unique","gold")+kpi("Sessions",sessions.toLocaleString(),"","")
  +kpi("Live Visitors",live,"on the website now","green")+kpi("Conversion Rate",(orders/sessions*100).toFixed(2)+"%",orders+" orders","gold")
  +kpi("Product Views",pv.toLocaleString(),"","")+kpi("Add to Bag",bag.toLocaleString(),"","")
  +kpi("Checkout Started",checkout.toLocaleString(),"","amber")+kpi("Abandoned Checkout",(checkout-orders).toLocaleString(),"follow-up pending","red")+"</div>";
 var funnel=[["Sessions",sessions],["Product Views",pv],["Add to Bag",bag],["Checkout",checkout],["Orders",orders]];
 h+='<div class="grid2"><div class="card"><h3>Conversion Funnel</h3>'+bars(funnel)
  +'<p class="muted small">Sessions → Product view → Bag → Checkout → Order. Fix the step with the biggest drop-off first.</p></div>'
  +'<div class="card"><h3>Visitors — Last 14 Days</h3>'+chartBars(Array.from({length:14},function(_,i){var d=new Date(Date.now()-(13-i)*86400000);return [d.toISOString().slice(5,10),140+rnd(160)]}))+"</div></div>";
 var geo=[["United Kingdom — London",38],["Norway — Oslo",31],["Norway — Bergen",9],["UK — Manchester",7],["Germany — Berlin",5],["Netherlands — Amsterdam",4],["Other",6]];
 var device=[["Mobile",68],["Desktop",26],["Tablet",6]];
 var source=[["Instagram",34],["Google Search",27],["Direct",16],["Partner Referral",12],["Pinterest",6],["Facebook",5]];
 function pctBars(pairs){return bars(pairs.map(function(p){return [p[0]+" — "+p[1]+"%",p[1]]}))}
 h+='<div class="grid2"><div class="card"><h3>Geographic — Country / City</h3>'+pctBars(geo)+"</div>"
  +'<div class="card"><h3>Device</h3>'+donut(device)+'<h3 style="margin-top:14px">Traffic Source</h3>'+pctBars(source)+"</div></div>";
 var top=arr(S.products).slice(0,8).map(function(pr,i){var views=900-i*85+rnd(60);return [pr.name,views,Math.round(views*0.09),Math.round(views*0.012)]});
 h+='<div class="card"><h3>Top Product Views</h3>'+tbl(["Product","#Views","#Add to Bag","#Orders"],
  top.map(function(t){return "<tr><td>"+esc(t[0])+'</td><td class="num">'+t[1].toLocaleString()+'</td><td class="num">'+t[2]+'</td><td class="num">'+t[3]+"</td></tr>"}).join(""),"No products.")+"</div>";
 var abandoned=[["Oslo, Norway","Kiss Oval Ring 1.5ct","£2,450","2h ago"],["London, UK","Hidden Halo 1.0ct","£1,890","5h ago"],["Bergen, Norway","Sola Pendant","£790","Yesterday"],["Manchester, UK","Lumière Tennis Bracelet","£2,450","Yesterday"]];
 h+='<div class="card"><h3>Abandoned Checkouts — Follow Up</h3>'+tbl(["Location","Product","Cart Value","When"],
  abandoned.map(function(a){return "<tr><td>"+esc(a[0])+"</td><td>"+esc(a[1])+'</td><td class="num">'+esc(a[2])+"</td><td>"+esc(a[3])+"</td></tr>"}).join(""),"None.")
  +'<p class="muted small">In the live setup: connect the website pixel/GA for live visitors, source, device and funnel data. Abandoned-checkout reminders will be sent automatically by email/WhatsApp (with customer consent).</p></div>';
 return h}

/* ---- QR job sheet update (vendor, no login) ---- */
function jobQrLink(o){var base=typeof location!=="undefined"?location.origin+location.pathname:"https://detara-erp-demo.vercel.app/";return base+"#job-update-"+(o.jobToken||"")}
function vJobUpdate(token){
 var j=S.job;
 if(!j)return '<div class="card" style="max-width:640px;margin:0 auto"><h2>Job link invalid</h2><p class="muted">This link has expired or is invalid. Please ask the DETARA team for a new job sheet.</p></div>';
 var ready=arr(j.route).filter(function(r){return r.status==="In Progress"});
 var h='<div class="card" style="max-width:720px;margin:0 auto"><div class="serif" style="letter-spacing:5px;color:var(--muted)">DETARA</div>'
  +'<h2 style="margin:8px 0">Stage Update — '+esc(j.orderId)+'</h2>'
  +'<p class="muted">'+esc(fmtN(j.carat,2)+"ct "+str(j.shape)+" "+str(j.setting))+' · '+esc(str(j.metal))+' · Size US '+esc(str(j.size))+' · Delivery '+esc(fmtDate(j.deliveryDate))+'</p>';
 if(!ready.length)h+='<div class="alert blue"><span>✓</span><span>No stage is ready right now — either the job is complete or waiting on a previous stage / hallmark. Nothing to tap.</span></div>';
 else{
  h+='<p style="margin:12px 0 6px"><b>Tap the stage you have finished:</b></p>'
   +ready.map(function(r){return '<button class="btn" style="display:block;width:100%;min-height:60px;font-size:17px;margin:8px 0" data-act="job-qr-complete" data-step="'+esc(r.name)+'">✓ Stage Complete — '+esc(r.name)+'</button>'}).join("")
   +'<div class="field" style="margin-top:14px"><label>📷 Add a photo of the finished stage (optional)</label>'
   +'<input type="file" accept="image/*" capture="environment" data-change="job-photo" style="min-height:48px"></div>'
   +(jobPhotoData?'<img src="'+esc(jobPhotoData)+'" alt="Stage photo" style="width:100%;max-height:280px;object-fit:cover;border-radius:10px;border:1px solid var(--line)"><p class="muted small">Photo ready — it will save with the stage completion.</p>':"");
 }
 h+='<h3 style="margin:18px 0 8px">Production Stages</h3>'
  +tbl(["Step","Stage","Status"],arr(j.route).map(function(r){
    return "<tr><td>"+r.step+"</td><td><b>"+esc(r.name)+"</b>"+(r.blockedBy&&r.blockedBy.length?'<br><span class="muted">Waiting for '+esc(r.blockedBy.join(", "))+"</span>":"")
     +"</td><td>"+pill(r.status)+"</td></tr>"}).join(""),"No stages.");
 if(arr(j.photos).length)h+='<h3 style="margin:16px 0 8px">Stage Photos</h3><div style="display:flex;gap:8px;flex-wrap:wrap">'
  +arr(j.photos).map(function(ph){return '<span style="text-align:center"><img src="'+esc(ph.src)+'" alt="" style="width:110px;height:110px;object-fit:cover;border-radius:9px;border:1px solid var(--line)"><br><small class="muted">'+esc(str(ph.step||"Stage"))+"</small></span>"}).join("")+"</div>";
 h+='<p class="muted small" style="margin-top:14px">No login needed — this link is only for this job. Completing a stage updates customer tracking automatically. Blocked stages cannot be completed.</p>'
  +'<p style="text-align:center"><button class="btn outline sm" data-act="job-back-erp">← Back to ERP</button></p></div>';
 return h}
/* ---- Video consultations ---- */
function vConsultations(){
 var list=arr(S.consultations);
 var h=pageHead("Consultations","Video / phone / in-store consultation requests, appointments and reminders");
 h+='<div class="kpis">'+kpi("Requested",list.filter(function(c){return c.status==="Requested"}).length,"need confirmation","gold")
  +kpi("Confirmed",list.filter(function(c){return c.status==="Confirmed"}).length,"upcoming","green")
  +kpi("Completed",list.filter(function(c){return c.status==="Completed"}).length,"done","")
  +kpi("Video Calls",list.filter(function(c){return c.channel==="Video"&&c.status!=="Completed"&&c.status!=="Cancelled"}).length,"open","gold")+"</div>";
 h+='<div class="card"><h3>New Consultation Request</h3><div class="formgrid">'
  +'<div class="field"><label>Customer</label><select id="cons-customer" data-change="inline-customer" data-prefix="cons"><option value="__new__">+ New Customer (create here)</option>'+activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(str(c.name))+(c.country?" ("+esc(str(c.country))+")":"")+"</option>"}).join("")+'</select></div>'
  +inlineCustomerFields("cons")
  +'<div class="field"><label>Customer Name *</label><input id="cons-name" placeholder="Full name (new customer)"></div>'
  +'<div class="field"><label>Email</label><input id="cons-email" type="email" placeholder="name@example.com"></div>'
  +'<div class="field"><label>Phone / WhatsApp</label><input id="cons-phone" placeholder="+44 / +47 ..."></div>'
  +'<div class="field"><label>Country</label>'+countrySelect("cons-country","UK")+'</div>'
  +'<div class="field"><label>Channel</label><select id="cons-channel">'+opts(["Video","Phone","In Store"],"Video")+'</select></div>'
  +'<div class="field"><label>Topic</label><select id="cons-topic">'+opts(["Engagement Ring","Bespoke Design","Diamond Guidance","Proposal Planning","BENAVI Personalisation","Ring Builder"],"Engagement Ring")+'</select></div>'
  +'<div class="field"><label>Date</label><input id="cons-date" type="date" value="'+esc(todayStr())+'"></div>'
  +'<div class="field"><label>Time</label><input id="cons-time" type="time" value="11:00"></div>'
  +'<div class="field"><label>Owner</label>'+salespersonSelect("cons-owner")+'</div>'
  +'<div class="field"><label>Notes</label><input id="cons-notes" placeholder="Budget, shape, proposal date..."></div>'
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="consultation-create" style="min-height:48px">Save Consultation Request</button>'
  +'<span class="muted">Customer requests from the website will land here in the live setup.</span></div></div>';
 h+="<h2 style='margin:14px 0 10px'>Appointments</h2>";
 h+=tbl(["Customer","Channel / Topic","When","Owner","Status","Reminder","Actions"],
  list.map(function(c){
   var acts='<div class="btnrow">';
   if(c.status==="Requested")acts+='<button class="btn sm" data-act="consultation-status" data-id="'+esc(c.id)+'" data-status="Confirmed">Confirm</button>';
   if(c.status==="Confirmed")acts+='<button class="btn sm" data-act="consultation-status" data-id="'+esc(c.id)+'" data-status="Completed">Complete</button>'
    +'<button class="btn outline sm" data-act="consultation-status" data-id="'+esc(c.id)+'" data-status="No Show">No Show</button>';
   if(c.status!=="Completed"&&c.status!=="Cancelled")acts+='<button class="btn outline sm" data-act="consultation-remind" data-id="'+esc(c.id)+'">Send Reminder</button>'
    +'<button class="btn outline sm" data-act="consultation-status" data-id="'+esc(c.id)+'" data-status="Cancelled">Cancel</button>';
   acts+="</div>";
   return "<tr><td><b>"+esc(c.customerName)+"</b><br><span class='muted'>"+esc(str(c.email||c.phone))+" · "+esc(str(c.country))+"</span>"
    +(c.notes?'<br><span class="muted">'+esc(c.notes)+"</span>":"")+"</td>"
    +"<td>"+pill(c.channel)+"<br>"+esc(c.topic)+"</td>"
    +"<td>"+esc(fmtDate(c.date))+" "+esc(str(c.time))+'<br><span class="muted">'+esc(str(c.timezone))+"</span></td>"
    +"<td>"+esc(str(c.owner))+"</td><td>"+pill(c.status)+"</td>"
    +"<td>"+(arr(c.reminderLog).length?esc(arr(c.reminderLog).length+" sent (log)"):"—")+"</td><td>"+acts+"</td></tr>"}).join(""),
  "No consultations yet.");
 h+='<p class="muted">Reminders are logged here; live email/WhatsApp sending connects in Phase 4.</p>';
 return h}
/* ---- One-click documents: invoice + packing slip + shipping label ---- */
function docAddress(o){
 var c=byId(S.customers,o.customerId);
 var a=o.shippingAddress||(c&&c.shippingAddress)||{};
 return [a.line1,a.line2,a.city,a.state,a.postalCode,a.country||o.country].filter(Boolean).join(", ")||str(o.country)}

function authCertHtml(o,copyLabel,internal){
 var cert=arr(S.certificates).filter(function(x){return x.orderId===o.id})[0]||{};
 var hm=arr(S.hallmarks).filter(function(x){return x.orderId===o.id})[0]||{};
 var ship=arr(S.shipments).filter(function(x){return x.orderId===o.id})[0]||{};
 var auth=o.authCertificate||{};
 var requested=o.certificateRequested!==false&&o.cert!=="No Certificate"&&o.certificate!=="No Certificate";
 var labNo=requested?str(cert.certNo||o.certNo||"Number pending — optional"):"Not requested by customer";
 var lab=requested?str(cert.lab||o.cert||"IGI / GIA"):"GIA / IGI";
 var hallmark=hm.status?[hm.purity,hm.assayOffice,hm.status].filter(Boolean).join(" · "):"Hallmark details on dispatch";
 var issued=auth.issuedAt?fmtDate(auth.issuedAt):todayStr();
 var certId=str(auth.id||("DTR-COA-"+String(o.id).replace(/^DET-/,"")));
 var verify=auth.token?location.origin+"/api/certificate-view?token="+encodeURIComponent(auth.token):"";
 var rows=[["Product",str(o.productName||o.product||(str(o.setting)+" "+str(o.shape)))],["Setting",str(o.setting)],["Diamond",fmtN(o.carat,2)+"ct "+str(o.shape)+" · "+str(o.origin)],["Colour / Clarity / Cut",str(cert.colour||o.colour||"—")+" / "+str(cert.clarity||o.clarity||"—")+" / "+str(cert.cut||o.cut||"Excellent")],["Metal",str(o.metal)],["Ring Size",str(o.size)],["Metal Weight",o.weight?fmtN(o.weight,2)+"g":"—"],["Engraving",str(o.engraving||"—")],["Design Code",str(o.designCode||"—")],[lab+" Certificate No.",labNo],["Hallmark",hallmark],["Order No.",o.id],["Warranty","2-year manufacturing warranty"]];
 var h='<div class="card docpage certpage printdoc certdoc"><svg class="certlogo" viewBox="121 388 1296 295" role="img" aria-label="DETARA"><path fill="#1A1918" fill-rule="evenodd" d="'+DETARA_LOGO_PATH+'"/></svg>'
  +'<div class="certsub">Fine Diamond Jewellery</div><h2 class="certtitle">DETARA Assurance Certificate</h2><div class="certgold"></div>'
  +'<p class="muted small">'+esc(copyLabel)+' · Softcopy PDF / share link · Hardcopy print optional</p>'
  +'<p class="muted small">Presented to</p><div class="certcustomer">'+esc(str(o.customer||o.customerName))+'</div>'
  +'<div class="certrows">'+rows.map(function(r){return '<div class="certrow"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join("")+'</div>';
 if(internal)h+='<div class="alert blue" style="text-align:left"><span>ℹ</span><span><b>In-house check:</b> Softcopy '+(auth.softcopyIssued?"issued":"ready to issue")+' · Certificate tick (optional): '+((ship.checklist||{}).certificateIncluded?"done":"not ticked — dispatch allowed")+' · GIA/IGI: '+(requested?esc(str(cert.verifyStatus||cert.status||"Optional — pending")):"not requested — production continues")+' · Hallmark: '+esc(str(hm.status||"Pending"))+'</span></div>';
 h+='<div class="certfoot"><div>'+(verify?'<img src="/api/qr?data='+encodeURIComponent(verify)+'" alt="QR verify placeholder" style="width:118px;height:118px">':'<div style="width:118px;height:118px;border:1px dashed #B49C71;display:flex;align-items:center;justify-content:center;text-align:center" class="muted small">QR Verify<br>Placeholder</div>')
  +'<div class="muted small"><b>Scan to verify</b><br>Certificate '+esc(certId)+'<br>Issued '+esc(issued)+'</div></div>'
  +'<div><div class="certsign">Suryakiran Kalla</div><div class="certline"><b>Suryakiran Kalla</b><br><span class="muted">Founder, DETARA</span></div></div></div></div>';
 return h}
function vDocuments(){
 var o=byId(S.orders,docOrderId);
 if(!o)return pageHead("Documents","Order not found.")+'<button class="btn outline" data-act="documents-back">← Back</button>';
 var c=byId(S.customers,o.customerId);
 var ship=arr(S.shipments).filter(function(x){return x.orderId===o.id})[0]||{};
 var vatRate=o.country==="Norway"?0.25:0.20;
 var exVat=Math.round(num(o.price)/(1+vatRate)),vat=num(o.price)-exVat;
 var head=function(title){return docHead(title,o.id+" · "+todayStr())};
 var itemRow="<tr><td>"+orderThumb(o,64)+"</td><td><b>"+esc(spec(o))+"</b><br><span class='muted'>"+esc(specSub(o))
   +" · Certificate "+esc(str(o.cert||"IGI / GIA"))+(o.engraving?" · Engraving: "+esc(o.engraving):"")+"</span></td>"
   +'<td class="num">1</td><td class="num"><b>'+money(o.price)+"</b></td></tr>";
 var h='<div class="btnrow no-print" style="margin-bottom:12px"><button class="btn outline" data-act="documents-back">← Back</button>'
  +'<button class="btn" data-act="cert-download" data-id="'+esc(o.id)+'" style="min-height:48px">⬇ Download Certificate PDF (Softcopy)</button>'
  +'<button class="btn outline" data-act="cert-share" data-id="'+esc(o.id)+'" style="min-height:48px">Copy Certificate Share Link</button>'
  +'<button class="btn outline" data-act="cert-print" style="min-height:48px">Print Certificate — Hardcopy Optional</button>'
  +'<button class="btn outline" data-act="print-documents" style="min-height:48px">🖨 Print Invoice + Packing Slip + Label</button></div>'
  +'<p class="muted no-print">DETARA Assurance Certificate softcopy PDF/share link is standard. Hardcopy print is optional. GIA/IGI certificate is optional — if the client does not request it, production and dispatch continue without a GIA/IGI number, and the DETARA Assurance Certificate softcopy is still issued.</p>';
 h+='<div id="docSheet">';
 h+=authCertHtml(o,"Customer Copy",false)+authCertHtml(o,"In-House Copy",true);
 h+='<div class="card docpage printdoc">'+head("Tax Invoice")
  +'<div class="kv">'+kv("Billed To",esc(str(o.customer))+"<br>"+esc(docAddress(o)))
  +kv("Email / Phone",esc(str((c&&c.email)||"—"))+"<br>"+esc(str((c&&c.phone)||"—")))
  +kv("Order Date",esc(fmtDate(o.created)))+kv("Payment",esc(str(o.payment||"—"))+" · Paid "+money(o.paid)+" · Balance "+money(balance(o)))+"</div>"
  +tbl(["","Item","#Qty","#Amount"],itemRow,"")
  +'<div class="kv" style="margin-top:12px">'+kv("Subtotal (ex-VAT, backend)",money(exVat))
  +kv("VAT included ("+Math.round(vatRate*100)+"%, backend)",money(vat))
  +kv("Total — one final price",money(o.price))+kv("Balance Due",money(balance(o)))+"</div>"
  +'<div class="doctotals"><p style="margin:4px 0">Subtotal (ex-VAT) <b style="float:right">'+money(exVat)+'</b></p><p style="margin:4px 0">VAT included <b style="float:right">'+money(vat)+'</b></p><p style="margin:8px 0 0;font-size:17px;border-top:1px solid #B49C71;padding-top:8px">Total — one final price <b style="float:right">'+money(o.price)+'</b></p></div>'
  +'<p class="muted small">Customer sees one final price. VAT/duty are handled in backend pricing (DDP) and are shown here for accounting only.</p>'+docFoot()+'</div>';
 h+='<div class="card docpage printdoc">'+head("Packing Slip")
  +'<div class="kv">'+kv("Ship To",esc(str(o.customer))+"<br>"+esc(docAddress(o)))
  +kv("Proposal Date",o.proposalDate?esc(fmtDate(o.proposalDate)):"—")
  +kv("Delivery Date",esc(fmtDate(o.delivery)))+kv("Courier",esc(str(ship.courier||"DHL Express")))+"</div>"
  +tbl(["","Item","#Qty"],itemRow.split('<td class="num"><b>')[0]+"</tr>","")
  +'<h3>Packing Checklist</h3><ul class="check">'
  +["Ring in DETARA box","DETARA Assurance Certificate softcopy sent (optional tick; hardcopy optional)","Invoice included","Hallmark checked","Signature gift pack + gift message","Warranty card included","Address verified","Package sealed"].map(function(x){return "<li>☐ "+x+"</li>"}).join("")
  +'</ul><p class="muted small">No price or profit on the packing slip.</p>'+docFoot("Packed with care — DETARA.")+'</div>';
 h+='<div class="card docpage printdoc" style="border:2px dashed #1A1918">'+head("Shipping Label")
  +'<p style="font-size:22px;margin:8px 0"><b>'+esc(str(o.customer))+"</b></p>"
  +'<p style="font-size:17px;line-height:1.6;margin:0">'+esc(docAddress(o))+"</p>"
  +'<div class="kv" style="margin-top:16px">'+kv("Order",esc(o.id))+kv("Courier",esc(str(ship.courier||"DHL Express")))
  +kv("Tracking",esc(str(ship.trackingMasked||ship.tracking||"To be generated")))+kv("Service","Insured · Signature on delivery")+"</div>"
  +'<p class="muted small">Shipping label — live carrier label/tracking connects with DHL/FedEx in Phase 4. Contents: fine jewellery — handle with care, insured parcel.</p>'+docFoot("Insured parcel — signature on delivery.")+'</div>';
 h+="</div>";
 return h}
/* ---- Gold rate alert (Settings) ---- */
function goldSettingsCard(){
 var g=S.goldRates||{current:0,thresholdPct:2,history:[]};
 var a=S.goldAlert||{};
 var hist=arr(g.history).slice().reverse();
 return '<div class="card"><h3>Gold Rate & Price Alert</h3>'
  +(a.alert?'<div class="alert amber"><span>◆</span><span><b>Gold rate alert:</b> '+esc(a.message)+"</span></div>"
           :'<div class="alert blue"><span>✓</span><span>'+esc(a.message||"Gold rate is within threshold.")+"</span></div>")
  +'<div class="formgrid"><div class="field"><label>Current Gold Rate (£/g)</label><input id="gold-rate" type="number" step="0.01" min="0" value="'+esc(str(g.current))+'"></div>'
  +'<div class="field"><label>Alert Threshold (% move)</label><input id="gold-threshold" type="number" step="0.1" min="0" value="'+esc(str(g.thresholdPct||2))+'"></div></div>'
  +'<div class="btnrow" style="margin:12px 0"><button class="btn" data-act="gold-rate-save" style="min-height:48px">Save Gold Rate</button>'
  +'<span class="muted">If the move crosses the threshold, the Dashboard shows an alert to review metal prices before quoting.</span></div>'
  +tbl(["Date","#Rate £/g","Note"],hist.map(function(x){return "<tr><td>"+esc(fmtDate(x.date))+'</td><td class="num">£'+esc(str(x.rate))+"</td><td>"+esc(str(x.note||""))+"</td></tr>"}).join(""),"No history yet.")
  +"</div>"}
/* ---- Vendor score heading ---- */
function pageHead2VendorScore(){
 var vs=arr(S.vendors).slice().sort(function(a,b){return num(b.rating)-num(a.rating)});
 var best=vs[0];
 if(!best)return "";
 var rank=vs.slice(0,5).map(function(v,i){return '<p class="small" style="margin:5px 0"><b>'+(i+1)+". "+esc(str(v.name))+"</b> — "+esc(str(v.rating))+" ★ · "+esc(str(v.onTimePct))+"% on time · "+esc(str(v.qcPassPct))+"% QC pass · "+esc(str(v.jobsCompleted!=null?v.jobsCompleted:v.jobs||0))+" jobs</p>"}).join("");
 return '<div class="card"><h3>Vendor Score — Top 5</h3><p class="muted" style="margin:0 0 6px">Rating, on-time % and QC pass % from job history. Give more jobs to vendors with high on-time + QC scores.</p>'+rank+"</div>"}
/* ---- Anniversary + referral (Growth) ---- */
function anniversaryList(){
 var today=new Date(todayStr()+"T00:00:00Z");
 return arr(S.customers).filter(function(c){return c.anniversary}).map(function(c){
   var d=new Date(String(c.anniversary).slice(0,10)+"T00:00:00Z");
   var next=new Date(Date.UTC(today.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));
   if(next<today)next=new Date(Date.UTC(today.getUTCFullYear()+1,d.getUTCMonth(),d.getUTCDate()));
   return {customer:c,days:Math.round((next-today)/86400000),next:next.toISOString().slice(0,10)};
  }).filter(function(x){return x.days<=60}).sort(function(a,b){return a.days-b.days})}
function vToday(){
 var o=arr(S.orders);
 var stuck=o.filter(function(x){return x.stuck||(stageDays(x)!==null&&stageDays(x)>=2&&num(x.stage)<6)})
  .sort(function(a,b){return num(b.daysInStage||stageDays(b))-num(a.daysInStage||stageDays(a))});
 var cadPend=arr(S.cadJobs).filter(function(j){return !/locked/i.test(str(j.status))})
  .sort(function(a,b){return String(a.due||a.dueDate||"9999").localeCompare(String(b.due||b.dueDate||"9999"))});
 var cadCustomer=cadPend.filter(function(j){return j.approval&&j.approval.status==="Pending Customer Approval"});
 var qcPend=arr(S.qc).filter(function(q){return !/approved|rejected/i.test(str(q.result||q.status))});
 var dispatchOrders=o.filter(function(x){return num(x.stage)===5});
 var dispatchReady=dispatchOrders.filter(function(x){return num(x.balance)<=0});
 var payDue=o.filter(function(x){return num(x.balance)>0&&num(x.stage)<6})
  .sort(function(a,b){return num(b.stage)-num(a.stage)||num(b.balance)-num(a.balance)});
 var cons=arr(S.consultations).filter(function(c){return c.status==="Requested"||(c.status==="Confirmed"&&c.date<=todayStr())})
  .sort(function(a,b){return String(a.date||"").localeCompare(String(b.date||""))});
 var ann=(typeof anniversaryList==="function"?anniversaryList():[]).filter(function(x){return x.days<=7});
 var prop=o.filter(function(x){return x.proposalDate&&num(x.stage)<6&&daysLeft(x.proposalDate)!==null&&daysLeft(x.proposalDate)<=7})
  .sort(function(a,b){return daysLeft(a.proposalDate)-daysLeft(b.proposalDate)});
 var lowStone=arr(S.meleeParcels).filter(function(m){return m.lowStock||num(m.weightCt)<num(m.reorderCt)});
 var shipDelays=arr(S.shipments).filter(function(x){return x.trackingStatus==="Delay"||x.delayed});
 var totalAlerts=stuck.length+cadPend.length+qcPend.length+dispatchOrders.length+payDue.length+prop.length+shipDelays.length+lowStone.length+cons.length+ann.length;
 function card(title,list,render,empty,goto,cls){
   return '<section class="today-card '+(cls||"")+'"><div class="today-head"><h3>'+esc(title)+'</h3><span class="today-count">'+list.length+'</span></div>'
    +(list.length?list.slice(0,6).map(render).join(""):'<p class="muted">'+esc(empty)+"</p>")
    +(list.length>6?'<p class="muted small">+ '+(list.length-6)+' more in '+esc(goto)+"</p>":"")
    +(goto?'<div class="btnrow" style="margin-top:12px"><button class="btn outline sm" data-act="goto" data-id="'+esc(goto)+'">Open '+esc(goto)+"</button></div>":"")+"</section>"}
 function ordLine(x,extra){
   return '<div class="today-line"><div class="today-line-main"><b>'+esc(x.id)+' · '+esc(str(x.customer||x.customerName||"Customer"))+'</b><span>'+esc(stageName(x))+(extra?" · "+extra:"")+'</span></div>'
    +'<button class="btn outline sm" data-act="open-order" data-id="'+esc(x.id)+'">Open</button></div>'}
 function simpleLine(title,sub,action){
   return '<div class="today-line"><div class="today-line-main"><b>'+esc(title)+'</b><span>'+esc(sub)+'</span></div>'+(action||"")+"</div>"}
 var h=pageHead("Today","Everything needing action today, one screen · "+todayStr(),
   '<button class="btn outline" data-act="goto" data-id="Dashboard">Dashboard</button><button class="btn" data-act="goto" data-id="Production">Production</button>');
 h+='<div class="today-summary">'
  +'<span class="pill '+(totalAlerts?"gold":"green")+'">'+totalAlerts+' total alerts</span>'
  +(stuck.length?'<span class="pill red">⚠ '+stuck.length+' stuck</span>':"")
  +(shipDelays.length?'<span class="pill red">⚠ '+shipDelays.length+' shipping delay</span>':"")
  +(payDue.length?'<span class="pill red">'+money(sum(payDue,function(x){return num(x.balance)}))+' payment due</span>':"")
  +(cadCustomer.length?'<span class="pill gold">'+cadCustomer.length+' CAD waiting customer</span>':"")
  +"</div>";
 h+='<div class="kpis today-kpis">'
  +kpiLink("Stuck Orders",stuck.length,"2+ days in stage",stuck.length?"red":"green","Production")
  +kpiLink("CAD Pending",cadPend.length,cadCustomer.length+" waiting customer",cadPend.length?"gold":"green","CAD")
  +kpiLink("QC Pending",qcPend.length,"inspect today",qcPend.length?"gold":"green","QC")
  +kpiLink("Dispatch",dispatchOrders.length,dispatchReady.length+" paid · checklist check","green","Shipping")
  +kpiLink("Payment Due",money(sum(payDue,function(x){return num(x.balance)})),payDue.length+" orders",payDue.length?"red":"green","Finance")
  +kpiLink("Shipping Delays",shipDelays.length,shipDelays.length?"follow up courier":"no parcel delayed",shipDelays.length?"red":"green","Shipping")
  +kpiLink("Proposal ≤7 Days",prop.length,"countdown",prop.length?"gold":"green","Proposal Deadlines")
  +kpiLink("Low Stock",lowStone.length,"loose stone parcels",lowStone.length?"red":"green","Diamond Inventory")
  +kpiLink("Consultations",cons.length,"requested / today",cons.length?"gold":"green","Consultations")
  +kpiLink("Anniversary ≤7 Days",ann.length,"send greeting",ann.length?"gold":"green","Growth")
  +"</div>";
 h+='<div class="today-grid">'
  +card("Stuck Orders — follow up first",stuck,function(x){return ordLine(x,"<b style='color:var(--red)'>"+esc(str(x.daysInStage||stageDays(x)))+" days in stage</b>")},"Nothing stuck. ✓","Production","urgent")
  +card("Shipping Delays — follow up courier",shipDelays,function(x){
      var ord=byId(o,x.orderId)||{id:x.orderId};
      return ordLine(ord,esc(str(x.courier||"Courier"))+" "+esc(str(x.trackingNumber||"tracking pending"))+" — "+esc(str(x.delayReason||"Courier delay")))},"No shipping delays. ✓","Shipping","urgent")
  +card("Payment Due",payDue,function(x){return ordLine(x,"<b>"+money(x.balance)+" pending</b>")},"All paid. ✓","Finance","urgent")
  +card("CAD Pending",cadPend,function(j){
      var x=byId(o,j.orderId)||{id:j.orderId};
      return ordLine(x,esc(str(j.status))+(j.approval&&j.approval.status==="Pending Customer Approval"?" · waiting customer approval":"")+" · due "+esc(fmtDate(j.due||j.dueDate)))},"No CAD pending. ✓","CAD","action")
  +card("QC Pending",qcPend,function(q){
      var x=byId(o,q.orderId)||{id:q.orderId};
      return ordLine(x,esc(str(q.id))+" · inspector "+esc(str(q.inspector||"DETARA QC")))},"QC clear. ✓","QC","action")
  +card("Dispatch Checklist",dispatchOrders,function(x){
      return ordLine(x,num(x.balance)>0?"balance "+money(x.balance)+" · checklist + payment check":"paid ✓ · checklist check")},"Nothing at dispatch.","Shipping","action")
  +card("Proposal Countdown",prop,function(x){return ordLine(x,"<b>"+esc(str(daysLeft(x.proposalDate)))+" days left</b> · "+esc(fmtDate(x.proposalDate)))},"No proposal this week.","Proposal Deadlines","action")
  +card("Consultations",cons,function(c){
      return simpleLine(str(c.customerName),str(c.channel)+" · "+str(c.topic)+" · "+fmtDate(c.date)+" "+str(c.time)+" · "+str(c.status))},"No consultation today.","Consultations","action")
  +card("Anniversary — Next 7 Days",ann,function(x){
      return simpleLine(str(x.customer.name),"in "+x.days+" days · "+fmtDate(x.next),
       '<button class="btn outline sm" data-act="anniversary-remind" data-id="'+esc(x.customer.id)+'">Send Reminder</button>')},"No anniversary this week.","Growth","")
  +card("Loose Stone Low Stock",lowStone,function(m){
      return simpleLine(str(m.origin)+" "+str(m.shape||"Round")+" "+fmtN(m.sizeMm,1)+"mm",
       fmtN(m.weightCt,1)+"ct left · reorder at "+fmtN(m.reorderCt,1)+"ct")},"Loose stone stock healthy. ✓","Diamond Inventory","urgent")
  +"</div>";
 return h}

var rbState=null,rbTimer=null;
function rbConfig(){function v(i){var e=document.getElementById(i);return e?e.value:""}
 return {customerId:v("rb-customer"),setting:v("rb-setting"),shape:v("rb-shape"),origin:v("rb-origin"),
  carat:num(v("rb-carat"),1),metal:v("rb-metal"),size:num(v("rb-size"),7),engraving:v("rb-engraving"),
  colour:v("rb-colour"),clarity:v("rb-clarity"),cut:v("rb-cut"),certificate:v("rb-certificate"),
  engravingFont:v("rb-font"),gift:v("rb-gift"),giftMessage:v("rb-gift-message"),partnerId:v("rb-partner"),
  deliveryWeeks:v("rb-delivery")}}
function refreshRbPrice(){clearTimeout(rbTimer);rbTimer=setTimeout(async function(){
 var t=document.getElementById("rb-total");if(!t)return;
 try{var p=await api("/api/price","POST",rbConfig());
  t.textContent=money(p.total);
  document.getElementById("rb-code").textContent=p.designCode||"—";
  var cfg=rbConfig();document.getElementById("rb-break").innerHTML="Price breakup — Metal "+money(p.metalGbp)+" + Centre diamond "+money(p.diamondGbp)+(p.meleeGbp?" + Side stones "+money(p.meleeGbp):"")+" = <b>"+money(p.total)+"</b> one final price (VAT in backend)<br>Est. metal weight "+fmtN(p.weight,2)+"g · UK size "+(p.ukSize||"")+" · "+esc(cfg.colour)+" · "+esc(cfg.clarity)+" · "+esc(cfg.cut)+" cut · "+esc(cfg.certificate)+" certificate · Estimated delivery "+esc(cfg.deliveryWeeks);
  var rp=document.getElementById("rb-render-title");if(rp)rp.textContent=cfg.setting;
  var rs=document.getElementById("rb-render-sub");if(rs)rs.textContent=fmtN(cfg.carat,2)+"ct "+cfg.shape+" · "+cfg.origin+" · "+cfg.metal;
  [["rb-sum-setting",cfg.setting],["rb-sum-diamond",fmtN(cfg.carat,2)+"ct "+cfg.shape+" · "+cfg.origin],["rb-sum-metal",cfg.metal+" · UK "+(p.ukSize||"")+" / US "+fmtN(cfg.size,1).replace(/\.0$/,"")],["rb-sum-delivery",cfg.deliveryWeeks],["rb-sum-code",p.designCode||"—"]].forEach(function(x){var e=document.getElementById(x[0]);if(e)e.textContent=x[1]});
 }catch(e){t.textContent="—"}},180)}
function vRingBuilder(){
 var designs=arr(S.ringDesigns);
 var st=Object.assign({customerId:(S.customers[0]||{}).id||"",setting:"Classic Solitaire",shape:"Round",origin:"Lab-Grown",carat:1,metal:"18K Yellow Gold",size:7,engraving:"",colour:"D–G (curated)",clarity:"VVS (curated)",cut:"Excellent",certificate:"DETARA Assurance Certificate (Softcopy)",engravingFont:"Serif",gift:"Signature Gift Pack",giftMessage:"",partnerId:"",deliveryWeeks:"4–6 weeks"},rbState||{});
 var metals=Object.keys((S.rate&&S.rate.metals)||{}).filter(function(m){return m!=="925 Sterling Silver"});
 if(!metals.length)metals=["14K Yellow Gold","14K White Gold","14K Rose Gold","18K Yellow Gold","18K White Gold","18K Rose Gold","Platinum 950"];
 var settings=settingList().map(function(x){return x.name});
 var shapes=S.shapes.length?S.shapes.map(str):["Round","Oval","Cushion","Emerald","Pear","Princess","Radiant","Asscher","Marquise","Heart"];
 var ukRows=[[4,"H",46.8],[4.5,"I",48.0],[5,"J",49.3],[5.5,"K",50.6],[6,"L",51.9],[6.5,"M",53.1],[7,"N",54.4],[7.5,"O",55.7],[8,"P",57.0],[8.5,"Q",58.3],[9,"R",59.5],[9.5,"S",60.8],[10,"T",62.1]];
 function fld(label,inner){return '<div class="field"><label>'+esc(label)+"</label>"+inner+"</div>"}
 function sel(id,values,selected){return '<select id="'+id+'" data-change="rb-field">'+opts(values,selected)+"</select>"}
 function hiddenSel(id,values,selected){return '<select class="rb-hidden-select" id="'+id+'" data-change="rb-field" aria-hidden="true" tabindex="-1">'+opts(values,selected)+"</select>"}
 function choice(target,value,label,sub,selected,glyph){
  return '<button type="button" class="rb-choice'+(String(value)===String(selected)?" on":"")+'" data-act="rb-pick" data-target="'+esc(target)+'" data-value="'+esc(value)+'" aria-pressed="'+(String(value)===String(selected)?"true":"false")+'">'
   +(glyph?'<span class="rb-glyph">'+esc(glyph)+"</span>":"")+"<b>"+esc(label)+"</b>"+(sub?"<small>"+esc(sub)+"</small>":"")+"</button>"}
 function stepHead(n,title,sub){return '<div class="rb-step-head"><div class="rb-num">'+n+'</div><div><h2>'+esc(title)+"</h2><p>"+esc(sub)+"</p></div></div>"}
 var settingNotes={"Classic Solitaire":"Clean, timeless single stone","Six-Prong Solitaire":"Secure classic claw setting","Cathedral Solitaire":"Raised, elegant profile","Bezel Solitaire":"Smooth modern frame","Hidden Halo":"Sparkle beneath the centre","Halo":"Centre stone with diamond frame","Double Halo":"Maximum framed sparkle","Trilogy":"Past, present and future","Tapered Baguette Side Stone":"Baguette shoulders","Pavé Band":"Diamond-set band","Pavé Halo":"Halo with pavé band","Vintage Milgrain":"Fine vintage detailing"};
 var shapeGlyphs={"Round":"○","Oval":"⬭","Cushion":"▢","Emerald":"▭","Pear":"◐","Princess":"◇","Radiant":"⬔","Asscher":"⬒","Marquise":"⬩","Heart":"♡"};
 function metalSwatch(m){
  var c=/Rose/.test(m)?"#D9B19D":/White|Platinum/.test(m)?"#E7E7E2":"#C9A96A";
  return '<span class="rb-swatch" style="background:'+c+'"></span>'}
 function metalChoice(m){
  return '<button type="button" class="rb-choice'+(m===st.metal?" on":"")+'" data-act="rb-pick" data-target="rb-metal" data-value="'+esc(m)+'" aria-pressed="'+(m===st.metal?"true":"false")+'">'
   +metalSwatch(m)+"<b>"+esc(m)+"</b><small>"+(/Platinum/.test(m)?"950 platinum":/14K/.test(m)?"14 karat gold":"18 karat gold")+"</small></button>"}
 var h=pageHead("Ring Builder","Four easy steps — premium design, live price and automatic design code");
 h+='<div class="rb-layout"><aside class="rb-aside"><div class="rb-price-card">'
  +'<div class="rb-render"><div class="rb-ring" aria-hidden="true"></div><h3 id="rb-render-title">'+esc(st.setting)+'</h3><p id="rb-render-sub">'+esc(fmtN(st.carat,2)+"ct "+st.shape+" · "+st.origin+" · "+st.metal)+'</p><p class="small">Design preview — CAD render will replace this after design approval.</p></div>'
  +'<div class="rb-price-body"><small>One Final Price</small><div class="rb-total" id="rb-total">—</div>'
  +'<div class="rb-code"><small>Design Code</small><b id="rb-code">—</b></div>'
  +'<p class="rb-break" id="rb-break">Calculating price…</p></div></div></aside>';
 h+='<div class="rb-main">';
 /* Step 1 */
 h+='<section class="rb-step">'+stepHead(1,"Setting","Choose the ring design first.")
  +hiddenSel("rb-setting",settings,st.setting)
  +'<div class="rb-grid">'+settings.map(function(x){return choice("rb-setting",x,x,settingNotes[x]||"Made to order",st.setting)}).join("")+"</div></section>";
 /* Step 2 */
 h+='<section class="rb-step">'+stepHead(2,"Diamond","Shape, origin and carat — price updates instantly.")
  +hiddenSel("rb-shape",shapes,st.shape)+hiddenSel("rb-origin",["Lab-Grown","Natural"],st.origin)
  +hiddenSel("rb-carat",["0.25","0.50","0.75","1.00","1.50","2.00"],fmtN(st.carat,2))
  +'<div class="rb-label">Diamond Shape</div><div class="rb-grid compact">'
  +shapes.map(function(x){return choice("rb-shape",x,x,"",st.shape,shapeGlyphs[x]||"◆")}).join("")+"</div>"
  +'<div class="rb-label">Diamond Origin</div><div class="rb-grid">'
  +choice("rb-origin","Lab-Grown","Lab-Grown","Same brilliance, smarter value",st.origin)
  +choice("rb-origin","Natural","Natural","Earth-mined diamond",st.origin)+"</div>"
  +'<div class="rb-label">Carat Weight</div><div class="rb-grid compact">'
  +["0.25","0.50","0.75","1.00","1.50","2.00"].map(function(x){return choice("rb-carat",x,x+" ct","",fmtN(st.carat,2))}).join("")+"</div>"
  +'<details class="fold"><summary>Diamond details — colour, clarity, cut, certificate</summary><div class="fold-body"><div class="formgrid">'
  +fld("Diamond Colour",sel("rb-colour",["D–G (curated)","D","E","F","G","H"],st.colour))
  +fld("Diamond Clarity",sel("rb-clarity",["VVS (curated)","VVS1","VVS2","VS1","VS2","SI1"],st.clarity))
  +fld("Cut",sel("rb-cut",["Excellent","Very Good","Good","Ideal","Hearts & Arrows"],st.cut))
  +fld("Certificate Option",sel("rb-certificate",["No Certificate","DETARA Assurance Certificate (Softcopy)","GIA","IGI","Both"],st.certificate))
  +'</div><p class="muted">DETARA Assurance Certificate softcopy is included. GIA/IGI lab fee is extra only if selected — confirm with the customer before final quote.</p></div></details></section>';
 /* Step 3 */
 h+='<section class="rb-step">'+stepHead(3,"Metal & Size","Metal weight changes with ring size, so price stays correct.")
  +hiddenSel("rb-metal",metals,st.metal)
  +'<select class="rb-hidden-select" id="rb-size" data-change="rb-field" aria-hidden="true" tabindex="-1">'
  +ukRows.map(function(r){return '<option value="'+r[0]+'"'+(num(st.size)===r[0]?" selected":"")+">UK "+r[1]+" · US "+r[0]+" · EU "+fmtN(r[2],1)+"</option>"}).join("")+"</select>"
  +'<div class="rb-label">Metal</div><div class="rb-grid">'+metals.map(metalChoice).join("")+"</div>"
  +'<div class="rb-label">Ring Size</div><div class="rb-grid compact">'
  +ukRows.map(function(r){return choice("rb-size",String(r[0]),"UK "+r[1],"US "+fmtN(r[0],1).replace(/\.0$/,"")+" · EU "+fmtN(r[2],1),String(st.size))}).join("")+"</div>"
  +'<div class="btnrow" style="margin-top:12px"><button class="btn outline" data-act="goto" data-id="Ring Size Guide">Open Size Guide</button></div>'
  +'<details class="fold"><summary>Finishing touches — engraving and gift</summary><div class="fold-body"><div class="formgrid">'
  +fld("Engraving (optional)",'<input id="rb-engraving" maxlength="40" value="'+esc(st.engraving)+'" placeholder="Inside-band text">')
  +fld("Engraving Font",sel("rb-font",["Serif","Script","Block","None"],st.engravingFont))
  +fld("Gift",sel("rb-gift",["No Gift Pack","Signature Gift Pack","Gift Pack + Handwritten Card","Gift Wrap Only"],st.gift))
  +fld("Gift Message (optional)",'<input id="rb-gift-message" maxlength="200" value="'+esc(st.giftMessage)+'" placeholder="Handwritten card text">')
  +"</div></div></details></section>";
 /* Step 4 */
 h+='<section class="rb-step">'+stepHead(4,"Customer & Quote","Select or create the customer, then save the design code.")
  +'<div class="formgrid">'
  +fld("Customer",'<select id="rb-customer" data-change="inline-customer" data-prefix="rb"><option value="__new__">+ New Customer (create here)</option>'+activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===st.customerId?" selected":"")+">"+esc(str(c.name))+(c.country?" ("+esc(str(c.country))+")":"")+"</option>"}).join("")+"</select>")
  +inlineCustomerFields("rb")
  +fld("Sales Partner",'<select id="rb-partner" data-change="rb-field"><option value="">No Partner (direct)</option>'+activeList(S.partners).map(function(pt){return '<option value="'+esc(pt.id)+'"'+(pt.id===st.partnerId?" selected":"")+">"+esc(str(pt.name))+(pt.commissionPct?" · "+pt.commissionPct+"% commission":"")+"</option>"}).join("")+"</select>")
  +fld("Estimated Delivery",sel("rb-delivery",["3–4 weeks","4–6 weeks","6–8 weeks"],st.deliveryWeeks))
  +"</div>"
  +'<div class="rb-summary">'
  +'<div><span>Setting</span><b id="rb-sum-setting">'+esc(st.setting)+"</b></div>"
  +'<div><span>Diamond</span><b id="rb-sum-diamond">'+esc(fmtN(st.carat,2)+"ct "+st.shape+" · "+st.origin)+"</b></div>"
  +'<div><span>Metal & Size</span><b id="rb-sum-metal">'+esc(st.metal)+"</b></div>"
  +'<div><span>Estimated Delivery</span><b id="rb-sum-delivery">'+esc(st.deliveryWeeks)+"</b></div>"
  +'<div><span>Design Code</span><b id="rb-sum-code">—</b></div></div>'
  +'<button class="btn rb-save" data-act="rb-save">Save Design + Generate Quote Code</button>'
  +'<div class="btnrow" style="margin-top:10px"><button class="btn outline" data-act="goto" data-id="Consultations">Video Consultation</button>'
  +'<span class="muted">One rate card for website and ERP. VAT stays in the backend — customer sees one final price.</span></div></section>';
 h+="</div></div>";
 if(designs.length)h+='<div class="card" style="margin-top:16px"><h3>Saved Designs — Send Quote or Create Order</h3>'
  +'<p class="muted">'+designs.filter(function(d){return d.status==="Saved"}).length+' saved · '
  +designs.filter(function(d){return d.status==="Quote Sent"}).length+' quote sent · '
  +designs.filter(function(d){return d.status==="Converted"}).length+' converted to order</p></div>'
  +tbl(["Design Code","Customer","Design","Price","Status",""],designs.map(function(d){
   var acts='<button class="btn outline sm" data-act="rb-load" data-id="'+esc(d.id)+'">Open</button> '
    +'<button class="btn outline sm" data-act="rb-copy" data-id="'+esc(d.id)+'">Copy Code</button> ';
   if(d.status!=="Converted")acts+='<button class="btn outline sm" data-act="rb-quote" data-id="'+esc(d.id)+'">Send Quote</button> '
    +'<button class="btn sm" data-act="rb-convert" data-id="'+esc(d.id)+'">Create Order</button> '
    +'<button class="btn outline sm" data-act="rb-delete" data-id="'+esc(d.id)+'">Delete</button>';
   else acts+='<button class="btn outline sm" data-act="open-order" data-id="'+esc(d.orderId||"")+'">'+esc(d.orderId||"Order")+'</button>';
   return "<tr><td><span class='strong'>"+esc(d.designCode)+"</span></td><td>"+esc(str(d.customerName))+"</td><td>"
    +esc(fmtN(d.carat,2))+"ct "+esc(str(d.shape))+" "+esc(str(d.setting))+" · "+esc(str(d.origin))+" · "+esc(str(d.metal))+" · UK "+esc(str(d.ukSize))+"<br><span class='muted'>"+esc(str(d.colour||"D–G"))+" · "+esc(str(d.clarity||"VVS"))+" · "+esc(str(d.cut||"Excellent"))+" cut · "+esc(str(d.certificate||"IGI"))+" · Delivery "+esc(str(d.deliveryWeeks||"4–6 weeks"))+"</span>"
    +'</td><td class="num"><b>'+money(d.price)+"</b></td><td>"+pill(d.status)+"</td><td>"+acts+"</td></tr>"}).join(""),"");
 else h+='<div class="card" style="margin-top:16px"><p class="muted">No saved designs yet. Complete the four steps above and save — the quote code is generated automatically.</p></div>';
 h+='<details class="fold"><summary>Process — what happens after the quote</summary><div class="fold-body"><p class="muted" style="margin:0">1. Customer confirms with the <b>design code</b>. 2. <b>Create Order</b> creates the ERP order and CAD job at the fresh rate-card price. 3. CAD approval, production, QC, dispatch checklist and shipping follow the standard process. When the website builder goes live, design codes will arrive here automatically.</p></div></details>';
 setTimeout(refreshRbPrice,50);
 return h}

function vRingSizeGuide(){
 var rows=[[4,"H",46.8,14.9],[4.5,"I",48.0,15.3],[5,"J",49.3,15.7],[5.5,"K",50.6,16.1],[6,"L",51.9,16.5],[6.5,"M",53.1,16.9],[7,"N",54.4,17.3],[7.5,"O",55.7,17.7],[8,"P",57.0,18.1],[8.5,"Q",58.3,18.5],[9,"R",59.5,19.0],[9.5,"S",60.8,19.4],[10,"T",62.1,19.8]];
 var h=pageHead("Ring Size Guide","UK · US · EU size conversion — measure inside diameter in mm for the safest fit");
 h+='<div class="card"><h3>How to Measure</h3><p class="muted">1. Take a ring that already fits the same finger. 2. Measure the <b>inside diameter</b> in millimetres. 3. Match it below. Between sizes? Choose the larger size — DETARA offers one free resize within 60 days. Measure in the evening, not with cold hands.</p>'
  +'<div class="btnrow"><button class="btn outline" onclick="window.print()">Print Ring Size Guide</button></div></div>';
 h+=tbl(["UK Size","US Size","#EU (Circumference mm)","#Inside Diameter (mm)"],
   rows.map(function(r){return "<tr><td><span class='strong'>"+r[1]+'</span></td><td>'+fmtN(r[0],1).replace(/\.0$/,"")+'</td><td class="num">'+fmtN(r[2],1)+'</td><td class="num"><b>'+fmtN(r[3],1)+"</b></td></tr>"}).join(""),"");
 h+='<p class="muted">Not sure? Book a video consultation and we will size it with you before making begins.</p>';
 return h}
var benaviOrderId="";
function vBenavi(){
 // Personalisation = None orders never appear here — engraving preview step is skipped for them.
 var orders=arr(S.orders).filter(function(o){return num(o.stage)<6&&o.personalisation});
 if(!orders.some(function(x){return x.id===benaviOrderId}))benaviOrderId=orders.length?orders[0].id:"";
 var o=byId(orders,benaviOrderId)||orders[0]||{};
 var p=o.personalisation||{};
 var queue=arr(S.orders).filter(function(x){return x.personalisation});
 var benaviProducts=arr(S.products).filter(function(x){return x.category==="BENAVI by DETARA"});
 var h=pageHead("BENAVI Process","BENAVI by DETARA — personalised 925 sterling silver · engraving preview approval before making");
 h+='<div class="kpis">'+kpi("BENAVI Products",benaviProducts.length,"personalised silver","gold")
  +kpi("Personalisation Queue",queue.length,queue.filter(function(x){return x.personalisation.status==="Approved"}).length+" approved")
  +kpi("Preview Pending",queue.filter(function(x){return x.personalisation.status!=="Approved"}).length,"production blocked until approved",queue.some(function(x){return x.personalisation.status!=="Approved"})?"gold":"green")+"</div>";
 if(!orders.length)h+='<div class="card"><h3>Personalisation — Engraving Preview</h3><p class="muted">No personalisation orders right now. Orders with Personalisation = None skip this step completely — no engraving options, no preview approval, production goes straight ahead.</p></div>';
 else h+='<div class="card"><h3>Personalisation — Engraving Text / Font / Preview Approval</h3><div class="formgrid">'
  +'<div class="field"><label>Order</label><select id="bn-order" data-change="benavi-order">'+orders.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===o.id?" selected":"")+">"+esc(x.id)+" — "+esc(str(x.customer||x.customerName))+"</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Engraving Text</label><input id="bn-text" maxlength="60" value="'+esc(str(p.text||o.engraving||""))+'" placeholder="e.g. Aarav ♥ 14.02.2026"></div>'
  +'<div class="field"><label>Font</label><select id="bn-font">'+opts(["Serif","Script","Sans","Typewriter"],p.font||"Serif")+"</select></div>"
  +'<div class="field"><label>Name</label><input id="bn-name" value="'+esc(str(p.name||""))+'" placeholder="Name to engrave"></div>'
  +'<div class="field"><label>Date (calendar)</label><input id="bn-date" type="date" value="'+esc((function(d){d=str(d||"");var m=d.match(/^(\\d{2})\\.(\\d{2})\\.(\\d{4})$/);return m?m[3]+"-"+m[2]+"-"+m[1]:d.slice(0,10)})(p.date))+'"></div>'
  +'<div class="field"><label>Photo File Name</label><input id="bn-photo" value="'+esc(str(p.photoName||""))+'" placeholder="customer-photo.jpg"></div>'
  +'<div class="field"><label>Size / Length</label><input id="bn-size" value="'+esc(str(p.sizeLength||""))+'" placeholder="Ring US 7 · Chain 45cm"></div>'
  +'<div class="field"><label>Gift Wrap</label><select id="bn-gift">'+opts(["No","Yes"],p.giftWrap?"Yes":"No")+"</select></div>"
  +'<div class="field"><label>Gift Message</label><input id="bn-msg" maxlength="200" value="'+esc(str(p.giftMessage||""))+'" placeholder="Handwritten card text"></div>'
  +'</div><div id="bn-preview" style="margin:14px 0;padding:22px;border:1px solid var(--line);border-radius:14px;background:var(--stone);text-align:center">'
  +'<div class="muted small">ENGRAVING PREVIEW</div><div id="bn-preview-text" style="font-size:28px;margin-top:6px">'+esc(str(p.text||o.engraving||"Your engraving"))+"</div>"
  +'<div class="muted small" id="bn-preview-sub">'+esc(str(p.name||""))+(p.date?" · "+esc(str(p.date)):"")+"</div></div>"
  +'<p class="muted">Status: <b>'+esc(str(p.status||"Not set"))+'</b> — production cannot start until the customer approves this exact preview. Personalised items: <b>no change-of-mind return</b>; remake only for our mistake or manufacturing defect.</p>'
  +'<div class="btnrow"><button class="btn outline" data-act="benavi-save">Save Draft</button>'
  +'<button class="btn" data-act="benavi-send">Send Preview to Customer</button>'
  +(p.status==="Preview Sent"?'<button class="btn" data-act="benavi-approve">Customer Approved ✓</button><button class="btn outline" data-act="benavi-change">Change Requested</button>':"")
  +"</div></div>";
 h+='<div class="grid2"><div class="card"><h3>Silver Hallmark + Tarnish Care</h3><p class="muted">925 sterling silver at/over <b>7.78g</b> needs a UK Assay Office hallmark before UK sale (Indian BIS is not a substitute) — track it in Hallmarking, dispatch stays blocked. Every BENAVI parcel includes a tarnish-care card: store dry in the pouch, keep away from perfume/water, polish with the soft cloth provided.</p><button class="btn outline sm" data-act="goto" data-id="Hallmarking">Open Hallmarking</button></div>'
  +'<div class="card"><h3>Stock vs Made to Order</h3><p class="muted">Plain BENAVI pieces can hold small finished stock. <b>Personalised pieces are always made to order</b> after preview approval — no finished stock, no return, remake only for our error/defect. India: stock + personalisation in Surat. Europe: made-to-order shipped DDP, HS <b>7113.11</b> (silver), VAT backend-only, one final price.</p></div></div>';
 h+='<div class="card"><h3>India / Europe Process</h3><p class="muted"><b>India:</b> order → preview approval → engraving → QC photo → gift wrap/message → dispatch. <b>Europe (UK/Norway):</b> order → preview approval → engraving → hallmark (if ≥7.78g) → QC photo → customs HS 7113.11 DDP → insured dispatch with tracking. Same preview-approval rule both sides.</p></div>';
 if(queue.length)h+=tbl(["Order","Customer","Engraving","Font","Gift","Status"],queue.map(function(x){var q=x.personalisation;
   return "<tr><td><span class='strong'>"+esc(x.id)+"</span></td><td>"+esc(str(x.customer||x.customerName))+"</td><td>"+esc(str(q.text||q.name||"—"))+"</td><td>"+esc(str(q.font))+"</td><td>"+(q.giftWrap?"Gift wrap ✓":"—")+"</td><td>"+pill(q.status)+"</td></tr>"}).join(""),"");
 return h}
function growthExtras(){
 var ann=anniversaryList(),refs=arr(S.referrals);
 var h="<h2 style='margin:14px 0 10px'>Anniversary Reminders — Next 60 Days</h2>";
 h+=tbl(["Customer","Anniversary","#Days Left","Referral Code","Action"],
  ann.map(function(x){return "<tr><td><b>"+esc(str(x.customer.name))+"</b><br><span class='muted'>"+esc(str(x.customer.country))+" · "+esc(str(x.customer.email||""))+"</span></td>"
   +"<td>"+esc(fmtDate(x.next))+'</td><td class="num">'+x.days+"</td><td>"+esc(str(x.customer.referralCode||"—"))+"</td>"
   +'<td><button class="btn sm" data-act="anniversary-remind" data-id="'+esc(x.customer.id)+'">Send Reminder</button> <button class="btn outline sm" data-act="open-customer" data-id="'+esc(x.customer.id)+'">Open Customer</button></td></tr>'}).join(""),
  "No anniversaries in the next 60 days.");
 h+='<p class="muted">Send a greeting and a next-piece suggestion before the anniversary — earrings/pendant to match the ring. Live email/WhatsApp connects in Phase 4.</p>';
 h+="<h2 style='margin:14px 0 10px'>Referrals — Code, Benefit & Status</h2>";
 h+='<div class="card"><h3>Record a Referral</h3><div class="formgrid">'
  +'<div class="field"><label>Referring Customer</label><select id="ref-referrer">'
  +activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(str(c.name))+" ("+esc(str(c.referralCode||""))+")</option>"}).join("")+'</select></div>'
  +'<div class="field"><label>Referred Name *</label><input id="ref-name" placeholder="Friend name"></div>'
  +'<div class="field"><label>Referred Email</label><input id="ref-email" type="email" placeholder="friend@example.com"></div>'
  +'<div class="field"><label>Benefit</label><input id="ref-benefit" value="£50 store credit each on first order"></div>'
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="referral-create" style="min-height:48px">Record Referral</button></div></div>';
 h+=tbl(["Referrer","Code","Referred","Benefit","Status","Actions"],
  refs.map(function(r){
   var acts='<div class="btnrow"><button class="btn outline sm" data-act="referral-copy" data-id="'+esc(r.code)+'">Copy Code</button>';
   if(r.status==="Pending")acts+='<button class="btn sm" data-act="referral-status" data-id="'+esc(r.id)+'" data-status="Ordered">Mark Ordered</button>';
   if(r.status==="Ordered")acts+='<button class="btn sm" data-act="referral-status" data-id="'+esc(r.id)+'" data-status="Credit Issued">Issue Credit</button>';
   acts+="</div>";
   return "<tr><td><b>"+esc(str(r.referrerName))+"</b></td><td>"+esc(str(r.code))+"</td>"
    +"<td>"+esc(str(r.referredName))+'<br><span class="muted">'+esc(str(r.referredEmail||""))+"</span></td>"
    +"<td>"+esc(str(r.benefit))+"</td><td>"+pill(r.status)+"</td><td>"+acts+"</td></tr>"}).join(""),
  "No referrals yet.");
 return h}


var returnOrderId=null,returnType='Refund';
/* ---- Return Desk: refund / exchange / resize / repair, simple steps ---- */
function returnStepButtons(r){
 var b='<div class="btnrow">';
 function btn(step,label,cls){return '<button class="btn '+(cls||"")+' sm" style="min-height:48px" data-act="return-step" data-id="'+esc(r.id)+'" data-step="'+step+'">'+label+"</button>"}
 if(r.status==="Requested"||r.status==="Under Review")b+=btn("approve","✓ Approve")+btn("decline","Decline","danger");
 if(/Approved/.test(r.status)&&r.pickupStatus==="Not Booked")b+=btn("book-pickup","📦 Book Pickup");
 if(r.pickupStatus&&/Booked/.test(r.pickupStatus))b+=btn("received","✓ Item Received");
 if(/Received/.test(r.status))b+=btn("qc-pass","✓ QC Pass")+btn("qc-fail","✕ QC Fail","danger");
 if(r.qcStatus==="Passed"&&r.type==="Refund"&&r.refundStatus!=="Paid")b+=btn("refund-paid","💷 Pay Refund");
 if(r.qcStatus==="Passed"&&r.type==="Exchange"&&!/Dispatched/.test(r.status))b+=btn("exchange-dispatch","➤ Dispatch Exchange");
 if((r.refundStatus==="Paid"||/Dispatched/.test(r.status))&&r.stockStatus!=="Back in Stock")b+=btn("stock-back","↩ Add Back to Stock","outline");
 if(r.status!=="Closed"&&(r.refundStatus==="Paid"||r.stockStatus==="Back in Stock"||/Declined/.test(r.status)))b+=btn("close","Close Case","outline");
 return b+"</div>"}
function returnCard(r){
 var w=r.warranty||{};
 return '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">'
  +'<div><b>'+esc(r.id)+"</b> · "+pill(r.type)+" "+pill(r.status)
  +'<div class="muted">'+esc(r.orderId)+" · "+esc(str(r.customerName))+" · "+esc(r.reason)+(r.detail?" — "+esc(r.detail):"")+"</div></div>"
  +'<div style="text-align:right"><b>'+money(r.refundAmount)+'</b><div class="muted">'+esc(str(r.refundMethod))+"</div></div></div>"
  +'<div class="kv" style="margin-top:10px">'
  +kv("Pickup",esc(str(r.pickupStatus||"Not Booked")))+kv("Return QC",esc(str(r.qcStatus||"Pending")))
  +kv("Refund Status",esc(str(r.refundStatus||"Not Started"))+(r.refundPaidAt?" · "+esc(fmtDate(r.refundPaidAt)):""))
  +kv("Stock",esc(str(r.stockStatus||"Not Returned")))
  +kv("Commission",r.commissionReversed?"Reversed ✓":"—")
  +kv("Warranty",w.warrantyEnd?(w.inWarranty?"In warranty until "+esc(fmtDate(w.warrantyEnd)):"Ended "+esc(fmtDate(w.warrantyEnd))):"—")
  +"</div>"
  +'<p class="muted" style="margin:8px 0">'+esc(str(r.rule||""))+'</p>'
  +'<p style="margin:8px 0"><b>Customer sees:</b> '+esc(str(r.customerStatus||r.status))+"</p>"
  +(r.type==="Refund"&&r.refundStatus!=="Paid"
    ?'<div class="formgrid"><div class="field"><label>Refund Amount (£)</label><input id="refund-amount-'+esc(r.id)+'" type="number" min="0" step="1" value="'+esc(str(r.refundAmount))+'"></div>'
     +'<div class="field"><label>Refund Method</label><select id="refund-method-'+esc(r.id)+'">'+opts(["Original payment method","Bank transfer","Store credit"],r.refundMethod)+"</select></div></div>"
    :"")
  +returnStepButtons(r)+"</div>"}
function vReturnDesk(){
 var o=byId(S.orders,returnOrderId)||S.orders[0];
 if(!o)return pageHead("Return / Refund / Repair","No order selected.");
 returnOrderId=o.id;
 var w=null;
 var cases=arr(S.returns).filter(function(r){return r.orderId===o.id});
 var tickets=arr(S.afterSales).filter(function(t){return t.orderId===o.id});
 if(cases[0]&&cases[0].warranty)w=cases[0].warranty;
 var types=["Refund","Exchange","Resize","Repair"];
 var reasons={Refund:["Changed mind","Wrong ring size","Not as expected","Manufacturing defect","Damaged in delivery","Proposal cancelled"],
  Exchange:["Wrong ring size","Different metal colour","Different design","Manufacturing defect"],
  Resize:["Ring too small","Ring too big"],Repair:["Stone loose","Scratch / polish","Bent band","Prong damage","Manufacturing defect"]};
 var h=pageHead("Return / Refund / Repair","Simple steps: request → approve → pickup → QC → refund/exchange → stock back. Customer tracking updates at every step.",
  '<button class="btn outline" data-act="nav" data-id="Orders">← Orders</button>');
 h+='<div class="card"><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">'+orderThumb(o,84)
  +'<div><h3 style="margin:0">'+esc(o.id)+" — "+esc(spec(o))+'</h3><div class="muted">'
  +esc(str(o.customer))+" · "+esc(str(o.metal))+" · Size US "+esc(str(o.size))+" · Paid "+money(o.paid)+" of "+money(o.price)
  +" · Delivered "+esc(fmtDate(o.delivery))+(o.engraving?" · Engraving: "+esc(o.engraving)+" (personalised)":"")+"</div>"
  +(w?'<div style="margin-top:6px">'+pill(w.inWarranty?"In Warranty until "+fmtDate(w.warrantyEnd):"Warranty ended "+fmtDate(w.warrantyEnd))
      +" "+pill(w.freeResize?"Free Resize until "+fmtDate(w.freeResizeUntil):"Resize chargeable")+"</div>"
     :'<div class="muted" style="margin-top:6px">Warranty: 2 years from delivery · Free first resize within 60 days. Exact dates show once a case is created.</div>')
  +"</div></div></div>";
 h+='<div class="card"><h3>1 · What does the customer want?</h3><div style="display:flex;flex-wrap:wrap;gap:10px">'
  +types.map(function(t){return '<button data-act="return-type" data-type="'+t+'" style="flex:1 1 140px;min-height:64px;border-radius:14px;cursor:pointer;font-size:17px;font-weight:700;border:2px solid '
    +(returnType===t?"var(--gold)":"var(--line)")+";background:"+(returnType===t?"var(--sand)":"var(--surface)")+';color:var(--ink)">'
    +({Refund:"💷 Refund",Exchange:"⇄ Exchange",Resize:"◎ Resize",Repair:"⚒ Repair"})[t]+"</button>"}).join("")
  +'</div><div class="formgrid" style="margin-top:14px">'
  +'<div class="field"><label>2 · Reason</label><select id="ret-reason">'+opts(reasons[returnType],reasons[returnType][0])+"</select></div>"
  +'<div class="field"><label>Detail (optional)</label><input id="ret-detail" placeholder="e.g. size 7 to 8, stone loose"></div>'
  +(returnType==="Refund"?'<div class="field"><label>Refund Method</label><select id="ret-method">'+opts(["Original payment method","Bank transfer","Store credit"],"Original payment method")+"</select></div>":"")
  +'</div><button class="btn" data-act="return-create" style="display:block;width:100%;min-height:60px;font-size:17px;margin-top:14px">3 · Create '+esc(returnType)+' Request</button>'
  +'<p class="muted" style="margin:10px 0 0">Next steps appear on the case below: Approve → Book Pickup → Item Received → QC Pass → '
  +(returnType==="Exchange"?"Dispatch Exchange":returnType==="Refund"?"Pay Refund":"Workshop → Dispatch Back")
  +' → Stock Back → Close. Partner commission reverses automatically on a paid refund.</p></div>';
 if(cases.length){h+="<h2 style='margin:14px 0 10px'>Cases for this Order</h2>"+cases.map(returnCard).join("")}
 if(tickets.length){
  h+="<h2 style='margin:14px 0 10px'>After-Sales Tickets</h2>"
   +tbl(["Ticket","Type","Issue","#Cost","Status","Customer Sees",""],
    tickets.map(function(t){return "<tr><td><b>"+esc(t.id)+"</b><br><span class='muted'>due "+esc(fmtDate(t.due))+"</span></td>"
     +"<td>"+pill(t.type)+"</td><td>"+esc(t.issue)+'<br><span class="muted">'+esc(str(t.commsNote||""))+"</span></td>"
     +'<td class="num">'+(num(t.cost)?money(t.cost):"Free")+"</td><td>"+pill(t.status)+"</td>"
     +"<td>"+esc(str(t.customerStatus||t.status))+"</td>"
     +'<td><button class="btn outline sm" style="min-height:48px" data-act="aftersales-next" data-id="'+esc(t.id)+'"'+(t.status==="Closed"?" disabled":"")+">Next Status →</button></td></tr>"}).join(""),
    "No tickets.")}
 return h}


var selQuotePrint="";
function vQuoteSheet(){
 var q=byId(S.partnerQuotes,selQuotePrint)||arr(S.partnerQuotes)[0];if(q)selQuotePrint=q.id;
 if(!q)return pageHead("Quotation","Quote not found.")+'<button class="btn outline" data-act="quote-back">← Back</button>';
 var rows=arr(q.items).map(function(i){
  var prod=byId(S.products,i.productId)||arr(S.products).filter(function(p){return p.name===i.name})[0];
  var img=prod&&(arr(prod.images)[0]||prod.imageUrl);
  return "<tr><td>"+(img?'<img src="'+esc(img)+'" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid #D5D0C7">':'<span style="font-family:Georgia,serif;font-size:28px">◆</span>')
   +"</td><td><b>"+esc(i.name)+"</b><br><span class='muted'>"+esc(i.metal)+(num(i.carat)?" · "+esc(i.carat)+"ct "+esc(i.origin):"")+" · US size "+esc(i.size)+"</span></td>"
   +'<td class="num">'+esc(i.qty)+'</td><td class="num"><b>'+money(num(i.price)*num(i.qty||1))+"</b></td></tr>"}).join("");
 return '<div class="btnrow no-print" style="margin-bottom:12px"><button class="btn outline" data-act="quote-back">← Back</button>'
  +'<button class="btn" data-act="print-quote" style="min-height:48px">🖨 Print / Save PDF</button></div>'
  +'<div class="card printdoc" id="quoteSheet">'+docHead("Quotation",q.id+" · Valid until "+str(q.expiryDate))
  +'<div class="kv">'+kv("Prepared For",esc(str(q.customerName))+"<br>"+esc(q.customerAddress||fmtAddr(q.shippingAddress||{})))
  +kv("Prepared By",esc(str(q.partnerName||"DETARA"))+"<br><span class='muted'>DETARA Sales Partner</span>")
  +kv("Quote Date",esc(fmtDate(q.createdAt)))+kv("Validity","7 days — until "+esc(str(q.expiryDate)))+"</div>"
  +tbl(["","Piece","#Qty","#Amount"],rows,"No items.")
  +'<div class="doctotals"><p style="margin:4px 0;font-size:17px">Total — one final price <b style="float:right">'+money(q.total)+'</b></p>'
  +'<p class="muted small" style="margin:6px 0 0">VAT and delivery duties are included in the final price where applicable — no extra charges on delivery (DDP).</p></div>'
  +'<p class="muted" style="margin-top:18px">Made to order in our atelier. Your piece is crafted for you after confirmation; the final price is locked once the order is approved.</p>'
  +docFoot("Thank you — we would be honoured to craft your piece.")+"</div>"}

`;
