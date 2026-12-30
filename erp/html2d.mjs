export const HTML2D = ` "Hallmarking":function(){return quickAdd("hallmark","Send for Hallmarking",[["orderId","Order","order"],["item","Item","text","","Halo ring"],["metal","Metal",["18K Yellow Gold","18K White Gold","18K Rose Gold","14K Yellow Gold","Platinum 950","925 Sterling Silver"]],["weight","Weight (g)","number"],["assayOffice","Assay Office",["London Assay Office","Birmingham Assay Office","Sheffield Assay Office","Edinburgh Assay Office"]]],"Send to Assay")},
 "Diamond Inventory":function(){return quickAdd("stone","Add Certified Stone",[["shape","Shape",["Round","Oval","Emerald","Cushion","Pear","Princess","Marquise","Radiant","Asscher","Heart"]],["carat","Carat","number","1"],["origin","Origin",["Lab-Grown","Natural"]],["colour","Colour",["D","E","F","G"]],["clarity","Clarity",["VVS1","VVS2","VS1"]],["lab","Lab",["IGI","GIA"]],["certNo","Certificate No","text"],["cost","Cost (£)","number"]],"Add Stone")},
 "After-Sales":function(){return quickAdd("aftersales","New After-Sales Ticket",[["orderId","Order","order"],["type","Type",["Resizing","Repair","Warranty","Re-polish","Rhodium Plating"]],["issue","Issue","text","","Ring size change"],["cost","Cost (£)","number","0"]],"Create Ticket")},
 "Returns & Buyback":function(){return quickAdd("return","New Return Request",[["orderId","Order","order"],["reason","Reason","text","","Wrong ring size"],["detail","Detail","text"],["personalised","Personalised Item?",["No","Yes"]]],"Create Return")},
 "Customs & Tax":function(){return quickAdd("customs","New Customs Entry",[["orderId","Order","order"],["destination","Destination","country","Norway"]],"Create Customs Entry")},
 "Growth":function(){return quickAdd("lead","Add Lead",[["name","Lead Name","text","","Lead A***"],["country","Country","country","Norway"],["source","Source",["Ring Builder","WhatsApp","Instagram","Website","Referral"]],["interest","Interest","text","","Classic Solitaire 1ct"],["temperature","Temperature",["Hot","Warm","Cold"]]],"Add Lead")},
 "Finance":function(){return quickAdd("invoice","Add Vendor Invoice",[["orderId","Order","order"],["vendor","Vendor","vendor"],["milestone","Milestone",["30% Advance","40% CAD/Casting","30% QC Pass","100% Completion"]],["amount","Amount (vendor currency)","number"],["currency","Currency",["INR","GBP","USD","EUR","NOK"]]],"Add Invoice")},
 "Notifications":function(){return '<div class="card"><h3>Notification Controls</h3><div class="btnrow">'
   +'<button class="btn" data-act="notification-read" data-id="">Mark All Read</button>'
   +'<span class="muted">'+S.notifications.filter(function(n){return !n.read}).length+" unread of "+S.notifications.length+"</span></div>"
   +S.notifications.map(function(n){return '<p class="small">'+(n.read?"✓ ":"● ")+"<b>"+esc(str(n.title||n.type))+"</b> — "+esc(str(n.message||n.text))
     +(n.read?"":' <button class="btn outline sm" data-act="notification-read" data-id="'+esc(n.id)+'">Mark Read</button>')+"</p>"}).join("")+"</div>"},
 "Customer Tracking":function(){return '<div class="card"><h3>Customer Actions</h3><div class="btnrow">'
   +'<button class="btn" data-act="copy-track">Copy Tracking Link</button>'
   +'<button class="btn outline" data-act="goto" data-id="Orders">Back to Orders</button>'
   +'<span class="muted">Customer sees milestones only — vendor, internal stage and cost stay hidden.</span></div></div>'}
};
function moduleGrid(){
 var counts={};MODULES.forEach(function(m){if(m[0]!=="__group")counts[m[0]]=navCount(m[0])});
 return '<h2 style="margin:6px 0 4px">'+(currentRole==="Super Admin"?"All Modules":"My Modules — "+esc(currentRole))+'</h2><p class="muted" style="margin:0">'+(currentRole==="Super Admin"?"Every ERP function — tap any module to open it.":"Only modules related to your profile are visible. All other data is hidden.")+'</p><div class="modgrid">'
  +MODULES.filter(function(m){return m[0]!=="__group"&&canSeeModule(m[0])}).map(function(m){
    return '<button class="modcard" data-act="goto" data-id="'+esc(m[0])+'"><span class="ic">'+esc(m[1])+"</span><b>"+esc(m[0])+"</b><span>"
     +(counts[m[0]]?counts[m[0]]+" records · ":"")+"Open →</span></button>"}).join("")+"</div>"}
function quickActions(){
 var q="";
 if(canSeeModule("Orders")&&canEditModule("orders"))q+='<button class="btn" data-act="goto-new-order">+ New Order</button>';
 if(canSeeModule("Customers")&&canEditModule("customers"))q+='<button class="btn outline" data-act="goto-add-customer">+ Add Customer</button>';
 if(canSeeModule("Products")&&canEditModule("products"))q+='<button class="btn outline" data-act="goto-add-product">+ Add Product</button>';
 if(canSeeModule("Storefront Control"))q+='<button class="btn outline" data-act="goto" data-id="Storefront Control">Banners</button>';
 if(canSeeModule("Offers & Promotions"))q+='<button class="btn outline" data-act="goto" data-id="Offers & Promotions">Offers</button>';
 if(canSeeModule("Profit & Costing"))q+='<button class="btn outline" data-act="goto" data-id="Profit & Costing">Profit & Costing</button>';
 return q?'<div class="quickrow">'+q+"</div>":""}
var VIEWS={"Ring Builder":vRingBuilder,"Today":vToday,"Ring Size Guide":vRingSizeGuide,"BENAVI Process":vBenavi,"Dashboard":vDashboard,"Orders":vOrders,"Products":vProducts,"Categories":vCategories,"Customers":vCustomers,"CAD":vCad,
 "Procurement":vProcurement,"Materials":vMaterials,"Production":vProduction,"Vendors":vVendors,
 "QC":vQc,"Finance":vFinance,"Shipping":vShipping,"Customer Tracking":vTracking,
 "Reports":vReports,"Settings / Rate Card":vSettings,"Notifications":vNotifications,"FRS Coverage":vFrs,
 "Certificates":vCertificates,"Hallmarking":vHallmarking,"Diamond Inventory":vDiamondInventory,"Metal Account":vMetalAccount,
 "After-Sales":vAfterSales,"Returns & Buyback":vReturns,"Customs & Tax":vCustoms,"Proposal Deadlines":vProposals,"Growth":vGrowth,"Storefront Control":vStorefront,"Offers & Promotions":vOffers,"VIP Clients":vVip,"Store Credit":vCredit,"Frontend Preview":vPreview,"Profit & Costing":vProfit,"Sales Partners":vPartners,"Website Analytics":vAnalytics,"Job Sheet":vJobSheet,"Consultations":vConsultations,"Documents":vDocuments,"Return Desk":vReturnDesk,"Quote Sheet":vQuoteSheet};
function navCount(name){
 if(!S)return "";
 var map={"Orders":S.orders.length,"Ring Builder":arr(S.ringDesigns).filter(function(d){return d.status!=="Converted"}).length,"Products":arr(S.products).length,"Categories":arr(S.categories).length,"Customers":S.customers.length,"CAD":S.cadJobs.length,
  "Procurement":S.requirements.length,"Materials":S.materials.length,"Vendors":S.vendors.length,
  "QC":S.qc.length,"Shipping":S.shipments.length,"Notifications":S.notifications.length,
  "Production":S.orders.filter(function(o){return !isDelivered(o)}).length,
  "Certificates":arr(S.certificates).length,"Hallmarking":arr(S.hallmarks).filter(function(x){return x.required&&x.status!=="Hallmarked"}).length,
  "Diamond Inventory":arr(S.diamondInventory).filter(function(x){return x.status==="Available"}).length,
  "After-Sales":arr(S.afterSales).filter(function(x){return x.status!=="Closed"}).length,
  "Returns & Buyback":arr(S.returns).length,"Customs & Tax":arr(S.customs).length,
  "Proposal Deadlines":S.orders.filter(function(o){return o.proposalDate}).length,
  "Growth":arr(S.leads).filter(function(x){return x.temperature==="Hot"}).length,"Consultations":arr(S.consultations).filter(function(c){return c.status==="Requested"}).length,"Storefront Control":arr(S.banners).filter(function(b){return b.status==="Published"}).length,"Offers & Promotions":arr(S.coupons).filter(function(c){return c.status==="Active"}).length,"VIP Clients":S.customers.filter(function(c){return c.tier==="VIP"||c.tier==="VVIP"}).length,"Store Credit":S.customers.filter(function(c){return num(c.creditBalance)>0}).length,"Profit & Costing":S.orders.filter(function(o){return o.costing&&o.costing.lowMargin}).length};
 return map[name]!=null?String(map[name]):""}
var SFULL=null;
function applyRoleData(){
 if(!S)return;
 if(!SFULL||S._rev!==SFULL._rev)SFULL=S;
 var full=SFULL;
 if(currentRole==="Super Admin"){S=full;return}
 var copy=Object.assign({},full);
 if(currentRole==="Vendor"){
  var myVendor=selVendor||"Aurum Casting Co";selVendor=myVendor;
  copy.vendors=arr(full.vendors).filter(function(v){return str(v.name)===myVendor});
  copy.orders=arr(full.orders).filter(function(o){return arr(o.routeDetailed).some(function(r){return str(r.vendor).indexOf(myVendor)>-1})||arr(o.route).some(function(r){return str(r.vendor)===myVendor})});
  copy.invoices=arr(full.invoices).filter(function(i){return str(i.vendor).indexOf(myVendor)>-1});
  copy.customers=[];copy.products=[];copy.creditLedger=[];copy.leads=[];
 }else if(currentRole==="Customer"){
  copy.orders=arr(full.orders).slice(0,1);selTrack=copy.orders[0]?copy.orders[0].id:"";
  copy.customers=[];copy.vendors=[];copy.invoices=[];copy.payments=[];copy.creditLedger=[];copy.leads=[];copy.notifications=[];
 }else if(currentRole==="Sales Partner"){
  var myP=arr(full.partners)[0];var pid=myP?myP.id:"";
  copy.partners=myP?[myP]:[];copy.partnerLeads=arr(full.partnerLeads).filter(function(l){return l.partnerId===pid});
  copy.partnerQuotes=arr(full.partnerQuotes).filter(function(q){return q.partnerId===pid});
  copy.commissionPayouts=arr(full.commissionPayouts).filter(function(x){return x.partnerId===pid});
  copy.orders=arr(full.orders).filter(function(o){return o.partnerId===pid});
  copy.customers=arr(full.customers).filter(function(c){return c.partnerId===pid});
  copy.products=arr(full.products).filter(function(pr){return pr.status==="Live"});
  copy.vendors=[];copy.invoices=[];copy.creditLedger=[];copy.leads=[];copy.payments=[];
  copy.cadJobs=[];copy.qc=[];copy.nc=[];copy.materials=[];copy.requirements=[];copy.quotes=[];copy.pos=[];
  copy.shipments=[];copy.certificates=[];copy.hallmarks=[];copy.diamondInventory=[];copy.meleeParcels=[];
  copy.metalLedger=[];copy.afterSales=[];copy.returns=[];copy.customs=[];copy.reviews=[];copy.rewards=[];
  copy.activity=[];copy.notifications=[];copy.meltingBatches=[];copy.rateHistory=[];copy.customerMessages=[];copy.consultations=[];copy.referrals=[];copy.goldRates=null;copy.goldAlert=null;
 }else if(currentRole==="Sales Executive"){
  copy.orders=arr(full.orders).filter(function(o){return str(o.salesperson)==="Amara"});
  copy.customers=arr(full.customers).filter(function(c){return str(pick(c,["salesperson","sales"],""))==="Amara"});
  copy.invoices=[];copy.creditLedger=[];
 }
 if(!canProfit()){copy.orders=arr(copy.orders).map(function(o){var x=Object.assign({},o);delete x.costing;delete x.estCost;delete x.actCost;return x});
  copy.products=arr(copy.products).map(function(p){var x=Object.assign({},p);delete x.bom;delete x.grossProfit;delete x.marginPct;delete x.lowMargin;return x});}
 S=copy;
}
var cadApproveToken="";var jobUpdateToken="";var docOrderId=null,docBack="Orders";var jobPhotoData="",jobPhotoName="";
var EDIT_ACTS={"advance":"production","route-complete":"production","route-skip":"production","route-rework":"production","route-check":"production","route-model":"production","route-model-vendor-save":"production",
"cad-next":"cad","cad-lock":"cad","cad-revision":"cad","cad-send-customer":"cad","cad-save-specs":"cad","qc-criterion":"qc","qc-pass":"qc","qc-reject":"qc","qc-rework":"qc",
"record-payment":"finance","invoice-next":"finance","quote-approve":"procurement","po-next":"procurement","material-return":"materials",
"cert-download":"orders","cert-share":"orders","shipment-dispatch":"shipping","shipment-deliver":"shipping","shipment-next":"shipping","shipment-delay":"shipping","shipment-checklist":"shipping","shipment-tracking-save":"shipping","shipment-tracking-status":"shipping","aftership-settings-save":"settings","salesperson-save":"settings","salesperson-payout":"settings","create-order":"orders","create-product":"products","order-address-update":"orders","customer-update":"customers",
"product-toggle":"products","product-update":"products","bulk-import":"products","toggle-bulk":"products","toggle-new-order":"orders",
"goto-new-order":"orders","goto-add-customer":"customers","goto-add-product":"products","save-rate":"settings","create-record":null};
function scrubEditButtons(){
 if(currentRole==="Super Admin")return;
 document.querySelectorAll("[data-act]").forEach(function(el){
  var a=el.getAttribute("data-act");
  if(a==="goto"&&!canSeeModule(el.getAttribute("data-id")||"")){el.remove();return}
  if(a in EDIT_ACTS){var m=EDIT_ACTS[a]||MODULE_OF_VIEW[view];if(!canEditModule(m))el.remove()}
 });
 if(!canEditView(view)){
  document.querySelectorAll("main input,main select,main textarea,.drawer input,.drawer select,.drawer textarea").forEach(function(el){
   if(el.id==="globalSearch"||el.id==="ordSearch"||el.id==="prodSearch")return;
   if(el.getAttribute("data-change")&&/preview|sel-track|f-|pf-|cust/.test(el.getAttribute("data-change")))return;
   el.disabled=true});
 }
 var no=document.querySelector('.topbar [data-act="goto-new-order"]');
 if(no&&!(canSeeModule("Orders")&&canEditModule("orders")))no.remove();
}
function render(){
 if(typeof npSnapshot==="function"&&document.getElementById("np-name"))npSnapshot();
 applyRoleData();
 if(view!=="Job Sheet"&&view!=="Documents"&&view!=="Quote Sheet"&&!canSeeModule(view))view=firstView();
 var nav=document.getElementById("nav");
 nav.innerHTML=visibleModules().map(function(m){
  if(m[0]==="__group")return '<div class="grp">'+esc(m[1])+"</div>";
  var c=navCount(m[0]);
  return '<button data-act="goto" data-id="'+esc(m[0])+'"'+(m[0]===view?' class="on"':"")
   +'><span class="ic">'+esc(m[1])+"</span>"+esc(m[0])+(c?'<span class="ct">'+esc(c)+"</span>":"")+"</button>"}).join("");
 document.getElementById("topTitle").textContent=view;
 var liveBadge=document.getElementById("liveBadge");if(liveBadge)liveBadge.style.display=(S&&S.liveMode)?"":"none";
 var rs=document.getElementById("roleSwitch");if(rs&&!rs.options.length){rs.innerHTML=ROLES.map(function(r){return '<option'+(r===currentRole?" selected":"")+'>'+esc(r)+'</option>'}).join("")}if(rs)rs.value=currentRole;
 var rs2=document.getElementById("roleSwitch2");if(rs2&&!rs2.options.length){rs2.innerHTML=ROLES.map(function(r){return '<option'+(r===currentRole?" selected":"")+'>'+esc(r)+'</option>'}).join("")}if(rs2)rs2.value=currentRole;
 var main=document.getElementById("main");
 if(jobUpdateToken){main.innerHTML=vJobUpdate(jobUpdateToken);labelTables(main);return}
 if(cadApproveToken){main.innerHTML=vCadApproval(cadApproveToken)+'<p style="text-align:center"><button class="btn outline sm" data-act="cad-back-erp">← Back to DETARA ERP</button></p>';labelTables(main);return}
 try{var vh=(VIEWS[view]||vDashboard)();if(view==='Dashboard')vh+=quickActions()+moduleGrid();if(QA_FORMS[view]&&canEditView(view))vh+=QA_FORMS[view]();main.innerHTML=vh;labelTables(main);scrubEditButtons()}
 catch(e){main.innerHTML='<div class="card"><h3>Something went wrong rendering '+esc(view)+'</h3><p class="muted">'+esc(e.message)+"</p></div>"}
 if(view==="Products"&&showNewProduct&&typeof refreshNpSeo==="function")refreshNpSeo(false);
 if(view==="Orders"&&showNewOrder)refreshPrice();
 if(view==="Returns & Buyback")refreshBuyback();
 if(view==="Growth")refreshOldGold();
 if(view==="Offers & Promotions")refreshMarginGuard();
 openDrawer();
}
function goto(v){if(!canSeeModule(v)){toast("🔒 "+currentRole+" has no access to "+v+".");return}view=v;render();window.scrollTo(0,0)}
function shipmentFormValues(id){
 function value(field){var e=document.getElementById("ship-"+field+"-"+id);return e?e.value:""}
 return {courier:value("courier"),trackingNumber:value("tracking").trim(),eta:value("eta"),delayReason:value("delay").trim()}}
function shipmentStatusAction(id,status,adminOverride){
 var courierField=document.getElementById("ship-courier-"+id);
 var payload={type:"shipment-tracking-status",id:id,shipmentId:id,trackingStatus:status,adminOverride:!!adminOverride};
 if(courierField)Object.assign(payload,shipmentFormValues(id));
 act(payload,status==="Shipped"&&!courierField?"✓ Dispatched — now add courier and tracking number."
  :status==="Delay"?"Delay marked — follow up with the courier today.":"✓ Tracking updated: "+status+".")}
document.addEventListener("click",function(ev){
 var el=ev.target.closest("[data-act]");if(!el)return;
 var a=el.getAttribute("data-act"),id=el.getAttribute("data-id")||"";
 if(el.tagName==="A")ev.preventDefault();
 if(a==="login"){
   var em=document.getElementById("login-email"),pw=document.getElementById("login-password");
   api("/api/auth/login","POST",{email:em?em.value:"",password:pw?pw.value:""}).then(async function(res){
     setAuth(res.token,res.user);await loadState();render();
     toast("Welcome, "+res.user.name+" ("+res.user.role+").");
     if(res.user.mustChangePassword)toast("Please change your temporary password in Settings / Rate Card.",6000);
   }).catch(function(e){showLogin(e.message)});
 }
 else if(a==="logout"){api("/api/auth/logout","POST",{}).catch(function(){}).then(function(){setAuth("",null);S=null;showLogin("You have been signed out.")})}
 else if(a==="change-password"){
   var cur=document.getElementById("pw-current"),nw=document.getElementById("pw-new");
   api("/api/auth/change-password","POST",{currentPassword:cur?cur.value:"",newPassword:nw?nw.value:""}).then(function(){
     toast("Password changed. Please sign in again.");setAuth("",null);S=null;showLogin("Password changed — sign in with your new password.");
   }).catch(function(e){toast("Error: "+e.message)});
 }
 else if(a==="user-create"){
   var g=function(i){var e=document.getElementById(i);return e?e.value:""};
   api("/api/auth/users","POST",{action:"create",name:g("nu-name"),email:g("nu-email"),password:g("nu-password"),role:g("nu-role"),linkedVendor:g("nu-vendor")||null,linkedPartnerId:g("nu-partner")||null,linkedSalespersonId:g("nu-salesperson")||null}).then(function(){
     toast("User created.");loadState().then(render);
   }).catch(function(e){toast("Error: "+e.message)});
 }
 else if(a==="user-toggle"||a==="user-reset"||a==="user-profile"){
   var payload={userId:id};
   if(a==="user-toggle")payload.action=el.getAttribute("data-next")==="disable"?"disable":"enable";
   if(a==="user-reset"){var np=window.prompt("New temporary password for this user (min 8 characters):");if(!np)return;payload.action="reset-password";payload.password=np}
   if(a==="user-profile"){var sel=document.getElementById("profile-"+id);payload.action="assign-profile";payload.role=sel?sel.value:"";var lsp=document.getElementById("linked-salesperson-"+id);payload.linkedSalespersonId=lsp?(lsp.value||null):null}
   api("/api/auth/users","POST",payload).then(function(){toast("User updated.");loadState().then(render)}).catch(function(e){toast("Error: "+e.message)});
 }
 else if(a==="salesperson-save"){
   var spId=id||"";var sg=function(i){var e=document.getElementById(i);return e?e.value:""};
   var spName=spId?sg("sp-name-"+spId):sg("sp-new-name");
   if(!spName.trim()){toast("Salesperson name is required.");return}
   act({type:"salesperson-save",id:spId,name:spName,email:spId?sg("sp-email-"+spId):sg("sp-new-email"),phone:spId?sg("sp-phone-"+spId):sg("sp-new-phone"),commissionPct:num(spId?sg("sp-commission-"+spId):sg("sp-new-commission")),monthlyTarget:num(spId?sg("sp-target-"+spId):sg("sp-new-target")),active:(spId?sg("sp-active-"+spId):sg("sp-new-active"))!=="Inactive"},
     spId?"Salesperson updated — order dropdown refreshed.":"Salesperson added — now available in the order dropdown.")}
 else if(a==="salesperson-payout"){
   var pg=function(i){var e=document.getElementById(i);return e?e.value:""};
   var pAmt=num(pg("sp-payout-amount-"+id));
   if(pAmt<=0){toast("Enter a payout amount first.");return}
   act({type:"salesperson-payout",salespersonId:id,amount:pAmt,method:pg("sp-payout-method-"+id)||"Bank Transfer",reference:pg("sp-payout-ref-"+id)},
     "Salesperson commission payout recorded — balance updated.")}
 else if(a==="menu-toggle"){var sb=document.getElementById("sidebar"),scm=document.getElementById("scrim");if(sb){sb.classList.toggle("open");if(scm)scm.classList.toggle("open",sb.classList.contains("open"))}}
 else if(a==="goto"){var sb2=document.getElementById("sidebar"),sc2=document.getElementById("scrim");if(sb2)sb2.classList.remove("open");if(sc2&&!drawerOrderId&&!drawerCustomerId&&!drawerProductId)sc2.classList.remove("open");goto(id)}
 else if(a==="kpi-goto"){var fl=el.getAttribute("data-filter")||"";F.overdue=(fl==="overdue");if(fl==="overdue"){F.q="";F.status="";F.source="";F.country=""}goto(id);
   if(fl==="overdue")toast("Overdue filter applied — showing only overdue orders. Tap Clear to see all.")}
 else if(a==="dash-range"){dashRange=num(id)||30;render()}
 else if(a==="goto-add-customer"){view="Customers";showNewCustomer=true;render();window.scrollTo(0,0)}
 else if(a==="goto-add-product"){view="Products";showNewProduct=true;render();window.scrollTo(0,0)}
 else if(a==="create-record"){var fields={};document.querySelectorAll("[id^='qa-"+id+"-']").forEach(function(e){fields[e.id.slice(("qa-"+id+"-").length)]=e.value});
   act({type:"create-record",kind:id,fields:fields},"Saved — new "+id+" record added.")}
 else if(a==="shipment-checklist"){
   // Instant tick: update locally + DOM first, save in background, no full reload.
   var item=el.getAttribute("data-item")||"";
   var sh=byId(S.shipments,id);
   if(!sh||!item){toast("Checklist item not found — refresh and try again.")}
   else{
    sh.checklist=sh.checklist||{};
    var wasComplete=false,ord0=byId(S.orders,sh.orderId)||{};
    try{wasComplete=shipmentGate(sh,ord0).complete}catch(e){}
    sh.checklist[item]=!sh.checklist[item];
    var nowDone=!!sh.checklist[item];
    el.innerHTML=(nowDone?"✓":"○")+" "+esc(el.textContent.replace(/^[✓○]\\s*/,""));
    el.setAttribute("aria-pressed",nowDone?"true":"false");
    el.classList.toggle("gold",nowDone);
    var card=el.closest(".ship-card");
    var gate=null;try{gate=shipmentGate(sh,ord0)}catch(e){}
    if(card&&gate){
     var line=card.querySelector(".stage-line b");
     if(line)line.textContent="Checklist Progress · "+gate.done+"/"+gate.total;
     var grp=el.closest(".gate-group");
     if(grp){var dg=gate.groups.filter(function(g){return g.title==="Dispatch Checklist"})[0];
      if(dg){var gh=grp.querySelector("h4");if(gh)gh.textContent=dg.title+" · "+dg.done+"/"+dg.total+(dg.complete?" ✓":"");
       var bar=grp.querySelector(".gate-bar i");if(bar)bar.style.width=Math.round(dg.done/dg.total*100)+"%"}}
    }
    toast(nowDone?"✓ Ticked — saving in background…":"○ Unticked — saving in background…",1800);
    api("/api/action","POST",{type:"shipment-checklist",id:id,item:item}).then(function(res){
      if(res&&res.state){var keepView=view;applyState(res.state);view=keepView}
      toast("✓ Checklist saved.",1600);
      if(gate&&gate.complete!==wasComplete)render();
    }).catch(function(e){
      sh.checklist[item]=!sh.checklist[item];
      render();toast("Error saving checklist: "+e.message,4500);
    });
   }
 }
 else if(a==="notification-read")act({type:"notification-read",id:id},"Notifications marked read.");
 else if(a==="copy-track"){var link=location.origin+location.pathname+"#track-"+(selTrack||"");
   if(navigator.clipboard)navigator.clipboard.writeText(link);toast("Tracking link copied: "+link)}
 else if(a==="clear-cust-filters"){CF={q:"",tier:""};render()}
 else if(a==="goto-new-order"){view="Orders";showNewOrder=true;drawerOrderId=null;drawerCustomerId=null;render();
   var c=document.getElementById("newOrderCard");if(c)c.scrollIntoView({behavior:"smooth"})}
 else if(a==="toggle-new-order"){showNewOrder=!showNewOrder;render()}
 else if(a==="refresh"){loadState().then(function(){render();toast("State refreshed.")}).catch(function(e){toast("Error: "+e.message)})}
 else if(a==="open-order"){if(id){drawerOrderId=id;drawerCustomerId=null;drawerProductId=null;drawerTab="Spec";openDrawer()}}
 else if(a==="open-customer"){drawerCustomerId=id;drawerOrderId=null;drawerProductId=null;openDrawer()}
 else if(a==="close-drawer"){drawerOrderId=null;drawerCustomerId=null;drawerProductId=null;var sb3=document.getElementById("sidebar");if(sb3)sb3.classList.remove("open");openDrawer()}
 else if(a==="drawer-tab"){drawerTab=id;openDrawer()}
 else if(a==="clear-filters"){F={q:"",status:"",source:"",country:"",overdue:false};
   var gs=document.getElementById("globalSearch");if(gs)gs.value="";render()}
 else if(a==="pick-model"){var mm=el.getAttribute("data-model")||"A";var hid=document.getElementById("no-model");if(hid)hid.value=mm;
   ["A","B"].forEach(function(x){var b=document.getElementById("no-model-"+x);if(b){b.style.border="3px solid "+(x===mm?"var(--gold)":"var(--line)");b.style.background=x===mm?"#FBF4E4":"#fff";
    var t=b.querySelector("span");if(t)t.textContent=(x===mm?"✓ ":"")+(x==="A"?"Model A — Single Manufacturer":"Model B — Split Vendors")}});
   var af=document.getElementById("no-model-a-fields"),bn=document.getElementById("no-model-b-note");
   if(af)af.style.display=mm==="A"?"":"none";if(bn)bn.style.display=mm==="B"?"":"none";
   toast(mm==="A"?"Model A selected — one manufacturer will handle all stages.":"Model B selected — separate specialist vendor for each stage.");}
 else if(a==="create-order")createOrder();
 else if(a==="route-check"){var ca=el.getAttribute("data-action")||"complete";el.disabled=true;el.textContent=ca==="complete"?"☑":"☐";
   act({type:"route-step",orderId:id,step:el.getAttribute("data-step"),action:ca},
    ca==="complete"?"✓ "+el.getAttribute("data-step")+" complete — checklist saved, customer tracking updated.":"Stage reopened for rework: "+el.getAttribute("data-step"))}
 else if(a==="route-complete")act({type:"route-step",orderId:id,step:el.getAttribute("data-step"),action:"complete"},"✓ Route step complete: "+el.getAttribute("data-step"));
 else if(a==="route-skip")act({type:"route-step",orderId:id,step:el.getAttribute("data-step"),action:"skip"},"Route step skipped.");
 else if(a==="route-rework")act({type:"route-step",orderId:id,step:el.getAttribute("data-step"),action:"rework"},"Rework loop — step reopened.");
 else if(a==="route-model"){var md=el.getAttribute("data-model");act({type:"route-model",orderId:id,model:md},
   "✓ Model "+md+" selected — "+(md==="A"?"ONE manufacturer for all stages, all-in quote, no per-stage vendor choice.":"per-stage specialist vendor dropdowns are now available.")+" Cost and profit have been updated.");}
 else if(a==="route-model-vendor-save"){
   var sv=document.getElementById("route-single-vendor"),sq=document.getElementById("route-single-quote");
   act({type:"route-model-vendor",orderId:id,vendor:sv?sv.value:"",modelAQuote:sq?num(sq.value):0,modelAQuoteCurrency:(byId(S.orders,id)||{}).modelAQuoteCurrency||"INR"},
    "✓ Single manufacturer saved — all stages are now with "+(sv?sv.value:"the selected manufacturer")+".")}
 else if(a==="advance")act({type:"advance",id:id,orderId:id,verb:"advance-stage"},"✓ Stage advanced: "+id+" — next stage saved.");
 else if(a==="record-payment"){
   var o=byId(S.orders,id);var bal=o?balance(o):0;
   var amt=window.prompt("Record payment for "+id+" (balance "+money(bal)+"). Amount in £:",bal||"");
   if(amt===null||amt==="")return;
   var n=num(amt);if(!(n>0)){toast("Enter a valid amount.");return}
   act({type:"payment",id:id,orderId:id,amount:n,verb:"record-payment"},"Payment of "+money(n)+" recorded for "+id+".")}
 else if(a==="cad-next")act({type:"cad-next",id:id,jobId:id,next:true},"✓ CAD next step saved.");
 else if(a==="cad-lock")act({type:"cad-status",id:id,jobId:id,verb:"lock",status:"Locked for Production"},"✓ CAD locked for production — it is now immutable.");
 else if(a==="cad-revision")act({type:"cad-status",id:id,jobId:id,verb:"revision",status:"Revision Required"},"✓ New CAD revision created — In Progress.");
 else if(a==="cad-send-customer")act({type:"cad-send-customer",id:id,jobId:id},"✓ Approval link sent to the customer — logged for Email/WhatsApp. Use Copy Approval Link to copy it.");
 else if(a==="cad-copy-link"){var jj=byId(S.cadJobs,id);var lk=jj?cadApprovalLink(jj):"";if(navigator.clipboard)navigator.clipboard.writeText(lk);toast("Approval link copied: "+lk,5000)}
 else if(a==="cad-open-approval"){var jj2=byId(S.cadJobs,id);if(jj2&&jj2.approval){location.hash="cad-approve-"+jj2.approval.token;cadApproveToken=jj2.approval.token;render();window.scrollTo(0,0)}}
 else if(a==="cad-save-specs"){var specs={};["dimensions","gold14k","gold18k","diamondPcs","diamondCt","baguette"].forEach(function(k){var e=document.getElementById("cspec-"+id+"-"+k);specs[k]=e?e.value:""});
   act({type:"cad-upload",id:id,jobId:id,specs:specs},"✓ CAD specs saved.")}
 else if(a==="cad-cust-approve"||a==="cad-cust-change"){
   var cm=document.getElementById("cadCustComment");var dec=a==="cad-cust-approve"?"approve":"change";
   api("/api/action","POST",{type:"cad-customer-decision",token:cadApproveToken,decision:dec,comment:cm?cm.value:""})
    .then(function(res){if(res&&res.state)applyState(res.state);render();
      toast(dec==="approve"?"✓ Thank you! The design is approved and locked — production will begin.":"Change request received — a new revision will be created and the team will share the updated design soon.",6000)})
    .catch(function(e){toast("Error: "+e.message)})}
 else if(a==="cad-back-erp"){cadApproveToken="";location.hash="";render()}
 else if(a==="quote-approve")act({type:"quote-approve",id:id,quoteId:id,verb:"approve",status:"Approved"},"Quote approved — PO can now be raised.");
 else if(a==="po-next")act({type:"po-status",id:id,poId:id,verb:"next"},"Purchase order moved to next status.");
 else if(a==="material-return")act({type:"material-return",id:id,materialId:id,amount:0.1,qty:0.1,verb:"return"},"Returned +0.1 to stock.");
 else if(a==="vendor-portal"){selVendor=id;if(view!=="Vendors")view="Vendors";render()}
 else if(a==="qc-toggle"){
   var qq=byId(S.qc,id);if(!qq)return;
   var crit2=el.getAttribute("data-criterion"),st2=qcState(qq);
   st2[crit2]=st2[crit2]==="Fail"?"Pass":"Fail";
   var fail2=st2[crit2]==="Fail";
   el.style.border="2px solid "+(fail2?"var(--red)":"var(--green)");
   el.style.background=fail2?"var(--red-bg)":"var(--green-bg)";
   el.textContent=(fail2?"✕ FAIL — ":"✓ ")+crit2;
   var card=document.getElementById("qc-card-"+id),fails2=qcFails(qq);
   if(card){var sum=card.querySelector("[data-qc-summary]");if(sum)sum.innerHTML="<b>"+(fails2.length?fails2.length+" failed: "+esc(fails2.join(", ")):"All "+QC_CRITERIA.length+" items pass ✓")+"</b>";
    var fin=card.querySelector('[data-act="qc-final"]');
    if(fin){fin.style.background=fails2.length?"var(--red)":"var(--green)";
     fin.textContent=fails2.length?"✕ Reject + Send for Rework ("+fails2.length+" failed)":"✓ All Pass — Approve QC"}}
   clearTimeout(qcSaveTimers[id]);
   qcSaveTimers[id]=setTimeout(function(){
     api("/api/action","POST",{type:"qc",id:id,qcId:id,criteria:Object.assign({},qcLocal[id])})
      .then(function(res){if(res&&res.state){var keep=qcLocal[id];applyState(res.state);qcLocal[id]=keep;SFULL=S}
        toast(fails2.length?"Saved — "+fails2.length+" failed item(s) recorded.":"Saved in background ✓",1800)})
      .catch(function(e){toast("QC save failed: "+e.message,5000)});
   },500);
 }
 else if(a==="qc-final"){
   var qf=byId(S.qc,id);if(!qf)return;
   var fails3=qcFails(qf);
   el.disabled=true;el.textContent="Saving…";
   api("/api/action","POST",{type:"qc",id:id,qcId:id,criteria:Object.assign({},qcState(qf)),final:true})
    .then(function(res){if(res&&res.state)applyState(res.state);delete qcLocal[id];render();
      toast(fails3.length?"✕ QC rejected — NC raised, order sent for rework.":"✓ QC approved — order moved to Dispatch.",5000)})
    .catch(function(e){el.disabled=false;toast("Error: "+e.message,5000)});
 }
 else if(a==="qc-criterion")act({type:"qc",id:id,qcId:id,criterion:el.getAttribute("data-criterion"),value:el.getAttribute("data-value")},"✓ QC saved.");
 else if(a==="qc-pass")act({type:"qc",id:id,qcId:id,verb:"pass",status:"Passed",result:"Passed"},"QC passed.");
 else if(a==="qc-reject")act({type:"qc",id:id,qcId:id,verb:"reject",status:"Rejected",result:"Rejected"},"QC rejected — NC + rework raised.");
 else if(a==="qc-rework")act({type:"qc",id:id,qcId:id,verb:"rework",status:"Rework",result:"Rework"},"Sent for rework — reinspection required.");
 else if(a==="invoice-next")act({type:"invoice-status",id:id,invoiceId:id,verb:"next"},"Invoice moved to next approval state.");
 else if(a==="shipment-dispatch")act({type:"shipment",id:id,shipmentId:id,verb:"dispatch",status:"Dispatched"},"Shipment dispatched.");
 else if(a==="shipment-dispatch-override"){if(window.confirm("Admin override: dispatch with customer balance pending? Certificate + address ticks are still required."))act({type:"shipment",id:id,shipmentId:id,verb:"dispatch",status:"Dispatched",adminOverride:true},"Admin override dispatch done — balance still pending.")}
 else if(a==="benavi-save"||a==="benavi-send"){function nv(i){var e=document.getElementById(i);return e?e.value:""}
   var bnD=nv("bn-date"),bnDm=bnD.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);if(bnDm)bnD=bnDm[3]+"."+bnDm[2]+"."+bnDm[1];
   act({type:"personalisation-update",orderId:nv("bn-order"),text:nv("bn-text"),font:nv("bn-font"),name:nv("bn-name"),date:bnD,photoName:nv("bn-photo"),sizeLength:nv("bn-size"),giftWrap:nv("bn-gift")==="Yes",giftMessage:nv("bn-msg"),sendPreview:a==="benavi-send"},a==="benavi-send"?"Preview sent to customer for approval.":"Personalisation draft saved.")}
 else if(a==="benavi-approve"||a==="benavi-change"){var bo=document.getElementById("bn-order");act({type:"personalisation-approve",orderId:bo?bo.value:"",decision:a==="benavi-change"?"change":"approve"},a==="benavi-change"?"Change requested — update preview.":"Personalisation approved — production can start.")}
 else if(a==="stone-pair"){var pa=document.getElementById("pair-a"),pb=document.getElementById("pair-b");act({type:"stone-pair",stoneId:pa?pa.value:"",pairStoneId:pb?pb.value:""},"Stone pair matched.")}
 else if(a==="insurance-valuation"){var io=document.getElementById("ins-order"),iv=document.getElementById("ins-value");act({type:"insurance-valuation",orderId:io?io.value:"",value:num(iv?iv.value:0)},"Insurance valuation issued.")}
 else if(a==="resize-record"){var ro2=document.getElementById("rz-order"),rt=document.getElementById("rz-to");act({type:"resize-record",orderId:ro2?ro2.value:"",toSize:num(rt?rt.value:0)},"Resize recorded in order history.")}
 else if(a==="plating-record"){var po2=document.getElementById("pl-order"),pt=document.getElementById("pl-type");act({type:"plating-record",orderId:po2?po2.value:"",platingType:pt?pt.value:"Rhodium"},"Plating recorded.")}
 else if(a==="anniversary-remind")act({type:"anniversary-remind",customerId:id},"Anniversary reminder logged.");
 else if(a==="loose-stone-add"){function lv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"loose-stone",origin:lv("ls-origin"),shape:lv("ls-shape"),sizeMm:num(lv("ls-mm")),weightCt:num(lv("ls-ct")),stones:num(lv("ls-pcs")),reorderCt:num(lv("ls-reorder"))},"Loose stone parcel added.")}
 else if(a==="loose-stone-adjust"){var d=window.prompt("Carat used (negative, e.g. -0.5) or added (positive):","-0.5");if(d)act({type:"loose-stone",parcelId:id,deltaCt:num(d)},"Loose stone stock updated.")}
 else if(a==="buyback-settings-save"){var mp={},dp={};
   document.querySelectorAll("[data-karat]").forEach(function(e){mp[e.getAttribute("data-karat")]=num(e.value)});
   ["naturalCertified","naturalNoCertificate","labCertified","labNoCertificate"].forEach(function(k){var e=document.getElementById("bbs-dia-"+k);dp[k]=e?num(e.value):0});
   function bv2(i){var e=document.getElementById(i);return e?num(e.value):0}
   act({type:"buyback-settings",settings:{metalPctByKarat:mp,diamondPct:dp,ageDeductionPctPerYear:bv2("bbs-age"),maxAgeDeductionPct:bv2("bbs-agemax"),deductionPct:bv2("bbs-deduction")}},"Buyback margin settings saved.")}
 else if(a==="buyback-approve")act({type:"buyback-approve",id:id},"Buyback approved — credit/payment + stock done.");
 else if(a==="buyback-reject"){if(window.confirm("Reject this buyback?"))act({type:"buyback-approve",id:id,decision:"reject"},"Buyback rejected.")}
 else if(a==="buyback-resale"){function bvv(i){var e=document.getElementById(i);return e?e.value:""}
   var vsel=bvv("bbv-vendor-"+id),payload={type:"buyback-resale",id:id,mode:bvv("bbv-mode-"+id)||"Resale",resaleValue:num(bvv("bbv-value-"+id))};
   if(vsel==="__new__"){var nn=bvv("bbv-newname-"+id).trim();if(!nn){toast("⚠ Enter the new vendor name, or select a vendor from the dropdown.");return}
     payload.newVendor={name:nn,category:bvv("bbv-newcat-"+id)||"Buyer"}}
   else if(vsel)payload.vendorId=vsel;
   act(payload,"Step 3 done — stock out, metal ledger out. Next: mark payment received.")}
 else if(a==="buyback-receive"){var bb2=arr(S.buybacks).find(function(x){return x.id===id});var ra=window.prompt("Step 4 - Amount received from buyer/refiner (£):",bb2?String(num(bb2.resaleValue)):"");if(ra)act({type:"buyback-receive",id:id,receivedAmount:num(ra)},"Closed — final profit/loss confirmed.")}
 else if(a==="buyback-sheet"){var bb=arr(S.buybacks).find(function(x){return x.id===id});if(bb){var w=window.open("","_blank");w.document.write("<html><head><title>Buyback Sheet</title><style>body{font-family:Georgia,serif;background:#F9F7F4;color:#1A1918;padding:40px}h1{letter-spacing:4px}table{width:100%}td{padding:6px 0;border-bottom:1px solid #D5D0C7}</style></head><body><h1>DETARA</h1><h2>Buyback / Exchange Sheet</h2><table><tr><td>Record</td><td>"+esc(bb.id)+"</td></tr><tr><td>Customer</td><td>"+esc(bb.customerName)+"</td></tr><tr><td>Type</td><td>"+esc(bb.kind)+"</td></tr><tr><td>Metal</td><td>"+esc(bb.metal)+" "+fmtN(bb.weight,2)+"g</td></tr><tr><td>Metal Part</td><td>"+money(bb.metalPart)+"</td></tr><tr><td>Diamond Part</td><td>"+money(bb.diamondPart)+"</td></tr><tr><td>Making Value</td><td>0</td></tr><tr><td><b>Customer Gets</b></td><td><b>"+money(bb.total)+"</b></td></tr><tr><td>Status</td><td>"+esc(bb.status)+" / "+esc(bb.stockStatus||"")+"</td></tr>"+(bb.resaleValue!=null?"<tr><td>"+esc(bb.resaleMode)+"</td><td>"+money(bb.resaleValue)+" "+esc(bb.resaleParty||"")+"</td></tr><tr><td>Profit/Loss</td><td>"+money(bb.profitLoss)+"</td></tr>":"")+"</table><p>Assay and certificate/hallmark checked before payment.</p></body></html>");w.document.close();w.print()}}
 else if(a==="buyback-record"){function bv(i){var e=document.getElementById(i);return e?e.value:""}
   if(window.confirm("Record this old gold exchange / buyback valuation?"))act({type:"buyback-record",customerId:bv("bb-customer"),newCustomer:readInlineCustomer("bb","bb-customer")||undefined,kind:bv("bb-kind"),metal:bv("bb-metal"),karat:bv("bb-metal"),weight:num(bv("bb-weight")),diamondOrigin:bv("bb-origin"),certified:bv("bb-cert")==="Yes",ageYears:num(bv("bb-age")),diamondValue:num(bv("bb-diamond"))},"Recorded — pending Super Admin approval.")}
 else if(a==="live-mode-toggle"){var turnOn=!S.liveMode;if(window.confirm(turnOn?"Turn LIVE MODE ON? Sample data will never re-add and Reset becomes protected.":"Turn Live Mode OFF? Sample-data behaviour returns."))act({type:"live-mode",enabled:turnOn},turnOn?"Live Mode ON — live data protected.":"Live Mode OFF.");}
 else if(a==="shipment-deliver")act({type:"shipment",id:id,shipmentId:id,verb:"deliver",status:"Delivered"},"Shipment delivered.");
 else if(a==="shipment-next"){
   var override=el.getAttribute("data-override")==="1";
   if(!override||window.confirm("Admin override: dispatch with customer balance pending? Address confirmation is still required."))
    shipmentStatusAction(id,el.getAttribute("data-status")||"",override)}
 else if(a==="shipment-delay")shipmentStatusAction(id,"Delay",false);
 else if(a==="ship-track-open"){
   var href=el.getAttribute("href")||"";
   if(href&&href!=="#")window.open(href,"_blank","noopener");
   else toast("Enter the tracking number first — the tracking link will appear automatically.")}
 else if(a==="shipment-tracking-save"){
   var saveValues=shipmentFormValues(id);
   if(!saveValues.trackingNumber){toast("Enter the tracking number first — the tracking link will appear automatically.");
    var trackingInput=document.getElementById("ship-tracking-"+id);if(trackingInput)trackingInput.focus()}
   else act(Object.assign({type:"shipment-tracking-save",id:id,shipmentId:id},saveValues),"Tracking saved — tracking link created automatically.")}
 else if(a==="shipment-tracking-status"){
   var statusEl=document.getElementById("ship-status-"+id);
   shipmentStatusAction(id,statusEl?statusEl.value:"",false)}
 else if(a==="aftership-settings-save"){var ae=document.getElementById("aftership-enabled"),ak=document.getElementById("aftership-api-key");
   var hasKey=!!(ak&&ak.value.trim()); if(ak)ak.value="";
   act({type:"aftership-settings-save",enabled:!!(ae&&/^On/.test(ae.value)),apiKeyPlaceholderSaved:hasKey},
     "AfterShip settings saved. Manual tracking continues until the server API key is configured.")}
 else if(a==="track-order"){selTrack=id;drawerOrderId=null;drawerCustomerId=null;goto("Customer Tracking")}
 else if(a==="export-csv")exportCsv();
 else if(a==="export-kind")exportKind(id);
 else if(a==="toggle-bulk"){showBulk=!showBulk;render()}
 else if(a==="bulk-preview"){var bc=document.getElementById("bulk-csv");bulkPreview=parseCsvPreview(bc?bc.value:"");render();toast(bulkPreview.length?bulkPreview.length+" rows in preview — tap Import & Save.":"No CSV rows found.")}
 else if(a==="bulk-import")bulkImport();
 else if(a==="bulk-template"){var kind2=document.getElementById("bulk-kind")?document.getElementById("bulk-kind").value:"products";
   var tpl=kind2==="customers"?"name,email,phone,country,city,source\\nSample Customer,sample@example.com,+44 7000 000000,UK,London,Manual"
    :kind2==="orders"?"setting,shape,origin,carat,metal,size,paid\\nClassic Solitaire,Round,Lab-Grown,1.00,18K White Gold,7,500"
    :"name,sku,category,collection,setting,shape,pricingMode,metals,origins,caratSteps,baseWeight,melee,meleeMm,status,imageUrl,tags,countries,deliveryDays\\nOval Hidden Halo Ring,,Engagement Rings,Core,Hidden Halo,Oval,Centre Diamond,18K White Gold,Lab-Grown,1.00,3.6,20,1.3,Draft,https://example.com/ring.jpg,halo|oval,UK|Norway,28";
   var bl=new Blob([tpl],{type:"text/csv"});var aa=document.createElement("a");aa.href=URL.createObjectURL(bl);aa.download="detara-"+kind2+"-template.csv";document.body.appendChild(aa);aa.click();aa.remove();toast("Template downloaded.")}
 else if(a==="save-rate")saveRate();
 else if(a==="toggle-new-product"){showNewProduct=!showNewProduct;render();if(showNewProduct)refreshNpSeo(false)}
 else if(a==="np-step"){npGoStep(num(id))}
 else if(a==="np-pick"){
   var kindPick=el.getAttribute("data-kind")||"";
   var selPick=document.getElementById("np-"+kindPick);
   if(selPick){selPick.value=id;
     document.querySelectorAll(".np-pick-"+kindPick).forEach(function(b){b.classList.toggle("on",b.getAttribute("data-id")===id)});
     refreshNpSeo(false);npSnapshot();}
 }
 else if(a==="np-use-suggestion"){
   if(npDupSuggestion){
     var colEl=document.getElementById("np-collection");if(colEl)colEl.value=npDupSuggestion.collection;
     var nameEl2=document.getElementById("np-name");if(nameEl2){nameEl2.value=npDupSuggestion.name;nameEl2.dataset.auto="0"}
     ["np-seoTitle","np-seoDesc","np-slug","np-desc","np-shortDesc"].forEach(function(i){var e=document.getElementById(i);if(e)delete e.dataset.manual});
     refreshNpSeo(true);npSnapshot();
     toast("✓ Naya naam lag gaya: "+npDupSuggestion.name+" — ab title unique hai.");
   }
 }
 else if(a==="np-seo-auto"){["np-seoTitle","np-seoDesc","np-slug","np-desc","np-shortDesc"].forEach(function(i){var e=document.getElementById(i);if(e)delete e.dataset.manual});refreshNpSeo(true);toast("SEO title, meta, slug and description regenerated from selection.")}
 else if(a==="ep-seo-auto"){var ep=byId(S.products,id);["ep-seoTitle","ep-seoDesc","ep-slug","ep-desc"].forEach(function(i){var e=document.getElementById(i);if(e)delete e.dataset.manual});if(ep)refreshEpSeo(ep,true);toast("SEO title, meta, slug and description regenerated from selection.")}
 else if(a==="create-product")createProduct();
 else if(a==="prod-cat"){PF.cat=id;render()}
 else if(a==="cat-open"){PF.cat=id;goto("Products")}
 else if(a==="clear-prod-filters"){PF={q:"",cat:"",status:"",mode:""};render()}
 else if(a==="open-product"){if(id){drawerProductId=id;drawerOrderId=null;drawerCustomerId=null;openDrawer()}}
 else if(a==="product-toggle")act({type:"product-toggle",id:id},"Product status updated.");
 else if(a==="product-update"){
   var w=document.getElementById("ep-weight"),m=document.getElementById("ep-melee"),mm=document.getElementById("ep-meleeMm");
   var iu=document.getElementById("ep-imageUrl"),stk=document.getElementById("ep-stock"),cmp=document.getElementById("ep-compare"),dsc=document.getElementById("ep-desc");
   var cur=byId(S.products,id);var imgs=arr(cur&&cur.images).concat(pendingImages);var vids=arr(cur&&cur.videos).concat(pendingVideos);
   var epv=function(i){var e=document.getElementById(i);return e?e.value:undefined};
   var epMetals=checkedMetals("ep");
   if(document.querySelector(".ep-metal")&&!epMetals.length){toast("Select at least one metal.");return}
   act({type:"product-update",id:id,name:epv("ep-name"),category:epv("ep-category"),collection:epv("ep-collection"),setting:epv("ep-setting"),shape:epv("ep-shape"),metals:epMetals.length?epMetals:undefined,certificate:epv("ep-certificate"),seoTitle:epv("ep-seoTitle"),seoDescription:epv("ep-seoDesc"),slug:epv("ep-slug"),baseWeight:w?num(w.value):undefined,melee:m?num(m.value):undefined,meleeMm:mm?num(mm.value):undefined,images:imgs,videos:vids,stock:stk?num(stk.value):undefined,comparePrice:cmp?num(cmp.value):undefined,description:dsc?dsc.value:undefined,view360Url:(document.getElementById("ep-360")||{}).value,onHandImageUrl:(document.getElementById("ep-onhand")||{}).value},"Product updated — prices recalculated.").then(function(){pendingImages=[]})}
 else if(a==="preview-pdp"){previewProductId=id;previewMedia=0;render();
   var pd=document.getElementById("previewPdp");if(pd)pd.scrollIntoView({behavior:"smooth"})}
 else if(a==="preview-media"){previewMedia=num(el.getAttribute("data-idx"));render();
   var pd2=document.getElementById("previewPdp");if(pd2)pd2.scrollIntoView()}
 else if(a==="add-video-url"){
   var inp=document.getElementById(id+"-videoUrl");var url=inp?inp.value.trim():"";
   if(!url){toast("Please paste a video URL — YouTube/Vimeo/MP4.");return}
   pendingVideos.push({src:url,name:"Video "+(pendingVideos.length+1)});render();
   toast("🎬 Video added — it will be saved with the product.")}
 else if(a==="media-del"||a==="media-move"||a==="media-primary"){
   var kind=el.getAttribute("data-kind")||"image",idx=num(el.getAttribute("data-idx"));
   if(id==="np"||id==="ep"){
     var list=kind==="video"?pendingVideos:pendingImages;
     if(a==="media-del")list.splice(idx,1);
     else if(a==="media-primary"){var it=list.splice(idx,1)[0];list.unshift(it)}
     else{var d=num(el.getAttribute("data-dir"));var t=list[idx];list[idx]=list[idx+d];list[idx+d]=t}
     render();toast("Media updated — the first photo is primary.");
   }else{
     var prod=byId(S.products,id);if(!prod)return;
     var imgs2=arr(prod.images).slice(),vids2=arr(prod.videos).slice();
     var lst=kind==="video"?vids2:imgs2;
     if(a==="media-del")lst.splice(idx,1);
     else if(a==="media-primary"){var it2=lst.splice(idx,1)[0];lst.unshift(it2)}
     else{var d2=num(el.getAttribute("data-dir"));var t2=lst[idx];lst[idx]=lst[idx+d2];lst[idx+d2]=t2}
     act({type:"product-update",id:id,images:imgs2,videos:vids2},"✓ Media saved — gallery updated.")}
 }
 else if(a==="partner-customer-create"){
   var pcv=function(i){var e=document.getElementById(i);return e?e.value:""};
   api("/api/action","POST",Object.assign({type:"partner-customer-create",partnerId:id,name:pcv("pc-name"),email:pcv("pc-email"),phone:pcv("pc-phone")},readAddresses("pc")))
   .then(async function(res){
     if(res&&res.state)applyState(res.state);
     render();
     if(res&&res.duplicate)toast("⚠ "+(res.warning||"Duplicate customer."),6500);
     else toast("✓ Customer added — now build a quote for them.");
   }).catch(function(e){toast("Error: "+e.message,6000)})}
 else if(a==="pq-add"){pqSyncFromDom();var nd=pqDefaultItem();if(nd)pqItems.push(nd);render()}
 else if(a==="pq-remove"){pqSyncFromDom();pqItems.splice(num(id),1);render()}
 else if(a==="partner-quote-create"||a==="partner-quote-send-new"){
   pqSyncFromDom();
   var pqnc=readInlineCustomer("pq","pq-customer");
   if(pqnc&&!pqnc.name.trim()){toast("Enter the new customer name first.");return}
   if(!pqnc&&!pqCustomerId){toast("Add or select your customer first.");return}
   act({type:a,partnerId:id,customerId:pqnc?"__new__":pqCustomerId,newCustomer:pqnc||undefined,items:pqItems},
    a==="partner-quote-send-new"?"✓ Quote sent to customer — pending Super Admin approval. Copy the share text from My Quotes.":"✓ Draft quote saved — valid 7 days.")
   .then(function(){pqItems=null})}
 else if(a==="partner-quote-send")act({type:"partner-quote-send",quoteId:id},"✓ Quote sent to customer — pending Super Admin approval.");
 else if(a==="record-delete"||a==="record-archive"||a==="record-restore"){
   var entity=el.getAttribute("data-entity")||"",label=el.getAttribute("data-label")||id;
   var mode=a.replace("record-","");
   var msg=mode==="delete"
     ?"Delete "+label+" permanently?\\n\\nThis cannot be undone. If it is linked to orders, quotes, payments or other history, delete will be blocked and Archive will be suggested."
     :mode==="archive"
       ?"Archive "+label+"?\\n\\nHistory stays safe. It will disappear from new-order, quote and dropdown selection lists. You can restore it later."
       :"Restore "+label+" from archive?";
   if(!window.confirm(msg))return;
   if(entity==="order")drawerOrderId=null;
   if(entity==="customer")drawerCustomerId=null;
   if(entity==="product")drawerProductId=null;
   act({type:entity+"-"+mode,id:id,quoteId:id,confirm:true},
     mode==="delete"?"✓ "+label+" deleted.":mode==="archive"?"✓ "+label+" archived.":"✓ "+label+" restored.");
 }
 else if(a==="partner-quote-renew")act({type:"partner-quote-renew",quoteId:id},"✓ Quote renewed at today's rate card — valid 7 days.");
 else if(a==="partner-quote-copy"){
   var pq=byId(S.partnerQuotes,id);var txt=pq?(pq.shareText||""):"";
   if(navigator.clipboard&&txt)navigator.clipboard.writeText(txt);
   toast(txt?"Quote share text copied — paste it to your customer on WhatsApp/email.":"No share text for this quote.",5200)}
 else if(a==="partner-quote-approve"){
   var dEl=document.getElementById("pq-discount-"+id);
   act({type:"partner-quote-approve",quoteId:id,discountPct:dEl?num(dEl.value):0},"✓ Quote approved — order created with partner attribution.")}
 else if(a==="partner-quote-reject"){
   var reason=window.prompt("Reason for rejecting quote "+id+" (optional):","");
   if(reason===null)return;
   act({type:"partner-quote-reject",quoteId:id,adminNote:reason},"Quote rejected — partner will see the status.")}
 else if(a==="pt-step"){ptGoStep(num(id))}
 else if(a==="partner-edit"){ptEditId=id;ptStep=1;render();
   var pf=document.getElementById("partner-admin-form");if(pf)pf.scrollIntoView({behavior:"smooth"})}
 else if(a==="partner-edit-cancel"){ptEditId="";ptStep=1;render()}
 else if(a==="partner-save"){
   var gv=function(i){var e=document.getElementById(i);return e?e.value:""};
   var ptName=gv("pt-name").trim(),ptEmail=gv("pt-email").trim();
   var loginSel=document.getElementById("pt-login-create");
   var wantLogin=!!loginSel&&loginSel.value.indexOf("Yes")===0;
   var ptPassword=gv("pt-password");
   if(!ptName){toast("Partner name is required — Step 1.");ptGoStep(1);return}
   if(wantLogin&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ptEmail)){toast("Enter a valid login email — Step 3.");ptGoStep(3);return}
   if(wantLogin&&ptPassword.length<8){toast("Temporary password must be at least 8 characters — Step 3.");ptGoStep(3);return}
   var existingPartner=id?byId(S.partners,id):null;
   if(!ptEmail&&existingPartner)ptEmail=existingPartner.email||"";
   toast("Saving partner…",6000);
   api("/api/action","POST",{type:"partner-save",id:id||undefined,name:ptName,phone:gv("pt-phone"),
    country:gv("pt-country"),city:gv("pt-city"),commissionPct:num(gv("pt-pct")),currency:gv("pt-currency"),
    code:gv("pt-code"),status:gv("pt-status"),email:ptEmail}).then(async function(res){
     var saved=res&&res.partner;
     if(res&&res.state)applyState(res.state);
     var loginMsg="";
     if(wantLogin&&saved){
      try{
       await api("/api/auth/users","POST",{action:"create",name:ptName,email:ptEmail,password:ptPassword,
        role:"Sales Partner",linkedPartnerId:saved.id});
       loginMsg=" Login created for "+ptEmail+" — share the temporary password privately.";
      }catch(le){
       loginMsg=" Partner saved, but login was not created: "+le.message+" Use Edit on this page to retry.";
      }
     }
     ptEditId="";ptStep=1;
     await loadState();render();
     toast("✓ Sales partner "+(id?"updated":"added")+" — referral code "+(saved?saved.code:"")+" is ready."+loginMsg,7000);
    }).catch(function(e){toast("Error: "+e.message,6000)})}
 else if(a==="partner-lead"){
   var gv2=function(i){var e=document.getElementById(i);return e?e.value:""};
   act({type:"partner-lead",partnerId:id,customerName:gv2("pl-name"),contact:gv2("pl-contact"),spec:gv2("pl-spec"),budget:num(gv2("pl-budget")),currency:gv2("pl-currency")},"✓ Lead submitted — the DETARA team will follow up.")}
 else if(a==="partner-payout"){
   var pp=byId(S.partners,id);var st2=partnerStats(id);
   if(st2.balance<=0){toast("Balance due is £0 — there is nothing to pay out.");return}
   act({type:"partner-payout",partnerId:id,amount:st2.balance,approve:true},"✓ Payout approved & paid: "+money(st2.balance)+" to "+(pp?pp.name:"partner")+".")}
 else if(a==="partner-invoice"){selPartnerInvoice=id;render();
   var inv=document.getElementById("commissionInvoice");if(inv)inv.scrollIntoView({behavior:"smooth"})}
 else if(a==="print-invoice"||a==="print-job-sheet"||a==="print-quote"){window.print()}
 else if(a==="partner-quote-print"){selQuotePrint=id;view="Quote Sheet";render();window.scrollTo(0,0)}
 else if(a==="quote-back"){view="Sales Partners";render()}
 else if(a==="job-sheet"){jobSheetOrderId=id;jobSheetBack=view;drawerOrderId=null;view="Job Sheet";render();window.scrollTo(0,0)}
 else if(a==="job-sheet-back"){view=(typeof jobSheetBack!=="undefined"&&jobSheetBack&&canSeeModule(jobSheetBack))?jobSheetBack:firstView();render()}

 else if(a==="job-qr-copy"){var qo=byId(S.orders,id);var ql=qo?jobQrLink(qo):"";if(navigator.clipboard)navigator.clipboard.writeText(ql);toast("Vendor update link copied: "+ql,5000)}
 else if(a==="job-qr-open"){var qo2=byId(S.orders,id);if(qo2){jobUpdateToken=qo2.jobToken;location.hash="job-update-"+qo2.jobToken;loadState().then(render)}}
 else if(a==="job-back-erp"){jobUpdateToken="";location.hash="";if(AUTH_TOKEN){loadState().then(render)}else showLogin()}
 else if(a==="job-qr-complete"){
   var stp=el.getAttribute("data-step")||"";
   el.disabled=true;el.textContent="Saving…";
   api("/api/action","POST",{type:"job-qr-complete",token:jobUpdateToken,step:stp,photo:jobPhotoData||"",photoName:jobPhotoName||""})
    .then(function(res){jobPhotoData="";jobPhotoName="";return loadState().then(function(){render();toast("✓ "+stp+" completed — customer tracking updated. Thank you!",6000)})})
    .catch(function(e){toast("Error: "+e.message,6000);loadState().then(render)})}

 else if(a==="return-desk"){returnOrderId=id;returnType="Refund";view="Return Desk";render()}
 else if(a==="return-type"){returnType=el.getAttribute("data-type");render()}
 else if(a==="return-walkin-create"){function rw(i){var e=document.getElementById(i);return e?e.value:""}
   var rwnc=readInlineCustomer("retw","retw-customer");
   if(rwnc&&!rwnc.name.trim()){toast("Enter the new customer name first.");return}
   act({type:"return-create",customerId:rwnc?"__new__":rw("retw-customer"),newCustomer:rwnc||undefined,caseType:rw("retw-type"),reason:rw("retw-reason"),detail:rw("retw-detail")},"✓ Walk-in request created.")}
 else if(a==="return-create"){
   act({type:"return-create",orderId:returnOrderId,caseType:returnType,
     reason:document.getElementById("ret-reason")?document.getElementById("ret-reason").value:"",
     detail:document.getElementById("ret-detail")?document.getElementById("ret-detail").value:"",
     refundMethod:document.getElementById("ret-method")?document.getElementById("ret-method").value:"Original payment method"},
     "✓ "+returnType+" request created — customer tracking updated.");
 }
 else if(a==="return-step"){
   var step=el.getAttribute("data-step");
   var amtEl=document.getElementById("refund-amount-"+id),metEl=document.getElementById("refund-method-"+id);
   act({type:"return-step",id:id,step:step,
     amount:amtEl?Number(amtEl.value):undefined,method:metEl?metEl.value:undefined},
     "✓ Return updated: "+step.replace(/-/g," ")+".");
 }
 else if(a==="aftersales-create"){
   act({type:"aftersales-create",orderId:returnOrderId,
     caseType:document.getElementById("as-type")?document.getElementById("as-type").value:"Repair",
     issue:document.getElementById("as-issue")?document.getElementById("as-issue").value:""},
     "✓ After-sales request created.");
 }
 else if(a==="documents"){docOrderId=id;docBack=view;drawerOrderId=null;view="Documents";render();window.scrollTo(0,0)}
 else if(a==="documents-back"){view=(docBack&&canSeeModule(docBack))?docBack:firstView();render()}
 else if(a==="print-documents"){document.body.classList.add("print-docs");window.print();setTimeout(function(){document.body.classList.remove("print-docs")},300)}
 else if(a==="cert-print"){document.body.classList.add("print-cert");window.print();setTimeout(function(){document.body.classList.remove("print-cert")},300)}
 else if(a==="cert-download"){window.open("/api/certificate-pdf?orderId="+encodeURIComponent(id),"_blank");toast("Certificate softcopy PDF downloading — hardcopy print optional.")}
 else if(a==="cert-share"){api("/api/certificate-share?orderId="+encodeURIComponent(id),"GET").then(function(r){var link=r.shareUrl;if(navigator.clipboard)navigator.clipboard.writeText(link);toast("Certificate share link copied: "+link);loadState().then(render)}).catch(function(e){toast("Error: "+e.message)})}
 else if(a==="consultation-create"){
   var cg=function(i){var e=document.getElementById(i);return e?e.value:""};
   var consNc=readInlineCustomer("cons","cons-customer");
   if(consNc&&!consNc.name.trim()&&!cg("cons-name").trim()){toast("Enter the new customer name first.");return}
   if(consNc&&!consNc.name.trim())consNc.name=cg("cons-name");
   act({type:"consultation-create",customerId:consNc?"__new__":cg("cons-customer"),newCustomer:consNc||undefined,customerName:cg("cons-name"),email:cg("cons-email"),phone:cg("cons-phone"),country:cg("cons-country"),channel:cg("cons-channel"),topic:cg("cons-topic"),date:cg("cons-date"),time:cg("cons-time"),owner:cg("cons-owner"),notes:cg("cons-notes")},"✓ Consultation request saved.") }
 else if(a==="consultation-status")act({type:"consultation-status",id:id,status:el.getAttribute("data-status")||""},"Consultation updated.");
 else if(a==="consultation-remind")act({type:"consultation-remind",id:id},"✓ Reminder logged for email/WhatsApp.");
 else if(a==="vendor-fx-save"){var fx={};["INR","USD","EUR","NOK"].forEach(function(k){var e=document.getElementById("vfx-"+k);fx[k]=e?num(e.value):0});
   act({type:"rate",rate:{vendorFx:fx},vendorFx:fx},"Vendor FX rates saved — unpaid INR cost now converts at the new rate; paid invoices stay locked.")}
 else if(a==="gold-rate-save"){
   var gr=document.getElementById("gold-rate"),gt=document.getElementById("gold-threshold");
   act({type:"gold-rate-save",rate:gr?num(gr.value):0,thresholdPct:gt?num(gt.value):2},"Gold rate saved — alert checked.") }
 else if(a==="referral-create"){
   var rg=function(i){var e=document.getElementById(i);return e?e.value:""};
   act({type:"referral-create",referrerCustomerId:rg("ref-referrer"),referredName:rg("ref-name"),referredEmail:rg("ref-email"),benefit:rg("ref-benefit")},"✓ Referral recorded.") }
 else if(a==="referral-status")act({type:"referral-status",id:id,status:el.getAttribute("data-status")||""},"Referral updated.");
 else if(a==="referral-copy"){if(navigator.clipboard)navigator.clipboard.writeText(id);toast("Referral code copied: "+id)}
 else if(a==="cert-send")act({type:"cert-send",id:id},"Certificate sent to customer.");
 else if(a==="cert-verify")act({type:"cert-verify",id:id},"Certificate verified with lab.");
 else if(a==="hallmark-next")act({type:"hallmark-next",id:id},"Hallmarking updated.");
 else if(a==="stone-allocate"){
   var oid=window.prompt("Allocate stone "+id+" to which order ID?","DET-2026-000101");
   if(oid)act({type:"stone-allocate",id:id,orderId:oid},"Stone allocated to "+oid+".")}
 else if(a==="metal-rate-save"){
   var rates={};document.querySelectorAll("[data-metal]").forEach(function(e){rates[e.getAttribute("data-metal")]=num(e.value)});
   act({type:"metal-rate",rates:rates},"Live metal rates saved — balances revalued.")}
 else if(a==="metal-entry-add"){
   function mv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"metal-entry",metal:mv("me-metal"),entryType:mv("me-type"),orderId:mv("me-order")||null,grams:num(mv("me-grams")),gramsIn:num(mv("me-in")),gramsOut:num(mv("me-out")),party:mv("me-party")},"Metal ledger entry added.")}
 else if(a==="aftersales-next")act({type:"aftersales-next",id:id},"After-sales ticket updated.");
 else if(a==="return-decide")act({type:"return-decide",id:id,decision:el.getAttribute("data-decision")||""},"Return decision recorded.");
 else if(a==="customs-doc")act({type:"customs-doc",id:id,doc:el.getAttribute("data-doc")||""},"Customs document updated.");
 else if(a==="proposal-set"){
   var pdEl=document.getElementById("pd-"+id),pd=pdEl?pdEl.value:"";
   if(pd)act({type:"proposal-set",id:id,orderId:id,proposalDate:pd},"Proposal date saved.");
   else{toast("Pick a proposal date from the calendar first.");if(pdEl){pdEl.focus();try{pdEl.showPicker()}catch(e){}}}}
 else if(a==="lead-next")act({type:"lead-next",id:id},"Lead follow-up advanced.");
 else if(a==="review-request")act({type:"review-request",id:id},"Review request sent.");
 else if(a==="export-accounting")exportAccounting();
 else if(a==="toggle-new-customer"){showNewCustomer=!showNewCustomer;render()}
 else if(a==="create-customer")createCustomer(false);
 else if(a==="customer-new-order"){pendingCustomerId=id;drawerCustomerId=null;view="Orders";showNewOrder=true;render();
   var nc=document.getElementById("newOrderCard");if(nc)nc.scrollIntoView({behavior:"smooth"})}
 else if(a==="customer-update"){
   function ev(i){var e=document.getElementById(i);return e?e.value:""}
   act(Object.assign({type:"customer-update",id:id,name:ev("ec-name"),email:ev("ec-email"),phone:ev("ec-phone"),
    source:ev("ec-source"),salesperson:ev("ec-sales"),tier:ev("ec-tier"),
    birthday:ev("ec-birthday")||null,anniversary:ev("ec-anniversary")||null,notes:ev("ec-notes")},readAddresses("ec")),"Customer saved — address updated.")}
 else if(a==="order-address-update"){
   act(Object.assign({type:"order-address-update",orderId:id,id:id},readAddresses("oa")),"✓ Delivery address saved for this order.")}
 else if(a==="partner-customer-edit"){selPartnerCustomerId=(selPartnerCustomerId===id?"":id);render()}
 else if(a==="partner-customer-update"){
   act(Object.assign({type:"partner-customer-update",customerId:id},readAddresses("pce")),"✓ Customer address saved.")
   .then(function(){selPartnerCustomerId=""})}
 else if(a==="customer-message"){
   function mv2(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"customer-message",id:id,customerId:id,channel:mv2("so-channel"),offer:mv2("so-offer")},"Offer sent and logged.")}
 else if(a==="review-visibility")act({type:"review-visibility",id:id,visibility:el.getAttribute("data-vis")||"Approved"},"Review visibility updated.");
 else if(a==="banner-edit"){editBannerId=id;render()}
 else if(a==="banner-save"){
   function bv(i){var e=document.getElementById(i);return e?e.value:""}
   if(!bv("bn-headline")){toast("Banner headline is required.");return}
   act({type:"banner-save",id:editBannerId||undefined,headline:bv("bn-headline"),subtext:bv("bn-subtext"),ctaText:bv("bn-cta"),
    ctaLink:bv("bn-link"),country:bv("bn-country"),placement:bv("bn-placement"),start:bv("bn-start"),end:bv("bn-end"),status:bv("bn-status")},
    "Banner saved.").then(function(){editBannerId=""})}
 else if(a==="banner-toggle")act({type:"banner-toggle",id:id},"Banner publish state updated.");
 else if(a==="banner-delete"){if(window.confirm("Delete this banner?"))act({type:"banner-delete",id:id},"Banner deleted.")}
 else if(a==="announcement-save"){
   function av(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"announcement-save",text:av("an-text"),country:av("an-country"),link:av("an-link"),on:av("an-on")==="On"},"Announcement bar saved.")}
 else if(a==="popup-save"){
   function pv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"popup-save",headline:pv("pp-headline"),text:pv("pp-text"),offerCode:pv("pp-code"),
    delaySeconds:num(pv("pp-delay")),frequency:pv("pp-freq"),on:pv("pp-on")==="On"},"Popup offer saved.")}
 else if(a==="page-save"){
   function gv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"page-save",slug:id,title:gv("pg-title-"+id),body:gv("pg-body-"+id),status:gv("pg-status-"+id)},"Page saved.")}
 else if(a==="links-save"){
   function lv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"links-save",menu:lv("lk-menu"),footer:lv("lk-footer"),
    social:{instagram:lv("lk-instagram"),facebook:lv("lk-facebook"),pinterest:lv("lk-pinterest"),youtube:lv("lk-youtube")}},"Links saved.")}
 else if(a==="coupon-edit"){editCouponId=id;render()}
 else if(a==="coupon-save"){
   function cv(i){var e=document.getElementById(i);return e?e.value:""}
   if(!cv("cp-code")){toast("Coupon code is required.");return}
   act({type:"coupon-save",id:editCouponId||undefined,code:cv("cp-code"),discountType:cv("cp-type"),value:num(cv("cp-value")),
    minOrder:num(cv("cp-min")),expiry:cv("cp-expiry")||null,usageLimit:num(cv("cp-limit")),audience:cv("cp-audience"),status:cv("cp-status")},
    "Coupon saved.").then(function(){editCouponId=""})}
 else if(a==="coupon-toggle")act({type:"coupon-toggle",id:id},"Coupon updated.");
 else if(a==="coupon-delete"){if(window.confirm("Delete this coupon?"))act({type:"coupon-delete",id:id},"Coupon deleted.")}
 else if(a==="campaign-edit"){editCampaignId=id;render()}
 else if(a==="campaign-save"){
   function kv2(i){var e=document.getElementById(i);return e?e.value:""}
   if(!kv2("cm-name")){toast("Campaign name is required.");return}
   act({type:"campaign-save",id:editCampaignId||undefined,name:kv2("cm-name"),targetType:kv2("cm-ttype"),target:kv2("cm-target"),
    percent:num(kv2("cm-percent")),start:kv2("cm-start"),end:kv2("cm-end"),freeShippingThreshold:num(kv2("cm-ship")),
    freeGift:kv2("cm-gift"),status:kv2("cm-status")},"Sale campaign saved.").then(function(){editCampaignId=""})}
 else if(a==="campaign-toggle")act({type:"campaign-toggle",id:id},"Campaign updated.");
 else if(a==="vip-settings-save"){
   function vv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"vip-settings",vipThreshold:num(vv("vip-th")),vvipThreshold:num(vv("vvip-th")),
    benefits:{discountPct:num(vv("vip-disc")),vvipDiscountPct:num(vv("vvip-disc")),
     freeEngraving:vv("vip-eng")==="Yes",priorityProduction:vv("vip-pri")==="Yes",
     earlyAccess:vv("vip-early")==="Yes",personalManager:vv("vip-mgr")==="Yes"}},"VIP settings saved — tiers recalculated.")}
 else if(a==="credit-adjust"){
   function rv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"credit-adjust",customerId:rv("cr-customer"),direction:rv("cr-dir")==="Deduct"?"deduct":"add",
    amount:num(rv("cr-amount")),reason:rv("cr-reason"),expiry:rv("cr-expiry")||null},"Store credit saved.")}
 else if(a==="credit-apply"){
   function av2(i){var e=document.getElementById(i);return e?e.value:""}
   if(!av2("cr-order")){toast("No order with balance available.");return}
   act({type:"credit-apply",orderId:av2("cr-order"),amount:av2("cr-apply-amount")?num(av2("cr-apply-amount")):undefined},
    "Store credit applied to order.")}
 else if(a==="order-costing-save"){
   function ov(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"order-costing",orderId:id,routeModel:ov("oc-model"),modelAQuote:num(ov("oc-quote")),modelAQuoteCurrency:((byId(S.orders,id)||{}).costing||{}).modelAQuoteCurrency||"INR",cac:num(ov("oc-cac")),
    discount:num(ov("oc-discount")),couponValue:num(ov("oc-coupon")),vipDiscount:num(ov("oc-vip")),
    affiliatePct:num(ov("oc-affiliate")),commission:num(ov("oc-commission")),
    actualWastagePct:ov("oc-wastage")===""?undefined:num(ov("oc-wastage")),
    detaraSuppliesMetal:ov("oc-supplies")==="Yes"},"Order costing saved — profit recalculated.")}
 else if(a==="costing-settings-save"){
   function sv(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"costing-settings",inHouseManufacturing:sv("cs-inhouse")==="On",profitVisibility:sv("cs-visibility"),
    gatewayPct:num(sv("cs-gateway")),shippingInsurance:num(sv("cs-shipping")),packaging:num(sv("cs-packaging")),
    cadFee:num(sv("cs-cad")),hallmarkFee:num(sv("cs-hallmark")),freight:num(sv("cs-freight")),
    provisions:{return:num(sv("cs-prov-return")),remake:num(sv("cs-prov-remake")),resize:num(sv("cs-prov-resize")),warranty:num(sv("cs-prov-warranty"))}},
    "Costing settings saved.")}
 else if(a==="melt-add"){
   function mv3(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"melt-add",metal:mv3("melt-metal"),inputGrams:num(mv3("melt-in")),outputGrams:num(mv3("melt-out")),
    refiner:mv3("melt-refiner"),valueGbp:num(mv3("melt-value"))},"Melting batch recorded.")}
 else if(a==="rate-lock"){
   function rv2(i){var e=document.getElementById(i);return e?e.value:""}
   act({type:"rate-lock",metal:rv2("rl-metal"),rateGbp:num(rv2("rl-rate")),lockedFor:rv2("rl-for")},"Rate locked in history.")}
 else if(a==="rb-pick"){var target=el.getAttribute("data-target"),val=el.getAttribute("data-value"),selEl=document.getElementById(target);
   if(selEl){selEl.value=val;document.querySelectorAll('[data-act="rb-pick"][data-target="'+target+'"]').forEach(function(b){var on=b.getAttribute("data-value")===val;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false")});refreshRbPrice()}}
 else if(a==="rb-save"){var rbc=rbConfig();var rbnc=readInlineCustomer("rb","rb-customer");if(rbnc&&!rbnc.name.trim()){toast("Enter the new customer name first.");return}act(Object.assign({type:"ring-design-save",newCustomer:rbnc||undefined},rbc),"Design saved — code ready to share.")}
 else if(a==="rb-quote")act({type:"ring-design-quote",id:id},"Quote ready — share text copied in design list.").then(function(){var d=byId(arr(S.ringDesigns),id);if(d&&navigator.clipboard)navigator.clipboard.writeText("Your DETARA ring design: "+d.carat+"ct "+d.shape+" "+d.setting+", "+d.metal+", UK size "+d.ukSize+". Design code "+d.designCode+". Price "+money(d.price)+" (one final price). Reply with your design code to confirm.")});
 else if(a==="rb-convert"){if(window.confirm("Create an order from this design? The price is recalculated fresh from the rate card."))act({type:"ring-design-convert",id:id},"Order created from design code — CAD job created automatically.")}
 else if(a==="rb-delete"){if(window.confirm("Delete this saved design?"))act({type:"ring-design-delete",id:id},"Design deleted.")}
 else if(a==="rb-copy"){var d2=byId(arr(S.ringDesigns),id);if(d2&&navigator.clipboard){navigator.clipboard.writeText(d2.designCode);toast("Design code copied: "+d2.designCode)}}
 else if(a==="rb-load"){var d3=byId(arr(S.ringDesigns),id);if(d3){rbState={customerId:d3.customerId,setting:d3.setting,shape:d3.shape,origin:d3.origin==="Natural"?"Natural":"Lab-Grown",carat:d3.carat,metal:d3.metal,size:d3.size,engraving:d3.engraving||"",colour:d3.colour,clarity:d3.clarity,cut:d3.cut,certificate:d3.certificate,engravingFont:d3.engravingFont,gift:d3.gift,giftMessage:d3.giftMessage||"",partnerId:d3.partnerId||"",deliveryWeeks:d3.deliveryWeeks};render();refreshRbPrice()}}
 else if(a==="reset-demo"){
   if(S.liveMode){var typed=window.prompt("LIVE MODE is ON. Type RESET to clear all live records (settings and rate card are kept; sample data never returns):");if(typed==="RESET")act({type:"reset",verb:"reset",confirm:"RESET"},"Live records cleared.");}
   else if(window.confirm("Reset all sample data? This cannot be undone."))
    act({type:"reset",verb:"reset"},"Sample data reset.")}
});
document.addEventListener("change",function(ev){
 var el=ev.target.closest("[data-change]");if(!el)return;
 var k=el.getAttribute("data-change"),id=el.getAttribute("data-id")||"";
 if(k==="ship-tracking"){refreshShipLink(id)}
 else if(k==="f-status"){F.status=el.value;render()}
 else if(k==="f-source"){F.source=el.value;render()}
 else if(k==="f-country"){F.country=el.value;render()}
 else if(k==="addr-same"){
   var blk=document.getElementById(el.getAttribute("data-prefix")+"-bill-block");
   if(blk)blk.style.display=el.checked?"none":"";}
 else if(k==="price-field"){
   if(el.id==="no-customer"){var pv=document.getElementById("no-addr-preview");var cc=byId(S.customers,el.value);
    var ncb=document.getElementById("no-new-customer");if(ncb)ncb.style.display=el.value==="__new__"?"":"none";
    if(pv)pv.textContent=el.value==="__new__"?"New customer address below — it saves with this order.":cc?fmtAddr(addrOf(cc)):"Add the customer address in Customers first."}
   if(el.id==="no-product"&&el.value){var pr=byId(S.products,el.value);
    if(pr){function setSel(sid,val){var s=document.getElementById(sid);if(!s||!val)return;
      for(var i=0;i<s.options.length;i++){if(s.options[i].value===String(val)){s.selectedIndex=i;return}}}
     setSel("no-setting",pr.setting);setSel("no-shape",pr.shape);
     setSel("no-metal",arr(pr.metals).indexOf("18K Yellow Gold")>-1?"18K Yellow Gold":arr(pr.metals)[0]);
     setSel("no-origin",arr(pr.origins).indexOf("Lab-Grown")>-1?"Lab-Grown":arr(pr.origins)[0]);
     setSel("no-carat",arr(pr.caratSteps).indexOf(1)>-1?"1":String(arr(pr.caratSteps)[0]||"1"));
     if(/BENAVI/i.test(str(pr.category)))setSel("no-personalisation","Name + Date");
     var pf0=document.getElementById("no-pers-fields"),ps0=document.getElementById("no-personalisation");
     if(pf0&&ps0)pf0.style.display=ps0.value==="None"?"none":"";
     toast("Product selected — setting, shape, metal, origin and carat set from catalogue. Change any dropdown if needed.",4200)}}
   if(el.id==="no-model-vendor"){var nvb=document.getElementById("no-new-vendor");if(nvb)nvb.style.display=el.value==="__new__"?"block":"none"}
   if(el.id==="no-personalisation"||el.id==="no-personalisation-font"){
    var pf=document.getElementById("no-pers-fields"),ps=document.getElementById("no-personalisation");
    if(pf&&ps)pf.style.display=ps.value==="None"?"none":"";
    var pv2=document.getElementById("no-engraving-preview"),ft2=document.getElementById("no-personalisation-font"),tx2=document.getElementById("no-engraving");
    if(pv2){pv2.textContent=(tx2&&tx2.value)||"Your engraving";
     pv2.style.fontFamily=ft2&&ft2.value==="Script"?"cursive":ft2&&ft2.value==="Sans"?"sans-serif":ft2&&ft2.value==="Typewriter"?"monospace":"serif"}}
   refreshPrice();}
 else if(k==="route-model-vendor"){
   var sq2=document.getElementById("route-single-quote");
   if(el.value)act({type:"route-model-vendor",orderId:id,vendor:el.value,modelAQuote:sq2?num(sq2.value):0},
    "✓ Single manufacturer: "+el.value+" — all stages updated.")}
 else if(k==="route-vendor"){if(el.value)act({type:"route-step",orderId:id,step:el.getAttribute("data-step"),vendor:el.value},"Vendor assigned for "+el.getAttribute("data-step")+": "+el.value)}
 else if(k==="cad-assign"){if(el.value)act({type:"cad-assign",id:id,jobId:id,designer:el.value,verb:"assign"},"✓ Designer assigned: "+el.value+" — CAD Assigned.")}
 else if(k==="cf-tier"){CF.tier=el.value;render()}
 else if(k==="sel-vendor"){selVendor=el.value;render()}
 else if(k==="sel-track"){selTrack=el.value;render()}
 else if(k==="pf-status"){PF.status=el.value;render()}
 else if(k==="pf-mode"){PF.mode=el.value;render()}
 else if(k==="buyback")refreshBuyback();
 else if(k==="bb-vendor"){var nb=document.getElementById("bbv-new-"+id);if(nb)nb.style.display=el.value==="__new__"?"":"none"}
 else if(k==="oldgold")refreshOldGold();
 else if(k==="margin-guard")refreshMarginGuard();
 else if(k==="preview-country"){previewCountry=el.value;render()}
 else if(k==="preview-mode"){previewMode=el.value;render()}
 else if(k==="role-switch"){currentRole=el.value;view=firstView();drawerOrderId=null;drawerCustomerId=null;drawerProductId=null;showNewOrder=false;showNewProduct=false;
   loadState().then(function(){SFULL=S;render();toast("Profile: "+currentRole+(currentRole==="Super Admin"?" — all modules with full edit access.":" — only related modules and data will be visible."),4200)}).catch(function(){render()})}
 else if(k==="np-videos"||k==="ep-videos"){
   var vfiles=Array.prototype.slice.call(el.files||[]).slice(0,4);
   vfiles.forEach(function(f){
     if(f.size>8*1024*1024){toast("⚠ "+f.name+" is larger than 8MB — storage limit. Please use a YouTube/Vimeo URL.");return}
     var reader=new FileReader();
     reader.onload=function(){pendingVideos.push({src:reader.result,name:f.name,type:"file"});render();
       toast("🎬 Video ready: "+f.name+" — it will be saved with the product.")};
     reader.readAsDataURL(f)})}
 else if(k==="np-images"||k==="ep-images"){
   var files=Array.prototype.slice.call(el.files||[]).slice(0,12);
   files.forEach(function(f){var img=new Image();var url=URL.createObjectURL(f);
     img.onload=function(){var c=document.createElement("canvas");var scale=Math.min(1,900/img.width);c.width=img.width*scale;c.height=img.height*scale;
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);pendingImages.push(c.toDataURL("image/jpeg",0.82));URL.revokeObjectURL(url);
      render();toast(pendingImages.length+" image(s) ready — the first will be primary. Use the reorder/delete buttons to adjust.")};
     img.src=url})}
 else if(k==="cad-renders"){
   var rfiles=Array.prototype.slice.call(el.files||[]).slice(0,8);var out=[];var done=0;
   if(!rfiles.length)return;
   rfiles.forEach(function(f){var img=new Image();var url=URL.createObjectURL(f);
     img.onload=function(){var c=document.createElement("canvas");var scale=Math.min(1,1000/img.width);c.width=img.width*scale;c.height=img.height*scale;
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);out.push({name:f.name,src:c.toDataURL("image/jpeg",0.78)});URL.revokeObjectURL(url);
      if(++done===rfiles.length)act({type:"cad-upload",id:id,jobId:id,renders:out},"✓ "+out.length+" render image(s) uploaded — now visible in the gallery.")};
     img.onerror=function(){if(++done===rfiles.length&&out.length)act({type:"cad-upload",id:id,jobId:id,renders:out},"✓ Render uploaded.")};
     img.src=url})}
 else if(k==="cad-files"){
   var cfs=Array.prototype.slice.call(el.files||[]).slice(0,6).map(function(f){return {name:f.name,size:f.size}});
   if(cfs.length)act({type:"cad-upload",id:id,jobId:id,cadFiles:cfs},"✓ CAD file attached: "+cfs.map(function(f){return f.name}).join(", "))}
 else if(k==="pq-product"){
   pqSyncFromDom();
   var row=el.closest(".pq-row");var idx=row?num(row.getAttribute("data-idx")):0;
   var prod=byId(S.products,el.value);
   if(prod&&pqItems[idx]){pqItems[idx]={productId:prod.id,
     metal:arr(prod.metals).indexOf("18K Yellow Gold")>-1?"18K Yellow Gold":(arr(prod.metals)[0]||"18K White Gold"),
     origin:arr(prod.origins).indexOf("Lab-Grown")>-1?"Lab-Grown":(arr(prod.origins)[0]||""),
     carat:arr(prod.caratSteps).indexOf(1)>-1?1:(arr(prod.caratSteps)[0]||0),size:7,qty:1}}
   render()}
 else if(k==="pq-field"){
   var meP=arr(S.partners)[0];
   if(el.id==="pq-customer"){pqCustomerId=el.value;
    var apv=document.getElementById("pq-addr-preview");var pcc=byId(S.customers,el.value);
    if(apv)apv.textContent=pcc?fmtAddr(addrOf(pcc)):"Add your customer with address first.";
    if(meP)pqRefreshTotals(meP)}
   else if(meP)pqRefreshTotals(meP)}
 else if(k==="job-photo"){var jf=el.files&&el.files[0];if(jf){var jimg=new Image();var jurl=URL.createObjectURL(jf);
   jimg.onload=function(){var c=document.createElement("canvas");var scale=Math.min(1,1000/jimg.width);c.width=jimg.width*scale;c.height=jimg.height*scale;
    c.getContext("2d").drawImage(jimg,0,0,c.width,c.height);jobPhotoData=c.toDataURL("image/jpeg",0.78);jobPhotoName=jf.name;URL.revokeObjectURL(jurl);render();toast("Photo ready — tap Stage Complete to save it.")};
   jimg.src=jurl}}
 else if(k==="np-auto")refreshNpSeo(false);
 else if(k==="ep-auto"){var ep2=byId(S.products,drawerProductId);if(ep2)refreshEpSeo(ep2,false)}
 else if(k==="rb-field")refreshRbPrice();
 else if(k==="inline-customer"){var box=document.getElementById(el.getAttribute("data-prefix")+"-new-customer");if(box)box.style.display=el.value==="__new__"?"":"none";if(el.id==="pq-customer"){pqCustomerId=el.value;var apv2=document.getElementById("pq-addr-preview");var pcc2=byId(S.customers,el.value);if(apv2)apv2.textContent=pcc2?fmtAddr(addrOf(pcc2)):"New customer — address entered above."}if(el.id==="rb-customer")refreshRbPrice()}
 else if(k==="benavi-order"){benaviOrderId=el.value;render()}
 else if(k==="route-photo-file"){var pf=el.files&&el.files[0];if(pf){var oid2=el.getAttribute("data-id"),step2=el.getAttribute("data-step")||"Production";
   var rd=new FileReader();rd.onload=function(){var img=new Image();img.onload=function(){
     var cv=document.createElement("canvas");var sc=Math.min(1,900/img.width);cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);
     cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
     act({type:"route-photo",orderId:oid2,step:step2,photo:cv.toDataURL("image/jpeg",0.78),photoName:pf.name},"Photo proof saved for "+step2+" stage.");
    };img.src=rd.result};rd.readAsDataURL(pf)}}
 else if(k==="bulk-file"){var bf=el.files&&el.files[0];if(bf){bf.text().then(function(t){var ta=document.getElementById("bulk-csv");if(ta)ta.value=t;bulkPreview=parseCsvPreview(t);toast("CSV loaded — tap Preview or Import.")})}}
});
document.addEventListener("input",function(ev){
 if(["np-seoTitle","np-seoDesc","np-slug","np-desc","np-shortDesc","ep-seoTitle","ep-seoDesc","ep-slug","ep-desc"].indexOf(ev.target.id)>-1)ev.target.dataset.manual="1";
 else if(ev.target.id==="np-name"){ev.target.dataset.auto="0";refreshNpSeo(false)}
 else if(["np-collection","np-carats","np-weight","np-melee"].indexOf(ev.target.id)>-1)refreshNpSeo(false);
 else if(["ep-name","ep-collection","ep-setting","ep-weight","ep-melee"].indexOf(ev.target.id)>-1){var ep3=byId(S.products,drawerProductId);if(ep3)refreshEpSeo(ep3,false)}
 else if(ev.target.getAttribute&&ev.target.getAttribute("data-ship-tracking"))refreshShipLink(ev.target.getAttribute("data-ship-tracking"));
 else if(ev.target.id==="ordSearch"){
  F.q=ev.target.value;var pos=ev.target.selectionStart;render();
  var s=document.getElementById("ordSearch");if(s){s.focus();try{s.setSelectionRange(pos,pos)}catch(e){}}
 }
 else if(ev.target.id==="globalSearch"){
  F.q=ev.target.value;
  if(view!=="Orders"){view="Orders";render();var g=document.getElementById("globalSearch");if(g)g.focus()}
  else{render();var g2=document.getElementById("globalSearch");if(g2){g2.focus();
    try{g2.setSelectionRange(g2.value.length,g2.value.length)}catch(e){}}}
 }
 else if(ev.target.id==="custSearch"){CF.q=ev.target.value;var cp=ev.target.selectionStart;render();
  var cs=document.getElementById("custSearch");if(cs){cs.focus();try{cs.setSelectionRange(cp,cp)}catch(e){}}}
 else if(ev.target.id==="bn-text"||ev.target.id==="bn-name"||ev.target.id==="bn-date"||ev.target.id==="bn-font"){
  var bt=document.getElementById("bn-preview-text"),bs=document.getElementById("bn-preview-sub");
  var tx=document.getElementById("bn-text"),nm=document.getElementById("bn-name"),dt=document.getElementById("bn-date"),ft=document.getElementById("bn-font");
  if(bt){bt.textContent=(tx&&tx.value)||"Your engraving";bt.style.fontFamily=ft&&ft.value==="Script"?"cursive":ft&&ft.value==="Sans"?"sans-serif":ft&&ft.value==="Typewriter"?"monospace":"serif"}
  var dtv=(dt&&dt.value)||"",dtm=dtv.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);if(dtm)dtv=dtm[3]+"."+dtm[2]+"."+dtm[1];
  if(bs)bs.textContent=((nm&&nm.value)||"")+(dtv?" · "+dtv:"");}
 else if(ev.target.id==="certSearch"){certQ=ev.target.value;var cp2=ev.target.selectionStart;render();
  var cs2=document.getElementById("certSearch");if(cs2){cs2.focus();try{cs2.setSelectionRange(cp2,cp2)}catch(e){}}}
 else if(ev.target.id==="prodSearch"){
  PF.q=ev.target.value;var pp=ev.target.selectionStart;render();
  var ps=document.getElementById("prodSearch");if(ps){ps.focus();try{ps.setSelectionRange(pp,pp)}catch(e){}}
 }
 else if(ev.target.id==="no-engraving"){
  var pv3=document.getElementById("no-engraving-preview"),ft3=document.getElementById("no-personalisation-font");
  if(pv3){pv3.textContent=ev.target.value||"Your engraving";
   pv3.style.fontFamily=ft3&&ft3.value==="Script"?"cursive":ft3&&ft3.value==="Sans"?"sans-serif":ft3&&ft3.value==="Typewriter"?"monospace":"serif"}}
 else if(ev.target.id==="no-carat"||ev.target.id==="no-size")refreshPrice();
 else if(ev.target.closest&&ev.target.closest(".pq-row")){var meQ=arr(S.partners)[0];if(meQ)pqRefreshTotals(meQ)}
});
document.addEventListener("keydown",function(ev){
 if(ev.key==="Escape"&&(drawerOrderId||drawerCustomerId||drawerProductId)){drawerOrderId=null;drawerCustomerId=null;drawerProductId=null;openDrawer()}});
/* Calendar picker for every date/time field: tap/click opens the native calendar, no manual typing. */
document.addEventListener("click",function(ev){
 var t=ev.target;
 if(t&&t.matches&&t.matches('input[type="date"],input[type="time"]')&&typeof t.showPicker==="function"){
  try{t.showPicker()}catch(e){}}});
document.addEventListener("keydown",function(ev){
 var t=ev.target;
 if(t&&t.matches&&t.matches('input[type="date"],input[type="time"]')){
  if(ev.key==="Tab"||ev.key==="Escape"||ev.key==="Shift")return;
  ev.preventDefault();
  if((ev.key==="Enter"||ev.key===" ")&&typeof t.showPicker==="function"){try{t.showPicker()}catch(e){}}}});
async function boot(){
 var timer=setTimeout(function(){var m=document.getElementById("main");if(m&&m.querySelector(".loading"))m.innerHTML='<div class="card"><h3>Loading is taking longer than usual</h3><p class="muted">The server is slow or the connection is stuck. Tap Retry — your data is safe.</p><button class="btn" onclick="location.reload()">Retry / Reload</button></div>'},10000);
 var hm=(typeof location!=="undefined"?location.hash:"").match(/cad-approve-([A-Za-z0-9-]+)/);if(hm)cadApproveToken=hm[1];
 var jm=(typeof location!=="undefined"?location.hash:"").match(/job-update-([A-Za-z0-9-]+)/);if(jm)jobUpdateToken=jm[1];
 try{
  if(jobUpdateToken||cadApproveToken){await loadState();clearTimeout(timer);render();return}
  if(!AUTH_TOKEN){clearTimeout(timer);showLogin();return}
  var me=await api("/api/auth/me");setAuth(AUTH_TOKEN,me.user);
  await loadState();clearTimeout(timer);render();
  if(me.user&&me.user.mustChangePassword)toast("Please change your temporary password in Settings / Rate Card.",6000);
 }
 catch(e){clearTimeout(timer);document.getElementById("main").innerHTML='<div class="card"><h3>Could not load ERP</h3><p class="muted">'
  +esc(e.message)+'</p><button class="btn" onclick="location.reload()">Retry / Reload</button></div>'}}
document.addEventListener("keydown",function(ev){if(ev.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName||"")){var gs=document.getElementById("globalSearch");if(gs){ev.preventDefault();gs.focus();gs.select()}}});
boot();
</script>
</body></html>
`;

