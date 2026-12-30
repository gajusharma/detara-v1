export const HTML2B = `/* ---------- Storefront / Offers / VIP / Credit / Preview ---------- */
var editBannerId="",editCouponId="",editCampaignId="",previewCountry="UK",previewMode="Published";
function bannerForm(){
 var b=byId(arr(S.banners),editBannerId)||{};
 return '<div class="card"><h3>'+(editBannerId?"Edit Banner":"Add Banner")+'</h3><div class="formgrid">'
 +fld2("Headline",inp("bn-headline",b.headline,"text","Homepage headline"))
 +fld2("Subtext",inp("bn-subtext",b.subtext))
 +fld2("CTA Text",inp("bn-cta",b.ctaText||"Design Your Ring"))
 +fld2("CTA Link",inp("bn-link",b.ctaLink||"/ring-builder"))
 +fld2("Country",sel2("bn-country",["All","UK","Norway"],b.country||"All"))
 +fld2("Placement",sel2("bn-placement",["Homepage","Category","BENAVI"],b.placement||"Homepage"))
 +fld2("Start",inp("bn-start",b.start||todayStr(),"date"))
 +fld2("End",inp("bn-end",b.end||"","date"))
 +fld2("Status",sel2("bn-status",["Draft","Published"],b.status||"Draft"))
 +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="banner-save">'+(editBannerId?"Save Banner":"Add Banner")+'</button>'
 +(editBannerId?'<button class="btn outline" data-act="banner-edit" data-id="">Cancel Edit</button>':"")
 +'<span class="muted">Draft banners do not show on the live storefront. Publish when ready.</span></div></div>'}
function vStorefront(){
 var ann=S.announcement||{},pop=S.popup||{},links=S.links||{menu:[],footer:[],social:{}};
 var h=pageHead("Storefront Control","Banners, announcement bar, popup, pages and links — what the customer sees",
  '<button class="btn outline" data-act="goto" data-id="Frontend Preview">Frontend Preview →</button>');
 h+='<div class="kpis">'+kpi("Banners",arr(S.banners).length,arr(S.banners).filter(function(b){return b.status==="Published"}).length+" published","gold")
  +kpi("Announcement",ann.on?"ON":"OFF",str(ann.country||"All"),ann.on?"green":"")
  +kpi("Popup Offer",pop.on?"ON":"OFF",str(pop.offerCode||""),pop.on?"green":"")
  +kpi("Pages",arr(S.pages).length,arr(S.pages).filter(function(p){return p.status==="Published"}).length+" published")+"</div>";
 h+=bannerForm();
 h+="<h3>Banners</h3>"+tbl(["Headline","Placement","Country","Dates","Status",""],
  arr(S.banners).map(function(b){return "<tr><td><span class='strong'>"+esc(str(b.headline))+"</span><br><span class='muted'>"+esc(str(b.subtext))+" · "+esc(str(b.ctaText))+" → "+esc(str(b.ctaLink))+"</span></td>"
   +"<td>"+pill(b.placement)+"</td><td>"+esc(str(b.country))+"</td><td class='nowrap'>"+esc(fmtDate(b.start))+" → "+esc(fmtDate(b.end))+"</td><td>"+pill(b.status)+"</td>"
   +"<td><div class='btnrow'><button class='btn outline sm' data-act='banner-edit' data-id='"+esc(b.id)+"'>Edit</button>"
   +"<button class='btn outline sm' data-act='banner-toggle' data-id='"+esc(b.id)+"'>"+(b.status==="Published"?"Unpublish":"Publish")+"</button>"
   +"<button class='btn danger sm' data-act='banner-delete' data-id='"+esc(b.id)+"'>Delete</button></div></td></tr>"}).join(""),"No banners yet.");
 h+='<div class="grid2"><div class="card"><h3>Announcement Bar</h3><div class="formgrid">'
  +fld2("Message",inp("an-text",ann.text))+fld2("Country",sel2("an-country",["All","UK","Norway"],ann.country||"All"))
  +fld2("Link",inp("an-link",ann.link||"/shipping"))
  +fld2("On / Off",sel2("an-on",["On","Off"],ann.on?"On":"Off"))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="announcement-save">Save Announcement</button></div></div>';
 h+='<div class="card"><h3>Popup Offer</h3><div class="formgrid">'
  +fld2("Headline",inp("pp-headline",pop.headline))+fld2("Text",inp("pp-text",pop.text))
  +fld2("Offer Code",inp("pp-code",pop.offerCode))
  +fld2("Delay (seconds)",inp("pp-delay",pop.delaySeconds,"number"))
  +fld2("Frequency",sel2("pp-freq",["Once per visitor","Every visit","Once per day"],pop.frequency||"Once per visitor"))
  +fld2("On / Off",sel2("pp-on",["On","Off"],pop.on?"On":"Off"))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="popup-save">Save Popup</button></div></div></div>';
 h+="<h3>Pages</h3>"+arr(S.pages).map(function(pg){
  return '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3 style="border:0;padding:0">'+esc(str(pg.title))+' <span class="muted">/'+esc(str(pg.slug))+"</span></h3>"+pill(pg.status)+"</div>"
  +'<div class="formgrid">'+fld2("Title",inp("pg-title-"+pg.slug,pg.title))
  +fld2("Status",sel2("pg-status-"+pg.slug,["Draft","Published"],pg.status||"Draft"))+"</div>"
  +'<div class="field" style="margin-top:10px"><label>Page Text</label><textarea id="pg-body-'+esc(pg.slug)+'" rows="3" style="width:100%">'+esc(str(pg.body))+"</textarea></div>"
  +'<div class="btnrow" style="margin-top:10px"><button class="btn outline sm" data-act="page-save" data-id="'+esc(pg.slug)+'">Save Page</button></div></div>'}).join("");
 h+='<div class="card"><h3>Menu / Footer / Social Links</h3><div class="formgrid">'
  +fld2("Menu (comma separated)",inp("lk-menu",arr(links.menu).join(", ")))
  +fld2("Footer (comma separated)",inp("lk-footer",arr(links.footer).join(", ")))
  +fld2("Instagram",inp("lk-instagram",(links.social||{}).instagram))
  +fld2("Facebook",inp("lk-facebook",(links.social||{}).facebook))
  +fld2("Pinterest",inp("lk-pinterest",(links.social||{}).pinterest))
  +fld2("YouTube",inp("lk-youtube",(links.social||{}).youtube))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="links-save">Save Links</button></div></div>';
 return h}
function couponForm(){
 var c=byId(arr(S.coupons),editCouponId)||{};
 return '<div class="card"><h3>'+(editCouponId?"Edit Coupon":"Add Coupon")+'</h3><div class="formgrid">'
 +fld2("Code",inp("cp-code",c.code,"text","WELCOME10"))
 +fld2("Type",sel2("cp-type",["Percent","Fixed"],c.type||"Percent"))
 +fld2("Value (% or £)",inp("cp-value",c.value,"number"))
 +fld2("Minimum Order (£)",inp("cp-min",c.minOrder,"number"))
 +fld2("Expiry",inp("cp-expiry",c.expiry||"","date"))
 +fld2("Usage Limit",inp("cp-limit",c.usageLimit,"number"))
 +fld2("Audience",sel2("cp-audience",["All","VIP","Norway","UK","First Order"],c.audience||"All"))
 +fld2("Status",sel2("cp-status",["Active","Paused","Draft"],c.status||"Active"))
 +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="coupon-save">'+(editCouponId?"Save Coupon":"Add Coupon")+'</button>'
 +(editCouponId?'<button class="btn outline" data-act="coupon-edit" data-id="">Cancel Edit</button>':"")+"</div></div>"}
function campaignForm(){
 var c=byId(arr(S.campaigns),editCampaignId)||{};
 var cats=arr(S.categories).map(function(x){return x.name});
 return '<div class="card"><h3>'+(editCampaignId?"Edit Sale Campaign":"Add Sale Campaign")+'</h3><div class="formgrid">'
 +fld2("Campaign Name",inp("cm-name",c.name,"text","Proposal Season Sale"))
 +fld2("Target Type",sel2("cm-ttype",["Category","Product"],c.targetType||"Category"))
 +fld2("Target (category / product)",sel2("cm-target",["All Products"].concat(cats).concat(arr(S.products).slice(0,40).map(function(x){return x.name})),c.target||"All Products"))
 +fld2("Discount %",inp("cm-percent",c.percent,"number"))
 +fld2("Start",inp("cm-start",c.start||todayStr(),"date"))
 +fld2("End",inp("cm-end",c.end||"","date"))
 +fld2("Free Shipping Over (£)",inp("cm-ship",c.freeShippingThreshold,"number"))
 +fld2("Free Gift",sel2("cm-gift",["None","Free engraving","Free resize","Gift wrap","Free shipping"],c.freeGift||"None"))
 +fld2("Status",sel2("cm-status",["Draft","Active","Paused"],c.status||"Draft"))
 +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="campaign-save">'+(editCampaignId?"Save Campaign":"Add Campaign")+'</button>'
 +(editCampaignId?'<button class="btn outline" data-act="campaign-edit" data-id="">Cancel Edit</button>':"")+"</div></div>"}
function marginGuardHtml(){
 return '<div class="card"><h3>Margin Guard — Sale + Coupon Stacking</h3>'
 +'<p class="small" style="margin-top:0">Rule decided earlier: sale + coupon can stack only if final margin stays at or above <b>25%</b>. Below that, stacking is blocked.</p>'
 +'<div class="formgrid">'
 +fld2("Price (£)",'<input id="mg-price" type="number" value="1393" data-change="margin-guard">')
 +fld2("Cost (£)",'<input id="mg-cost" type="number" value="808" data-change="margin-guard">')
 +fld2("Sale %",'<input id="mg-sale" type="number" value="10" data-change="margin-guard">')
 +fld2("Coupon Code",'<select id="mg-coupon" data-change="margin-guard"><option value="">No coupon</option>'
   +arr(S.coupons).map(function(c){return '<option value="'+esc(c.code)+'">'+esc(c.code)+" ("+esc(c.type)+" "+esc(c.value)+(c.type==="Percent"?"%":" £")+")</option>"}).join("")+"</select>")
 +'</div><div id="mg-result" style="margin-top:12px"></div></div>'}
function refreshMarginGuard(){
 var el=document.getElementById("mg-result");if(!el)return;
 function v(id){var e=document.getElementById(id);return e?e.value:""}
 var price=num(v("mg-price")),cost=num(v("mg-cost")),sale=num(v("mg-sale"));
 var code=v("mg-coupon"),coupon=arr(S.coupons).filter(function(c){return c.code===code})[0];
 var cpPct=coupon&&coupon.type==="Percent"?num(coupon.value):0;
 var cpFixed=coupon&&coupon.type!=="Percent"?num(coupon.value):0;
 var revenue=Math.max(0,price*(1-sale/100)*(1-cpPct/100)-cpFixed);
 var margin=revenue>0?(revenue-cost)/revenue*100:-100;
 var ok=margin>=25;
 el.innerHTML='<div class="alert '+(ok?"blue":"red")+'"><span>'+(ok?"✓":"✕")+"</span><span>Price "+money(price)+" → after sale "+sale+"%"
  +(coupon?" + coupon "+esc(code):"")+" = <b>"+money(revenue)+"</b> · cost "+money(cost)+" · profit <b>"+money(revenue-cost)
  +"</b> · margin <b>"+(Math.round(margin*10)/10)+"%</b> — "
  +(ok?"at or above the 25% floor, stacking allowed.":"<b>BLOCKED</b> — below the 25% floor, sale + coupon cannot stack at this discount.")
  +"</span></div>"}
function vOffers(){
 var h=pageHead("Offers & Promotions","Coupons, sale campaigns, free shipping/gift and the 25% margin guard");
 h+='<div class="kpis">'+kpi("Coupons",arr(S.coupons).length,arr(S.coupons).filter(function(c){return c.status==="Active"}).length+" active","gold")
  +kpi("Coupon Uses",sum(arr(S.coupons),function(c){return c.used}),"total redemptions")
  +kpi("Sale Campaigns",arr(S.campaigns).length,arr(S.campaigns).filter(function(c){return c.status==="Active"}).length+" active","gold")
  +kpi("Margin Floor","25%","stacking guard","gold")+"</div>";
 h+=marginGuardHtml();
 h+=couponForm();
 h+="<h3>Coupons</h3>"+tbl(["Code","Discount","Min Order","Audience","Expiry","Usage","Status",""],
  arr(S.coupons).map(function(c){return "<tr><td><span class='strong'>"+esc(str(c.code))+"</span></td><td>"+esc(str(c.type))+" "+esc(c.value)+(c.type==="Percent"?"%":" £")+'</td><td class="num">'+money(c.minOrder)+"</td><td>"+pill(c.audience)+"</td><td>"+esc(fmtDate(c.expiry))+"</td><td>"+esc(c.used)+" / "+esc(c.usageLimit)+"</td><td>"+pill(c.status)+"</td>"
   +"<td><div class='btnrow'><button class='btn outline sm' data-act='coupon-edit' data-id='"+esc(c.id)+"'>Edit</button>"
   +"<button class='btn outline sm' data-act='coupon-toggle' data-id='"+esc(c.id)+"'>"+(c.status==="Active"?"Pause":"Activate")+"</button>"
   +"<button class='btn danger sm' data-act='coupon-delete' data-id='"+esc(c.id)+"'>Delete</button></div></td></tr>"}).join(""),"No coupons yet.");
 h+=campaignForm();
 h+="<h3>Sale Campaigns</h3>"+tbl(["Campaign","Target","Discount","Dates","Free Shipping / Gift","Status",""],
  arr(S.campaigns).map(function(c){return "<tr><td><span class='strong'>"+esc(str(c.name))+"</span></td><td>"+pill(c.targetType)+" "+esc(str(c.target))+'</td><td class="num">'+esc(c.percent)+"%</td><td class='nowrap'>"+esc(fmtDate(c.start))+" → "+esc(fmtDate(c.end))+"</td><td>"
   +(num(c.freeShippingThreshold)?"Free shipping over "+money(c.freeShippingThreshold):"—")+(c.freeGift?"<br><span class='muted'>"+esc(str(c.freeGift))+"</span>":"")+"</td><td>"+pill(c.status)+"</td>"
   +"<td><div class='btnrow'><button class='btn outline sm' data-act='campaign-edit' data-id='"+esc(c.id)+"'>Edit</button>"
   +"<button class='btn outline sm' data-act='campaign-toggle' data-id='"+esc(c.id)+"'>"+(c.status==="Active"?"Pause":"Activate")+"</button></div></td></tr>"}).join(""),"No campaigns yet.");
 return h}
function daysUntil(d){if(!d)return null;var t=new Date(todayStr()+"T00:00:00Z"),x=new Date(String(d).slice(0,10)+"T00:00:00Z");return Math.round((x-t)/86400000)}
function vVip(){
 var vs=S.vipSettings||{thresholds:{VIP:3000,VVIP:8000},benefits:{}};
 var ben=vs.benefits||{};
 var vips=S.customers.filter(function(c){return c.tier==="VIP"||c.tier==="VVIP"});
 var reminders=[];
 S.customers.forEach(function(c){
  [["Birthday",c.birthday],["Anniversary",c.anniversary]].forEach(function(pair){
   var d=daysUntil(pair[1]);if(d!==null&&d>=0&&d<=90)reminders.push({c:c,kind:pair[0],date:pair[1],days:d})})});
 reminders.sort(function(a,b){return a.days-b.days});
 var h=pageHead("VIP Clients","Tiers auto by lifetime spend, manual override in customer edit");
 h+='<div class="kpis">'+kpi("VIP",S.customers.filter(function(c){return c.tier==="VIP"}).length,"spend ≥ "+money(vs.thresholds.VIP),"gold")
  +kpi("VVIP",S.customers.filter(function(c){return c.tier==="VVIP"}).length,"spend ≥ "+money(vs.thresholds.VVIP),"gold")
  +kpi("Regular",S.customers.filter(function(c){return c.tier==="Regular"||!c.tier}).length,"")
  +kpi("Reminders (90d)",reminders.length,"birthday / anniversary","gold")+"</div>";
 h+='<div class="card"><h3>VIP Settings & Benefits</h3><div class="formgrid">'
  +fld2("VIP Threshold — spend (£)",inp("vip-th",vs.thresholds.VIP,"number"))
  +fld2("VVIP Threshold — spend (£)",inp("vvip-th",vs.thresholds.VVIP,"number"))
  +fld2("VIP Discount %",inp("vip-disc",ben.discountPct,"number"))
  +fld2("VVIP Discount %",inp("vvip-disc",ben.vvipDiscountPct,"number"))
  +fld2("Free Engraving",sel2("vip-eng",["Yes","No"],ben.freeEngraving?"Yes":"No"))
  +fld2("Priority Production",sel2("vip-pri",["Yes","No"],ben.priorityProduction?"Yes":"No"))
  +fld2("Early Access",sel2("vip-early",["Yes","No"],ben.earlyAccess?"Yes":"No"))
  +fld2("Personal Manager",sel2("vip-mgr",["Yes","No"],ben.personalManager?"Yes":"No"))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="vip-settings-save">Save VIP Settings</button>'
  +'<span class="muted">Benefits: VIP '+esc(ben.discountPct||0)+'% / VVIP '+esc(ben.vvipDiscountPct||0)+'% discount'
  +(ben.freeEngraving?", free engraving":"")+(ben.priorityProduction?", priority production":"")
  +(ben.earlyAccess?", early access to new designs":"")+(ben.personalManager?", personal manager":"")+'.</span></div></div>';
 h+="<h3>VIP / VVIP Clients</h3>"+tbl(["Customer","Tier","Country","#Lifetime Spend","#Store Credit","Birthday","Anniversary",""],
  vips.map(function(c){return '<tr class="click" data-act="open-customer" data-id="'+esc(c.id)+'"><td><span class="strong">'+esc(str(c.name))+"</span></td><td>"+tierPill(c.tier)+(c.autoTier!==c.tier?" <span class='muted'>manual</span>":"")+"</td><td>"+esc(str(c.country))+'</td><td class="num">'+money(c.spend)+'</td><td class="num">'+money(c.creditBalance)+"</td><td>"+esc(fmtDate(c.birthday))+"</td><td>"+esc(fmtDate(c.anniversary))+"</td><td><button class='btn outline sm' data-act='open-customer' data-id='"+esc(c.id)+"'>Open</button></td></tr>"}).join(""),
  "No VIP clients yet — lower the threshold or add a customer with manual VIP tier.");
 h+="<h3>Birthday / Anniversary Reminders</h3>"+tbl(["Customer","Tier","Occasion","Date","In",""],
  reminders.slice(0,12).map(function(r){return "<tr><td><span class='strong'>"+esc(str(r.c.name))+"</span></td><td>"+tierPill(r.c.tier)+"</td><td>"+pill(r.kind)+"</td><td>"+esc(fmtDate(r.date))+"</td><td>"+r.days+" days</td>"
   +"<td><button class='btn outline sm' data-act='open-customer' data-id='"+esc(r.c.id)+"'>Send Offer</button></td></tr>"}).join(""),"No occasions in the next 90 days.");
 return h}
function vCredit(){
 var total=sum(S.customers,function(c){return c.creditBalance});
 var h=pageHead("Store Credit","Customer wallet — add/deduct with reason and expiry, apply to orders");
 h+='<div class="kpis">'+kpi("Outstanding Credit",money(total),"total wallet liability","gold")
  +kpi("Customers With Credit",S.customers.filter(function(c){return num(c.creditBalance)>0}).length,"")
  +kpi("Ledger Entries",arr(S.creditLedger).length,"","gold")+"</div>";
 h+='<div class="card"><h3>Add / Deduct Store Credit</h3><div class="formgrid">'
  +fld2("Customer",'<select id="cr-customer">'+activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(str(c.name))+" — balance "+money(c.creditBalance)+"</option>"}).join("")+"</select>")
  +fld2("Direction",sel2("cr-dir",["Add","Deduct"]))
  +fld2("Amount (£)",inp("cr-amount",50,"number"))
  +fld2("Reason",sel2("cr-reason",["Referral reward","Goodwill credit","Return credit","Welcome credit","VIP anniversary credit","Review thank-you","Manual adjustment"]))
  +fld2("Expiry",inp("cr-expiry","","date"))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="credit-adjust">Save Credit</button></div></div>';
 h+='<div class="card"><h3>Apply Credit to Order</h3><div class="formgrid">'
  +fld2("Order (with balance)",'<select id="cr-order">'+S.orders.filter(function(o){return balance(o)>0}).slice(0,30).map(function(o){
     var c=byId(S.customers,o.customerId);return '<option value="'+esc(o.id)+'">'+esc(o.id)+" — "+esc(str(o.customer))+" · balance "+money(balance(o))+" · credit "+money(c?c.creditBalance:0)+"</option>"}).join("")+"</select>")
  +fld2("Amount (£, blank = max)",inp("cr-apply-amount","","number","Max available"))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="credit-apply">Apply Store Credit</button>'
  +'<span class="muted">Credit reduces the order balance and is recorded as a Store Credit payment.</span></div></div>';
 h+="<h3>Wallet Balances</h3>"+tbl(["Customer","Tier","Country","#Store Credit",""],
  S.customers.filter(function(c){return num(c.creditBalance)>0}).map(function(c){
   return '<tr class="click" data-act="open-customer" data-id="'+esc(c.id)+'"><td><span class="strong">'+esc(str(c.name))+"</span></td><td>"+tierPill(c.tier)+"</td><td>"+esc(str(c.country))+'</td><td class="num"><span class="strong">'+money(c.creditBalance)+"</span></td><td><button class='btn outline sm' data-act='open-customer' data-id='"+esc(c.id)+"'>Open</button></td></tr>"}).join(""),"No customer has store credit yet.");
 h+="<h3>Credit Ledger</h3>"+tbl(["Date","Customer","Type","Reason","Order","Expiry","#Amount","#Balance After"],
  arr(S.creditLedger).map(function(e){return "<tr><td>"+esc(fmtDate(e.date))+"</td><td>"+esc(str(e.customerName))+"</td><td>"+pill(e.type)+"</td><td>"+esc(str(e.reason))+"</td><td>"+esc(str(e.orderId||"—"))+"</td><td>"+esc(fmtDate(e.expiry))+'</td><td class="num">'+money(e.amount)+'</td><td class="num">'+money(e.balanceAfter)+"</td></tr>"}).join(""),"No credit entries yet.");
 return h}

var FIG=__FIG_ASSETS__;
function vPreview(){
 var ann=S.announcement||{},pop=S.popup||{};
 var banners=arr(S.banners).filter(function(b){return (previewMode==="Published"?b.status==="Published":true)&&(b.country==="All"||b.country===previewCountry)});
 var hero=banners.filter(function(b){return b.placement==="Homepage"})[0]||banners[0];
 var liveProducts=arr(S.products).filter(function(p){return p.status==="Live"}).slice(0,4);
 var figNames=["Kiss Oval Ring","Kiss Drop Earrings","Sola Pendant","Lumière Tennis Bracelet"];
 var figSub=["Oval-cut diamond · Lab-grown","Pear-cut diamonds · Lab-grown","Round-cut diamond","Round brilliant diamonds"];
 var figPrice=["£1,290","£1,890","£790","£2,450"];
 var figMetal=["14K yellow gold","14K yellow gold","14K white gold","14K yellow gold"];
 function u(n){return (Math.round(n/14.4*1000)/1000)+"cqw"}
 var SER='font-family:"Libre Caslon Display",Georgia,serif;font-weight:400';
 var h=pageHead("Frontend Preview","Figma DETARA_V2 · 01 Homepage (Updated) — exact design, with live ERP banner/product control",
  (canSeeModule("Storefront Control")?'<button class="btn outline" data-act="goto" data-id="Storefront Control">Storefront Control</button>':""));
 h+='<div class="toolbar"><div class="field"><label>Country</label><select data-change="preview-country">'+opts(["UK","Norway"],previewCountry)+"</select></div>"
  +'<div class="field"><label>Mode</label><select data-change="preview-mode">'+opts(["Published","Draft + Published"],previewMode)+"</select></div>"
  +'<span class="muted">Change the banner headline/CTA from Storefront Control — the design stays exactly as in Figma.</span></div>';
 h+='<div class="figscroll"><div class="figwrap" style="container-type:inline-size;border:1px solid #D5D0C7;background:#F9F7F4;color:#1A1918;font-family:&quot;DM Sans&quot;,Arial,sans-serif;overflow:hidden">';
 if(ann.on&&(ann.country==="All"||ann.country===previewCountry))
  h+='<div style="background:#1A1918;color:#fff;text-align:center;padding:'+u(8)+' '+u(14)+';font-size:'+u(12)+';letter-spacing:.6px">'+esc(str(ann.text))+"</div>";
 /* Header — Figma 1440x127, canvas, search left / logo centre / utility right, nav row centred */
 h+='<div style="padding:0 '+u(64)+'">'
  +'<div style="display:flex;align-items:center;height:'+u(74)+'">'
  +'<div style="width:'+u(420)+';display:flex;align-items:center;gap:'+u(12)+'"><span style="font-size:'+u(28)+';line-height:1">⌕</span><span style="font-size:'+u(14)+';font-weight:500">Search jewellery</span></div>'
  +'<div style="'+SER+';flex:1;text-align:center;font-size:'+u(48)+';letter-spacing:'+u(4)+';line-height:1.08">DETARA</div>'
  +'<div style="width:'+u(420)+';display:flex;gap:'+u(20)+';justify-content:flex-end;font-size:'+u(14)+';font-weight:500"><span>Concierge</span><span>Account</span><span>Wishlist</span><span>Bag (0)</span></div></div>'
  +'<nav style="display:flex;gap:'+u(36)+';justify-content:center;align-items:center;height:'+u(52)+';font-size:'+u(14)+';font-weight:500">'
  +["All jewellery","KISS Collection","Rings","Earrings","Necklaces","Bracelets","Custom jewellery"].map(function(m){return "<span>"+m+"</span>"}).join("")+"</nav>"
  +'<div style="height:1px;background:#D5D0C7"></div></div>';
 /* Hero — 616 charcoal + 824 photo, 640 high */
 var headline=hero?str(hero.headline):"Made to be close to you.";
 var headlineHtml=headline==="Made to be close to you."?"Made to be<br>close to you.":esc(headline);
 h+='<div style="display:flex" class="fig-hero">'
  +'<div style="width:42.78%;background:#25231F;color:#fff;padding:'+u(72)+' '+u(64)+';height:'+u(640)+';display:flex;flex-direction:column;justify-content:center;gap:'+u(24)+'">'
  +(hero&&hero.status!=="Published"?'<div>'+pill("DRAFT — not live")+"</div>":"")
  +'<div style="font-size:'+u(12)+';font-weight:500;letter-spacing:'+u(2)+';color:#E6DED2">THE KISS COLLECTION</div>'
  +'<div style="'+SER+';font-size:'+u(82)+';line-height:1.098">'+headlineHtml+"</div>"
  +'<p style="color:#E6DED2;max-width:'+u(448)+';margin:0;font-size:'+u(16)+';line-height:1.5625">'+esc(hero?str(hero.subtext):"Fine diamonds, considered design and pieces made to be worn for a lifetime.")+"</p>"
  +'<div><span style="display:inline-flex;align-items:center;justify-content:center;background:#F9F7F4;color:#1A1918;width:'+u(242)+';height:'+u(48)+';font-size:'+u(14)+';font-weight:500">'+esc(hero?str(hero.ctaText):"Explore the collection")+' &nbsp;→</span></div>'
  +'<div style="font-size:'+u(12)+';color:#D5D0C7">01 / 03 &nbsp;&nbsp;&nbsp; ━━━━━━</div></div>'
  +'<div style="width:57.22%;height:'+u(640)+'"><img src="'+FIG.hero+'" alt="DETARA jewellery on model" style="width:100%;height:100%;object-fit:cover;display:block"></div></div>';
 /* Trust strip — stone, 86 high */
 h+='<div style="display:flex;justify-content:space-between;align-items:center;height:'+u(86)+';padding:0 '+u(64)+';background:#EFECE6">'
  +[["Certified diamonds","IGI / GIA grading"],["Insured delivery","Delivery options"],["Secure payment","Protected checkout"],["Care & returns","View returns policy"],["Personal concierge","Private assistance"]].map(function(t){
    return '<div style="width:'+u(244)+'"><div style="font-size:'+u(15)+';font-weight:500;line-height:1.4">'+t[0]+'</div><div style="font-size:'+u(12)+';color:#66615B;line-height:1.42">'+t[1]+"</div></div>"}).join("")+"</div>";
 /* Collections */
 var cats=[["Rings","cat_rings"],["Earrings","cat_earrings"],["Necklaces","cat_necklaces"],["Bracelets","cat_bracelets"],["Men’s jewellery","cat_mens"],["KISS Collection","cat_kiss"]];
 h+='<div style="padding:'+u(64)+'">'
  +'<div style="display:flex;justify-content:space-between;align-items:center">'
  +'<div><div style="'+SER+';font-size:'+u(46)+';line-height:1.13">Find your next forever piece</div>'
  +'<div style="color:#66615B;font-size:'+u(16)+';margin-top:'+u(6)+'">Explore jewellery by category.</div></div>'
  +'<span style="font-size:'+u(14)+';font-weight:500;white-space:nowrap">View all jewellery &nbsp;→</span></div>'
  +'<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:'+u(20)+';margin-top:'+u(28)+'">'
  +cats.map(function(c){return '<div><img src="'+FIG[c[1]]+'" alt="'+esc(c[0])+'" style="width:100%;height:'+u(150)+';object-fit:cover;display:block">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;height:'+u(30)+';margin-top:'+u(8)+';font-size:'+u(14)+'"><span>'+esc(c[0])+'</span><span>→</span></div></div>'}).join("")+"</div></div>";
 /* Jewellery edit */
 h+='<div style="padding:0 '+u(64)+' '+u(64)+'">'
  +'<div style="display:flex;justify-content:space-between;align-items:center">'
  +'<div style="'+SER+';font-size:'+u(46)+';line-height:1.13">The jewellery edit</div>'
  +'<div style="display:flex;gap:'+u(28)+';align-items:center;font-size:'+u(14)+';font-weight:500"><span style="border-bottom:1px solid #1A1918;padding-bottom:'+u(6)+'">New arrivals</span><span>Best sellers</span><span>Recently viewed</span><span>Shop all &nbsp;→</span></div></div>'
  +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:'+u(20)+';margin-top:'+u(28)+'">'
  +liveProducts.map(function(p,i){var img=(arr(p.images)[0]||p.imageUrl||FIG["prod"+i]);
    return '<div data-act="preview-pdp" data-id="'+esc(p.id)+'" style="cursor:pointer" title="View product page">'
    +'<div style="position:relative"><img src="'+esc(img)+'" alt="'+esc(figNames[i])+'" style="width:100%;height:'+u(300)+';object-fit:cover;display:block">'
    +'<span style="position:absolute;top:'+u(14)+';right:'+u(14)+';font-size:'+u(16)+'">♡</span></div>'
    +'<div style="display:flex;gap:'+u(8)+';align-items:center;margin-top:'+u(8)+';font-size:'+u(12)+';color:#66615B">'
    +["#C5C8C7","#B49C71","#D9B19D","#E0DFDA"].map(function(c){return '<i style="width:'+u(18)+';height:'+u(18)+';border-radius:50%;background:'+c+';display:inline-block"></i>'}).join("")
    +'<span>'+figMetal[i]+'</span></div>'
    +'<div style="font-size:'+u(15)+';font-weight:500;margin-top:'+u(8)+'">'+figNames[i]+'</div>'
    +'<div style="font-size:'+u(14)+';color:#66615B;margin-top:'+u(2)+'">'+figSub[i]+'</div>'
    +'<div style="font-size:'+u(18)+';font-weight:500;margin-top:'+u(8)+'">'+figPrice[i]+'</div></div>'}).join("")+"</div></div>";
 /* Bespoke editorial — 720/720, 510 */
 h+='<div style="display:flex" class="fig-hero"><div style="width:50%;background:#25231F;color:#fff;padding:'+u(64)+';height:'+u(510)+';display:flex;flex-direction:column;justify-content:center;gap:'+u(20)+'">'
  +'<div style="font-size:'+u(12)+';font-weight:500;letter-spacing:'+u(2)+';color:#DDD7CD">CUSTOM JEWELLERY</div>'
  +'<div style="'+SER+';font-size:'+u(68)+';line-height:1.118">From your story<br>to a lasting piece.</div>'
  +'<p style="color:#DDD7CD;font-size:'+u(16)+';line-height:1.5625;max-width:'+u(560)+';margin:0">Work with our atelier to choose the diamond, setting and precious metal. Every piece is made to order.</p>'
  +'<div><span style="display:inline-flex;align-items:center;justify-content:center;background:#F9F7F4;color:#1A1918;width:'+u(230)+';height:'+u(48)+';font-size:'+u(14)+';font-weight:500">Start bespoke design</span></div>'
  +'<div style="font-size:'+u(14)+';font-weight:500">Book a private consultation &nbsp;→</div></div>'
  +'<div style="width:50%;height:'+u(510)+'"><img src="'+FIG.bespoke+'" alt="Craftsman setting a diamond" style="width:100%;height:100%;object-fit:cover;display:block"></div></div>';
 /* Process */
 var steps=[["STEP 1","Choose your diamond","Explore shapes, origin and carat weight.","step0"],["STEP 2","Select the metal","Choose white, yellow or rose gold.","step1"],["STEP 3","Define the setting","Refine the proportions and design.","step2"],["STEP 4","Review your proposal","Approve your personal design with our atelier.","step3"]];
 h+='<div style="padding:'+u(56)+' '+u(64)+' '+u(64)+'">'
  +'<div style="'+SER+';font-size:'+u(46)+';line-height:1.13">Your design, brought to life</div>'
  +'<div style="color:#66615B;font-size:'+u(16)+';margin-top:'+u(6)+'">A simple path from first conversation to your finished jewellery.</div>'
  +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:'+u(20)+';margin-top:'+u(28)+'">'
  +steps.map(function(st){return '<div><img src="'+FIG[st[3]]+'" alt="'+esc(st[1])+'" style="width:100%;height:'+u(168)+';object-fit:cover;display:block">'
    +'<div style="font-size:'+u(12)+';font-weight:500;letter-spacing:'+u(2)+';color:#66615B;margin-top:'+u(12)+'">'+st[0]+'</div>'
    +'<div style="'+SER+';font-size:'+u(28)+';line-height:1.36;margin-top:'+u(6)+'">'+st[1]+'</div>'
    +'<div style="font-size:'+u(14)+';color:#66615B;margin-top:'+u(4)+';line-height:1.57">'+st[2]+"</div></div>"}).join("")+"</div></div>";
 /* Diamond guide — canvas, image 610x460 */
 h+='<div style="display:flex;gap:'+u(56)+';padding:'+u(64)+'" class="fig-hero">'
  +'<div style="width:46.5%"><img src="'+FIG.guide+'" alt="Diamond in sunlight" style="width:100%;height:'+u(460)+';object-fit:cover;display:block"></div>'
  +'<div style="flex:1;padding:'+u(12)+' 0">'
  +'<div style="font-size:'+u(12)+';font-weight:500;letter-spacing:'+u(2)+';color:#66615B">THE DIAMOND GUIDE</div>'
  +'<div style="'+SER+';font-size:'+u(46)+';line-height:1.13;margin-top:'+u(16)+'">Reading the light</div>'
  +'<p style="color:#66615B;font-size:'+u(16)+';line-height:1.5625;margin:'+u(16)+' 0 0">Understand what gives a diamond its brilliance. Compare certified origins, learn the four Cs and verify every report.</p>'
  +'<div style="margin-top:'+u(16)+'">'
  +["Natural or lab-grown?","Cut, colour, clarity & carat","Independent diamond verification"].map(function(q){
    return '<div style="display:flex;justify-content:space-between;align-items:center;height:'+u(48)+';border-top:1px solid #D5D0C7;font-size:'+u(15)+';font-weight:500"><span>'+q+'</span><span>→</span></div>'}).join("")
  +'</div><div style="display:flex;gap:'+u(12)+';margin-top:'+u(16)+'">'
  +'<span style="display:inline-flex;align-items:center;justify-content:center;border:1px solid #1A1918;background:#F9F7F4;width:'+u(200)+';height:'+u(48)+';font-size:'+u(14)+';font-weight:500">Verify IGI report &nbsp;↗</span>'
  +'<span style="display:inline-flex;align-items:center;justify-content:center;border:1px solid #1A1918;background:#F9F7F4;width:'+u(200)+';height:'+u(48)+';font-size:'+u(14)+';font-weight:500">Verify GIA report &nbsp;↗</span></div></div></div>';
 /* Concierge — stone band */
 h+='<div style="background:#EFECE6;padding:'+u(48)+' '+u(64)+'">'
  +'<div style="display:flex;justify-content:space-between;align-items:center;gap:'+u(20)+'">'
  +'<div><div style="'+SER+';font-size:'+u(32)+';line-height:1.19">Questions about your diamond or jewellery?</div>'
  +'<div style="color:#66615B;font-size:'+u(16)+';margin-top:'+u(8)+'">Our concierge can help you compare pieces or plan a private appointment.</div></div>'
  +'<div style="display:flex;gap:'+u(12)+';flex-shrink:0">'
  +'<span style="display:inline-flex;align-items:center;justify-content:center;background:#1A1918;color:#fff;width:'+u(230)+';height:'+u(48)+';font-size:'+u(14)+';font-weight:500">Speak with concierge &nbsp;→</span>'
  +'<span style="display:inline-flex;align-items:center;justify-content:center;border:1px solid #1A1918;background:#F9F7F4;width:'+u(180)+';height:'+u(48)+';font-size:'+u(14)+';font-weight:500">Contact us</span></div></div></div>';
 if(pop.on)h+='<div style="margin:'+u(24)+' '+u(64)+' 0;border:1px dashed #B49C71;padding:'+u(18)+';text-align:center">'
  +'<span class="pill gold">Popup after '+esc(pop.delaySeconds)+'s</span><div style="'+SER+';font-size:'+u(24)+';margin-top:8px">'+esc(str(pop.headline))+"</div><p class='muted'>"+esc(str(pop.text))+"</p></div>";
 /* Footer — charcoal 433 */
 var footCols=[["SHOP",["All jewellery","KISS Collection","New arrivals","Best sellers","Custom jewellery","Saved pieces"]],
  ["CLIENT CARE",["Speak with concierge","Private consultation","Jewellery care","Track an order"]],
  ["DISCOVER",["About DETARA","Journal","Diamond guide","Grading reports","Ring size guide","FAQs"]]];
 h+='<footer style="background:#25231F;color:#fff;padding:'+u(56)+' '+u(64)+' '+u(28)+'">'
  +'<div style="display:flex;gap:'+u(48)+'" class="fig-foot">'
  +'<div style="width:'+u(400)+'"><div style="'+SER+';font-size:'+u(32)+';line-height:1.19">Letters from DETARA</div>'
  +'<div style="font-size:'+u(14)+';color:#D9D5CD;margin-top:'+u(12)+'">New pieces, atelier stories and private previews.</div>'
  +'<div style="display:flex;justify-content:space-between;align-items:center;height:'+u(48)+';margin-top:'+u(12)+';border-bottom:1px solid #7D7971">'
  +'<span style="font-size:'+u(14)+';color:#D9D5CD">Email address</span><span style="font-size:'+u(14)+';font-weight:500">Subscribe &nbsp;→</span></div></div>'
  +footCols.map(function(col){
    return '<div style="width:'+u(256)+'"><div style="font-size:'+u(12)+';font-weight:500;letter-spacing:'+u(2)+';color:#D9D5CD">'+col[0]+'</div>'
     +col[1].map(function(x){return '<div style="font-size:'+u(14)+';line-height:1.57;margin-top:'+u(12)+'">'+x+"</div>"}).join("")+"</div>"}).join("")
  +'</div><div style="height:1px;background:#69665E;margin-top:'+u(48)+'"></div>'
  +'<div style="display:flex;justify-content:space-between;align-items:center;height:'+u(30)+';margin-top:'+u(16)+';font-size:'+u(12)+';color:#D9D5CD">'
  +'<span>© DETARA 2026</span><span>Privacy policy</span><span>Terms & conditions</span><span>Cookies</span>'
  +'<span>Currency &nbsp;·&nbsp; '+(previewCountry==="Norway"?"NOK kr":"GBP £")+' &nbsp;▾</span><span>Card payment / '+(previewCountry==="Norway"?"NOK":"GBP")+'</span></div></footer>';
 h+="</div></div>";
 /* PDP preview only after clicking a product — homepage stays exact Figma */
 var pdp=previewProductId?liveProducts.filter(function(p){return p.id===previewProductId})[0]:null;
 if(pdp){
  var pimgs=arr(pdp.images).length?arr(pdp.images):[FIG.prod0];
  var pvids=arr(pdp.videos);
  var media=pimgs.map(function(u2){return {kind:"image",src:u2}}).concat(pvids.map(function(v){return {kind:"video",v:v}}));
  if(previewMedia>=media.length)previewMedia=0;
  var cur=media[previewMedia];
  h+='<div id="previewPdp" style="border:1px solid #D5D0C7;background:#F9F7F4;padding:28px 36px;margin-top:16px;font-family:&quot;DM Sans&quot;,Arial,sans-serif">'
   +'<div style="font-size:11px;letter-spacing:3px;color:#B49C71">PRODUCT PAGE PREVIEW</div>'
   +'<div style="display:grid;grid-template-columns:1.15fr 1fr;gap:38px;margin-top:18px" class="fig-hero"><div>'
   +(cur.kind==="video"?videoEmbed(cur.v,420):'<img src="'+esc(cur.src)+'" style="width:100%;height:440px;object-fit:cover;display:block;background:#fff">')
   +'<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">'
   +media.map(function(m,i){
     return '<button data-act="preview-media" data-idx="'+i+'" style="padding:0;border:2px solid '+(i===previewMedia?"#B49C71":"#D5D0C7")+';background:#fff;cursor:pointer;width:76px;height:76px;overflow:hidden">'
     +(m.kind==="video"?'<span style="display:flex;align-items:center;justify-content:center;height:100%;background:#25231F;color:#fff;font-size:22px">▶</span>'
       :'<img src="'+esc(m.src)+'" style="width:100%;height:100%;object-fit:cover;display:block">')+"</button>"}).join("")
   +'</div><p style="color:#66615B;font-size:12.5px">'+pimgs.length+' photos · '+pvids.length+' video(s)</p></div>'
   +'<div><div style="'+SER+';font-size:36px;line-height:1.15">'+esc(str(pdp.name))+'</div>'
   +'<div style="color:#66615B;margin-top:8px">'+esc(str(pdp.category))+' · '+esc(str(pdp.setting||""))+'</div>'
   +'<div style="font-size:22px;margin-top:18px">'+money(pdp.fromPrice)+'</div>'
   +'<p style="color:#66615B;line-height:1.65;margin-top:14px">'+esc(str(pdp.shortDescription||pdp.description||"Made to order in our atelier. Certified diamonds, considered design."))+'</p>'
   +'<div style="margin-top:22px"><span style="display:inline-block;background:#1A1918;color:#fff;padding:15px 28px;font-size:13px;font-weight:600">Add to bag</span> '
   +'<span style="display:inline-block;border:1px solid #1A1918;padding:14px 24px;font-size:13px;font-weight:600">Book consultation</span></div>'
   +'<p style="color:#66615B;font-size:12.5px;margin-top:16px">Insured delivery · IGI & GIA certified · 30-day returns</p></div></div></div>';
 }
 h+='<style>@media(max-width:760px){.fig-hero{flex-direction:column!important}.fig-hero>div{width:100%!important;height:auto!important;min-height:0!important}.fig-foot{flex-direction:column!important}}</style>';
 h+='<p class="muted" style="margin-top:10px">Exact Figma DETARA_V2 homepage (1440 design, scaled to screen size). Banner headline/CTA and products are live from the ERP; click a product card to open the PDP preview below.</p>';
 return h}
function vProfit(){
 var cs=S.costingSettings||{};
 var orders=S.orders;
 var netProfit=sum(orders,function(o){return o.costing?o.costing.netProfit:0});
 var netRevenue=sum(orders,function(o){return o.costing?o.costing.netRevenue:0});
 var loss=orders.filter(function(o){return o.costing&&o.costing.loss});
 var low=orders.filter(function(o){return o.costing&&o.costing.lowMargin});
 var ranked=S.products.slice().sort(function(a,b){return num(b.marginPct)-num(a.marginPct)});
 var best=ranked[0],worst=ranked[ranked.length-1];
 var deadStones=arr(S.diamondInventory).filter(function(x){return x.status==="Available"});
 var deadValue=sum(deadStones,function(x){return x.cost});
 var meleeValue=sum(arr(S.meleeParcels),function(m){return num(m.weightCt)*num(m.costPerCt)});
 var draftProducts=S.products.filter(function(p){return p.status!=="Live"});
 var h=pageHead("Profit & Costing","Admin only — product/order profit, vendor costing, wastage, stock valuation",
  '<button class="btn outline" data-act="goto" data-id="Finance">Finance</button><button class="btn outline" data-act="goto" data-id="Reports">Reports</button>');
 h+='<div class="alert amber"><span>🔒</span><span><b>Profit visibility: '+esc(str(cs.profitVisibility||"Admin only"))+'.</b> Vendor, staff and customer never see profit, cost or margin. In-house manufacturing is <b>'+(cs.inHouseManufacturing?"ON":"OFF — all third-party")+'</b>: Model A full-service all-in quote, or Model B split vendors.</span></div>';
 h+='<div class="kpis">'
  +kpi("Month Net Profit",money(netProfit),(orders.filter(function(o){return o.costing&&o.costing.quotePending}).length?orders.filter(function(o){return o.costing&&o.costing.quotePending}).length+" order(s) Pending vendor quote — profit not included":"")+(netRevenue?" · "+Math.round(netProfit/netRevenue*1000)/10+"% net margin":""),netProfit<0?"red":"green")
  +kpi("Net Revenue",money(netRevenue),"after VAT + discounts","gold")
  +kpi("Loss Orders",loss.length,low.length+" below 30% margin",loss.length?"red":"gold")
  +kpi("Best Product",best?best.marginPct+"%":"—",best?best.name:"","green")
  +kpi("Worst Product",worst?worst.marginPct+"%":"—",worst?worst.name:"",worst&&worst.lowMargin?"red":"gold")
  +kpi("Dead Stock Value",money(deadValue+meleeValue),deadStones.length+" available stones + melee","gold")
  +"</div>";
 h+="<h3>Order Profit — Model A vs Model B (admin only)</h3>";
 h+=tbl(["Order","Route","#Model A All-in","#Model B Split","Cheaper","#Net Revenue","#Total Cost","#Net Profit","#Margin"],
  orders.map(function(o){var c=o.costing||{};
   return '<tr class="click" data-act="open-order" data-id="'+esc(o.id)+'"><td><span class="strong">'+esc(o.id)+'</span><br><span class="muted">'+esc(spec(o))+"</span></td>"
   +"<td>"+pill("Model "+str(c.routeModel))+(c.routeModel==="B"?"<br><span class='muted'>"+(c.detaraSuppliesMetal?"DETARA metal":"vendor metal")+"</span>":"")
   +'</td><td class="num">'+(c.quotePending?"Pending quote":money(c.modelAFactory))+'</td><td class="num">'+money(c.splitFactory)+"</td><td>"+(c.quotePending?pill("Pending quote"):pill("Model "+str(c.cheaperModel))+"<br><span class='muted'>save "+money(c.modelSaving)+"</span>")
   +'</td><td class="num">'+money(c.netRevenue)+'</td><td class="num">'+(c.quotePending?"Pending quote":money(c.totalCost))
   +'</td><td class="num"><span class="strong" style="color:'+(c.loss?"var(--red)":"var(--green)")+'">'+(c.quotePending?"Pending quote":money(c.netProfit))+'</span></td><td class="num">'+(c.quotePending?pill("Pending"):pill(c.marginPct+"%"))+(c.lowMargin?"<br>"+pill("Margin <30%"):"")+"</td></tr>"}).join(""),"No orders.");
 h+='<p class="muted">Model A quote already includes metal + diamond + making + wastage — never double counted. Model B karigar metal ledger applies only when DETARA supplies material. Open any order → Finance tab for full admin profit breakdown and costing inputs.</p>';
 h+="<h3>Product Margin Ranking</h3>";
 function pr(list){return list.map(function(p){
  return '<tr class="click" data-act="open-product" data-id="'+esc(p.id)+'"><td><span class="strong">'+esc(p.name)+'</span><br><span class="muted">'+esc(p.sku)+" · "+esc(p.category)+'</span></td><td class="num">'+money(p.fromPrice)+'</td><td class="num">'+money(p.bom?p.bom.totalCost:0)+'</td><td class="num"><span class="strong" style="color:'+(p.lowMargin?"var(--red)":"var(--green)")+'">'+money(p.grossProfit)+'</span></td><td class="num">'+pill(p.marginPct+"%")+(p.lowMargin?" "+pill("Margin <30%"):"")+"</td></tr>"}).join("")}
 h+='<div class="grid2"><div><h3>Best Products</h3>'+tbl(["Product","#Selling","#Cost","#Profit","#Margin"],pr(ranked.slice(0,8)))+'</div>'
  +'<div><h3>Worst Products</h3>'+tbl(["Product","#Selling","#Cost","#Profit","#Margin"],pr(ranked.slice(-8).reverse()))+"</div></div>";
 h+="<h3>Vendor Ledger & Comparison</h3>";
 h+=tbl(["Vendor","Category","#Total Work","#Paid","#Balance","Advance","Quality / Time"],
  S.vendors.map(function(v){
   var invs=S.invoices.filter(function(i){return str(i.vendor)===str(v.name)});
   var total=sum(invs,function(i){return i.amount});
   var paid=sum(invs.filter(function(i){return /paid/i.test(str(i.status))}),function(i){return i.amount});
   var adv=sum(invs.filter(function(i){return /advance|30%/i.test(str(i.milestone||""))}),function(i){return i.amount});
   return "<tr><td><span class='strong'>"+esc(str(v.name))+"</span></td><td>"+pill(v.category)+'</td><td class="num">'+money(total)+'</td><td class="num">'+money(paid)+'</td><td class="num"><span class="strong">'+money(total-paid)+'</span></td><td class="num">'+money(adv)+'<br><span class="muted">30/40/30</span></td><td>'+esc(str(v.score||"—"))+" score · "+esc(str(v.turnaround||""))+"</td></tr>"}).join(""),"No vendors.");
 h+="<h3>Wastage Report (split route scrap recovery)</h3>";
 h+=tbl(["Order","Model","#Expected %","#Actual %","#Scrap Recovery","Note"],
  orders.filter(function(o){return o.costing}).map(function(o){var c=o.costing;
   return "<tr><td><span class='strong'>"+esc(o.id)+"</span></td><td>"+pill("Model "+str(c.routeModel))+'</td><td class="num">'+esc(c.expectedWastagePct)+'%</td><td class="num">'+(c.actualWastagePct==null?"—":esc(c.actualWastagePct)+"%")+'</td><td class="num">'+(c.routeModel==="B"?money(c.scrapRecovery):"—")+"</td><td>"+(c.routeModel==="A"?"Wastage inside all-in quote":"Split route — scrap recovered")+"</td></tr>"}).join(""),"No orders.");
 h+='<div class="grid2"><div class="card"><h3>Stock Valuation</h3><div class="kv" style="margin:0">'
  +kv("Available Stones",deadStones.length+" · "+money(deadValue))
  +kv("Melee Parcels",arr(S.meleeParcels).length+" · "+money(meleeValue))
  +kv("Draft Products (dead)",draftProducts.length)
  +kv("Dead Stock Valuation",money(deadValue+meleeValue))+"</div>"
  +'<p class="muted">Dead stock = available certified stones + melee parcel value. Draft products need weight/image verification before going live.</p></div>';
 h+='<div class="card"><h3>Cash Locked</h3>'+tbl(["Order","Advance","Delivery","#Days"],
   orders.slice(0,8).map(function(o){var c=o.costing||{};
    return "<tr><td>"+esc(o.id)+"</td><td>"+esc(fmtDate(c.advanceDate))+"</td><td>"+esc(fmtDate(o.delivery))+'</td><td class="num">'+(c.cashLockedDays!=null?c.cashLockedDays:"—")+"</td></tr>"}).join(""))
  +'<p class="muted">Cash locked days = advance date → delivery, with vendor milestone pay dates in Finance.</p></div></div>';
 h+="<h3>Melting / Refining Batches</h3>";
 h+='<div class="card"><div class="formgrid">'
  +fld2("Metal",sel2("melt-metal",["18K Gold","14K Gold","Platinum 950","925 Sterling Silver"]))
  +fld2("Input Grams",inp("melt-in",40,"number"))
  +fld2("Output Grams",inp("melt-out",39,"number"))
  +fld2("Refiner",sel2("melt-refiner",["Meridian Metals"].concat(activeList(S.vendors).map(function(v){return str(v.name)}).filter(function(n){return n&&n!=="Meridian Metals"}))))
  +fld2("Value (£)",inp("melt-value",2000,"number"))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="melt-add">Record Melting Batch</button></div></div>';
 h+=tbl(["Batch","Date","Metal","#Input g","#Output g","#Loss %","Refiner","Status","#Value"],
  arr(S.meltingBatches).map(function(m){return "<tr><td><span class='strong'>"+esc(str(m.id))+"</span></td><td>"+esc(fmtDate(m.date))+"</td><td>"+esc(str(m.metal))+'</td><td class="num">'+fmtN(m.inputGrams,1)+'</td><td class="num">'+fmtN(m.outputGrams,1)+'</td><td class="num">'+esc(m.lossPct)+"%</td><td>"+esc(str(m.refiner))+"</td><td>"+pill(m.status)+'</td><td class="num">'+money(m.valueGbp)+"</td></tr>"}).join(""),"No melting batches.");
 h+="<h3>Rate History — locked, never overwritten</h3>";
 h+='<div class="card"><div class="formgrid">'
  +fld2("Metal",sel2("rl-metal",["18K Gold","14K Gold","Platinum 950","925 Sterling Silver"]))
  +fld2("Rate (£/g)",inp("rl-rate",58.4,"number"))
  +fld2("Locked For",sel2("rl-for",["Order date lock","Purchase date"]))
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn outline" data-act="rate-lock">Lock Rate</button>'
  +'<span class="muted">Order-date rate vs purchase-date rate are both kept; history is append-only.</span></div></div>';
 h+=tbl(["Date","Metal","#Rate £/g","Locked For","Note"],
  arr(S.rateHistory).map(function(r){return "<tr><td>"+esc(fmtDate(r.date))+"</td><td>"+esc(str(r.metal))+'</td><td class="num">£'+fmtN(r.rateGbp,2)+"</td><td>"+pill(r.lockedFor)+"</td><td>"+esc(str(r.note))+"</td></tr>"}).join(""),"No rate history.");
 return h}
function vFrs(){
 var h=pageHead("FRS Coverage","Acceptance checklist — every FRS scenario mapped to the ERP screen where you can verify it");
 var scenarios=[
  ["A","Website order","Website order lands with source=Website, auto-priced from rate card, customer + order created, route generated.","Orders (filter Source = Website)","Orders"],
  ["B","Manual order","Staff create an order manually; live price updates as setting/shape/carat/metal/size change; order appears at first stage.","Orders → + New Order","__new__"],
  ["C","Multiple vendors","One order routes through specialist vendors per stage (CAD → Casting → Setting → Polishing → QC → Dispatch), each seeing only their job.","Production board + Vendors portal","Production"],
  ["D","Single manufacturer","A single manufacturer can own the whole route; stages still track, cost and QC individually.","Production / order Production tab","Production"],
  ["E","DETARA-owned materials","DETARA-owned gold/diamonds issued to vendor; custody moves, ownership stays DETARA; reconciliation issued = consumed + returned + loss.","Materials","Materials"],
  ["F","Vendor-owned materials","Vendor supplies own material; ownership = vendor, cost sits in vendor invoice/milestones, no DETARA stock deduction.","Materials + Finance","Materials"],
  ["G","Milestone payments 30/40/30","Vendor invoices raised 30% confirmation / 40% CAD-casting / 30% QC-pass; approval states Draft → Submitted → Approved → Paid.","Finance → Vendor Invoices","Finance"],
  ["H","QC rejection / rework","QC reject creates a non-conformance, routes back for rework, blocks dispatch until reinspection passes.","QC → Reject / Rework","QC"],
  ["I","Customer tracking","Customer sees milestones only (Confirmed → Delivered); vendor names, internal stages and costs are hidden.","Customer Tracking","Customer Tracking"]];
 h+="<h2 style='margin-bottom:10px'>Scenarios A–I</h2>";
 h+=tbl(["#","Scenario","Expected Result","Verify In",""],
  scenarios.map(function(s){
   var btn=s[4]==="__new__"?'<button class="btn sm" data-act="goto-new-order">Open →</button>'
    :'<button class="btn sm" data-act="goto" data-id="'+esc(s[4])+'">Open →</button>';
   return "<tr><td><span class='pill dark'>"+esc(s[0])+"</span></td><td><span class='strong'>"+esc(s[1])+"</span></td><td>"+esc(s[2])
    +"</td><td>"+esc(s[3])+"</td><td>"+btn+"</td></tr>"}).join(""));
 var checks=[
  ["Order sources","Website / Manual / WhatsApp / Email / B2B captured on order + customer; filterable.","Orders","Orders"],
  ["Master statuses","One master status per order, derived from stage; pills colour-coded everywhere.","Dashboard / Orders","Dashboard"],
  ["CRM source + duplicates","Customer source + salesperson; duplicate check on email/phone before create.","Customers","Customers"],
  ["Specification fields","Metal purity/colour, centre shape/carat/colour D–G/clarity VVS/cut/certificate, melee, engraving, ring size.","Orders → order Spec tab","Orders"],
  ["CAD revisions + approval","Immutable revision files; customer approval locks CAD (Approved / Locked) before production.","CAD","CAD"],
  ["Vendor categories + portal","Vendors by category with scorecards; tenant-scoped portal shows only own jobs/invoices.","Vendors","Vendors"],
  ["Route engine","Single manufacturer vs specialist vendors; parallel, skip and rework routes supported.","Production","Production"],
  ["Ownership vs custody","Material ownership separate from custody; issue notes + reconciliation per order.","Materials","Materials"],
  ["Procurement","Requirements → quote comparison → PO → receipt → inspection before release.","Procurement","Procurement"],
  ["Casting loss tolerance","Loss within tolerance auto-accepted; excess raises NC and deducts from vendor invoice.","Materials","Materials"],
  ["QC checkpoints / NC / rework","Checklists per checkpoint; NC log; rework loop with mandatory reinspection.","QC","QC"],
  ["Customer + vendor ledgers","Payments received vs balances; vendor invoices vs payable.","Finance","Finance"],
  ["Invoice approval states","Draft → Submitted → Approved → Paid via Advance Status.","Finance","Finance"],
  ["Est. vs actual cost","Order cost sheet with profit + margin %; profitability report.","Finance / Reports","Reports"],
  ["Customer milestones","Milestones only — vendor and cost hidden from customer.","Customer Tracking","Customer Tracking"],
  ["Partial shipments","Multiple shipments per order, each with packaging checklist + tracking.","Shipping","Shipping"],
  ["Notifications","Email/WhatsApp/SMS log per order milestone.","Notifications","Notifications"],
  ["Roles / RBAC","11 roles from Super Admin to Customer, least-privilege per module.","Settings / Rate Card","Settings / Rate Card"],
  ["Audit log","Activity log records who did what, when (stage, payment, approval, QC, rates).","Notifications / Dashboard","Notifications"],
  ["Reports / exports","Profitability, vendor performance, stage delays, CSV export.","Reports","Reports"],
  ["Product catalogue / categories","125 products across 8 categories (Engagement Rings, Wedding/Diamond Bands, Earrings, Necklaces, Bracelets, BENAVI by DETARA, Custom/Bespoke); search/filter, from-price auto, variant matrix, add product with auto SKU, draft/live toggle.","Products / Categories","Products"],
  ["Certificates","Optional GIA/IGI number; blank means not requested. DETARA Assurance Certificate softcopy still issued, dispatch not blocked.","Certificates","Certificates"],
  ["Hallmarking","Assay office, sponsor mark, UK 7.78g silver rule, dispatch blocked while required hallmark pending.","Hallmarking","Hallmarking"],
  ["Diamond inventory","Certified stones by serial, melee parcels by mm/weight, allocate to order, low-stock alert.","Diamond Inventory","Diamond Inventory"],
  ["Metal account","Gram ledger in/out, vendor issue/return, casting loss, live rate editable, balance + reconciliation variance.","Metal Account","Metal Account"],
  ["After-sales","Repair/resizing/warranty tickets, free first resize eligibility, warranty years, status + cost.","After-Sales","After-Sales"],
  ["Returns & buyback","Personalised-item rule check, refund/replace/decline, buyback calculator metal% + diamond%.","Returns & Buyback","Returns & Buyback"],
  ["Customs & tax","Norway VOEC/VAT, UK import, HS 7113.19, DDP, backend VAT/duty, documents checklist.","Customs & Tax","Customs & Tax"],
  ["Proposal deadlines","Proposal date per order, days left, delivery-after-proposal risk on Dashboard + module.","Proposal Deadlines","Proposal Deadlines"],
  ["Growth","Ring-builder leads + WhatsApp follow-up, reviews, rewards/referral, Klarna note, accounting CSV, old gold exchange.","Growth","Growth"],
  ["Storefront control","Homepage/category/BENAVI banners CRUD with country + dates + draft/publish, announcement bar, popup offer, pages editor, menu/footer/social links.","Storefront Control","Storefront Control"],
  ["Offers + margin guard","Coupons (%/fixed, min order, expiry, usage, audience), sale campaigns, free shipping/gift, sale+coupon stacking blocked below 25% margin with calculation.","Offers & Promotions","Offers & Promotions"],
  ["VIP clients","Regular/VIP/VVIP auto by spend + manual override, benefits settings, birthday/anniversary reminders.","VIP Clients","VIP Clients"],
  ["Store credit","Wallet balance per customer, add/deduct with reason/expiry, ledger, apply credit to order, outstanding KPI.","Store Credit","Store Credit"],
  ["Add / edit customer","Add customer form with duplicate email/phone warning, edit in drawer, create order for customer, send offer log, review approve/hide.","Customers","Customers"],
  ["Frontend preview","Live homepage preview by country, draft vs published toggle, banners/offers/products/menu/footer as customer sees.","Frontend Preview","Frontend Preview"],
  ["Profit & vendor costing","Admin-only net profit per order: Model A all-in vs Model B split, VAT/gateway/shipping/CAD/hallmark/packaging, provisions, CAC/discount/coupon/VIP/affiliate/commission, wastage+scrap, rate lock history, landed vs factory, cash locked days, vendor ledger 30/40/30.","Profit & Costing","Profit & Costing"],
  ["Product margin + BOM","Per-product selling vs cost (diamond/metal/making/melee/packaging), gross profit GBP/%, red alert <30%, BOM gross/net/fine weight, findings, consumables, setting/stone, rhodium/engraving/CAD lines; Reports margin ranking best/worst.","Products / Reports","Products"],
  ["Decided pricing","Rate card = selling price (margin inside); Norway VAT backend-only, one final price; size-weight +0.12g/0.5 above US5; 12 settings; lab RP rates; BENAVI by DETARA category.","Settings / Rate Card","Settings / Rate Card"]];
 h+="<h2 style='margin:18px 0 10px'>Coverage Checklist</h2>";
 h+=tbl(["Area","What to check","Screen","Status",""],
  checks.map(function(c){
   return "<tr><td><span class='strong'>"+esc(c[0])+"</span></td><td>"+esc(c[1])+"</td><td>"+esc(c[2])
    +"</td><td>"+pill("Covered")+'</td><td><button class="btn outline sm" data-act="goto" data-id="'+esc(c[3])+'">Open →</button></td></tr>'}).join(""));
 h+='<p class="muted">Sample data is masked where required. “Covered” means the flow is visible and clickable in DETARA ERP; live integrations connect in their planned phases.</p>';
 return h}
function qaField(kind,f){
 var id="qa-"+kind+"-"+f[0];
 if(f[2]==="country")return fld2(f[1],countrySelect(id,f[3]||"India"));
 if(f[2]==="vendor")return fld2(f[1],'<select id="'+id+'">'+activeList(S.vendors).map(function(v){return '<option value="'+esc(str(v.name))+'">'+esc(str(v.name))+(v.category?" — "+esc(str(v.category)):"")+"</option>"}).join("")+"</select>");
 if(f[2]==="designer")return fld2(f[1],sel2(id,["Designer — Sara","Designer — Milan","Designer — Ingrid","Designer — Dev"]));
 if(f[2]==="order")return fld2(f[1],'<select id="'+id+'">'+S.orders.map(function(o){return '<option value="'+esc(o.id)+'">'+esc(o.id)+" — "+esc(str(o.customer))+"</option>"}).join("")+"</select>");
 if(Array.isArray(f[2]))return fld2(f[1],sel2(id,f[2],f[3]||f[2][0]));
 return fld2(f[1],inp(id,f[3]||"",f[2]||"text",f[4]||""))}
function quickAdd(kind,title,fields,btn){
 return '<div class="card"><h3>'+esc(title)+'</h3><div class="formgrid">'
  +fields.map(function(f){return qaField(kind,f)}).join("")
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="create-record" data-id="'+kind+'">'
  +esc(btn||("Add "+title))+"</button></div></div>"}
var QA_FORMS={
 "Categories":function(){return quickAdd("category","Add Category",[["name","Category Name","text","","e.g. Fine Bracelets"],["pricingMode","Pricing Mode",["Centre Diamond","Multi-Stone","Plain Metal","Personalised"]],["note","Note","text"],["status","Status",["Live","Draft"]]],"Add Category")},
 "Vendors":function(){return quickAdd("vendor","Add Vendor",[["name","Vendor Name","text","","e.g. Surat Setter Co"],["category","Category",["Manufacturer","Stone Supplier","CAD","Casting","Setting","Polishing","Hallmarking","Logistics"]],["country","Country","country","India"],["currency","Currency",["INR","GBP","USD","EUR","NOK"]],["terms","Payment Terms",["Advance","Net 15","Net 30","30/40/30 Milestone"]],["turnaround","Turnaround","text","","7 days"]],"Add Vendor")},
 "CAD":function(){return quickAdd("cad","New CAD Job",[["orderId","Order","order"],["designer","Designer","designer"]],"Create CAD Job")},
 "Procurement":function(){return quickAdd("requirement","New Stone Requirement",[["orderId","Order","order"],["item","Stone / Item","text","","Round lab diamond"],["shape","Shape",["Round","Oval","Emerald","Cushion","Pear","Princess","Marquise","Radiant","Asscher","Heart"]],["carat","Carat","number","1"],["origin","Origin",["Lab","Natural"]],["budget","Budget (£)","number"]],"Add Requirement")},
 "Materials":function(){return quickAdd("material","Material Issue Note",[["orderId","Order","order"],["item","Material","text","","18K yellow gold grain"],["ownership","Ownership",["DETARA-Owned","Vendor-Owned"]],["custody","Custody",["With Casting Vendor","With Setting Vendor","With CAD Designer","In DETARA Safe","With QC"]],["vendor","Vendor","vendor"],["issued","Issued Qty","number"],["unit","Unit",["g","ct","pcs"]]],"Issue Material")},
 "QC":function(){return quickAdd("qc","New QC Inspection",[["orderId","Order","order"],["inspector","Inspector","text","","Verify QC Labs"],["notes","Notes","text"]],"Create Inspection")},
 "Shipping":function(){return '<div class="card"><h3>Shipping Checklist</h3><p class="muted" style="margin:0">Complete production, QC and the dispatch checklist on each shipment card. Courier, tracking number and status options appear only after dispatch.</p></div>'},
 "Certificates":function(){return quickAdd("certificate","Add Certificate",[["orderId","Order","order"],["lab","Lab",["IGI","GIA"]],["certNo","Certificate No (optional — blank = not requested)","text","","Leave blank if client did not request GIA/IGI"],["stoneSerial","Stone Serial (optional)","text","","e.g. DIA-001"],["colour","Colour",["D","E","F","G","H"]],["clarity","Clarity",["VVS1","VVS2","VS1","VS2","SI1"]]],"Add Certificate")},
`;
