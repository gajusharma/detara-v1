export const HTML1B = ` var base='style="min-width:48px;min-height:48px;font-size:24px;line-height:1;border:0;background:transparent;cursor:pointer;padding:6px"';
 if(r.status==="Completed")return '<button class="stage-check" data-act="route-check" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'" data-action="rework" title="Completed — tap to reopen for rework" aria-label="'+esc(r.name)+' completed, tap to reopen" '+base+'>☑</button>';
 if(r.status==="Skipped")return '<button class="stage-check" data-act="route-check" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'" data-action="rework" title="Skipped — tap to reopen" aria-label="'+esc(r.name)+' skipped, tap to reopen" '+base+'>☒</button>';
 if(r.status==="Blocked")return '<button class="stage-check" disabled title="Blocked — waiting for '+esc(arr(r.blockedBy).join(", "))+'" aria-label="'+esc(r.name)+' blocked, waiting for '+esc(arr(r.blockedBy).join(", "))+'" style="min-width:48px;min-height:48px;font-size:24px;line-height:1;border:0;background:transparent;cursor:not-allowed;opacity:.45;padding:6px">☐</button>';
 return '<button class="stage-check" data-act="route-check" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'" data-action="complete" title="Tap to mark '+esc(r.name)+' complete" aria-label="Mark '+esc(r.name)+' complete" '+base+'>☐</button>'}
function jobSheetHtml(o){
 var imgs=orderImages(o),cad=imgs.filter(function(i){return i.label==="CAD Render"})[0],photo=imgs.filter(function(i){return i.label!=="CAD Render"})[0];
 var jobs=related(S.cadJobs,o.id),specs=(jobs[0]&&jobs[0].specs)||{};
 var vendor=o.routeModel==="B"?"Split vendors — see stage checklist":str(o.modelAVendor||(o.costing&&o.costing.modelAVendor)||"Full-Service Manufacturer");
 var imgBox=function(im,label){return '<div style="flex:1;min-width:220px"><p class="muted" style="margin:0 0 6px"><b>'+label+'</b></p>'
  +(im?'<img src="'+esc(im.src)+'" alt="'+label+'" style="width:100%;height:240px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#111">'
      :'<div style="height:240px;border:1px dashed var(--line);border-radius:10px;display:flex;align-items:center;justify-content:center" class="muted">No '+label.toLowerCase()+' yet</div>')+"</div>"};
 var rows=arr(o.routeDetailed).map(function(r){
  return "<tr><td>"+r.step+"</td><td><b>"+esc(r.name)+"</b></td><td>"+esc(r.vendor)+"</td><td>"+esc(r.status)+(r.status==="Blocked"?'<br><span class="muted">Waiting for '+esc(arr(r.blockedBy).join(", "))+"</span>":"")+"</td><td>"+stageCheckBtn(o,r)+"</td></tr>"}).join("");
 return '<div class="card job-sheet printdoc" id="jobSheet">'+docHead("Job Sheet",o.id+" · "+todayStr())
  +'<p style="margin:6px 0 14px"><b>'+esc(o.id)+'</b> · '+esc(spec(o))+' · '+esc(specSub(o))+'</p>'
  +'<div style="display:flex;gap:14px;flex-wrap:wrap">'+imgBox(photo||imgs[0],"Product Photo")+imgBox(cad,"CAD Render")+"</div>"
  +'<div class="kv" style="margin-top:16px">'
  +kv("Customer",esc(str(o.customer)))+kv("Country",esc(str(o.country)))
  +kv("Metal",esc(str(o.metal)))+kv("Centre Diamond",esc(fmtN(o.carat,2)+"ct "+str(o.shape)+" · "+str(o.origin)))
  +kv("Colour / Clarity",esc(str(pick(o,["colour","color","diamondColour"],"D–G"))+" / "+str(pick(o,["clarity","diamondClarity"],"VVS"))))
  +kv("Ring Size",esc("US "+str(o.size)))+kv("Est. Metal Weight",esc(fmtN(o.weight,2)+"g"))
  +(o.engraving||o.personalisation?kv("Engraving",esc(str(o.engraving||(o.personalisation&&o.personalisation.text)||"—"))):"")+kv("Certificate Option",esc(str(o.certificateOption||o.cert||"DETARA Assurance Certificate (Softcopy)"))+(o.certificatePriceNote?"<br><span class='muted'>"+esc(o.certificatePriceNote)+"</span>":""))
  +(specs.dimensions?kv("CAD Dimensions",esc(str(specs.dimensions))):"")
  +(specs.goldWeight14k||specs.goldWeight18k?kv("CAD Gold Weight",esc([specs.goldWeight14k?"14K "+specs.goldWeight14k+"g":"",specs.goldWeight18k?"18K "+specs.goldWeight18k+"g":""].filter(Boolean).join(" · "))):"")
  +(specs.diamondPcs?kv("CAD Diamonds",esc(str(specs.diamondPcs)+" pcs · "+str(specs.diamondCt||"")+"ct")):"")
  +kv("Vendor",esc(vendor))+kv("Current Stage",esc(stageName(o)))
  +kv("Proposal Date",o.proposalDate?esc(fmtDate(o.proposalDate)):"—")+kv("Delivery Date",esc(fmtDate(o.delivery)))
  +"</div>"
  +'<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;border:1px solid var(--line);border-radius:12px;padding:14px;margin:16px 0">'
  +'<img src="/api/qr?data='+encodeURIComponent(jobQrLink(o))+'" alt="QR code for stage update" style="width:150px;height:150px;flex:none">'
  +'<div style="flex:1;min-width:220px"><h3 style="margin:0 0 6px">Scan to update stage</h3>'
  +'<p class="muted" style="margin:0">Vendor: scan this QR with your phone — no login needed. Tap <b>Stage Complete</b>, add a photo, and customer tracking updates automatically. Blocked stages cannot be completed.</p>'
  +'<p class="muted small" style="word-break:break-all;margin:8px 0 0">'+esc(jobQrLink(o))+'</p>'
  +'<div class="btnrow no-print" style="margin-top:10px"><button class="btn outline sm" data-act="job-qr-copy" data-id="'+esc(o.id)+'">Copy Update Link</button>'
  +'<button class="btn outline sm" data-act="job-qr-open" data-id="'+esc(o.id)+'">Open Update Page</button></div></div></div>'
  +'<h3>Stage Checklist</h3><p class="muted no-print" style="margin:0 0 8px">Tap ☐ to mark the ready stage complete — it saves and updates customer tracking. Blocked stages cannot be ticked until the stage before them is done. Tap ☑ to reopen a stage for rework.</p>'
  +tbl(["Step","Stage","Vendor","Status","Done"],rows,"No route.")
  +'<p class="muted">Job sheet for production only — no price or profit is shown on this sheet.</p>'+docFoot("Production copy — scan the QR to update the stage.")+'</div>'}
function vJobSheet(){
 var o=byId(S.orders,jobSheetOrderId);
 if(!o)return pageHead("Job Sheet","Order not found.")+'<button class="btn outline" data-act="job-sheet-back">← Back</button>';
 return '<div class="btnrow no-print" style="margin-bottom:12px"><button class="btn outline" data-act="job-sheet-back">← Back</button>'
  +'<button class="btn" data-act="print-job-sheet">🖨 Print / Save PDF</button></div>'+jobSheetHtml(o)}
function orderRow(o){
 return '<tr class="click" data-act="open-order" data-id="'+esc(o.id)+'"><td><span style="display:flex;gap:10px;align-items:center">'+orderThumb(o,52)+'<span><span class="strong">'+esc(o.id)+"</span>"
  +(o.priority&&/urgent|high/i.test(str(o.priority))?" "+pill(o.priority):"")
  +'<br><span class="muted">'+esc(fmtDate(o.created))+"</span></span></span></td>"
  +"<td>"+esc(str(o.customer))+'<br><span class="muted">'+esc(str(o.country))+" · "+esc(str(o.source))+"</span></td>"
  +"<td>"+esc(spec(o))+'<br><span class="muted">'+esc(specSub(o))+"</span></td>"
  +"<td>"+pill(orderStatus(o))+'<br><span class="muted">'+esc(stageName(o))+"</span>"+stageAgeBadge(o)+"</td>"
  +'<td class="nowrap">'+esc(fmtDate(o.delivery))+(isOverdue(o)?'<br>'+pill("Overdue"):"")+"</td>"
  +'<td class="num"><span class="strong">'+money(o.price)+'</span><br><span class="muted">paid '+money(o.paid)+" · bal "+money(balance(o))+"</span></td>"
  +"<td><div class='btnrow'><button class='btn outline sm' data-act='open-order' data-id='"+esc(o.id)+"'>Open</button>"
  +(isDelivered(o)?"":"<button class='btn outline sm' data-act='advance' data-id='"+esc(o.id)+"'>Advance Stage</button>")
  +(balance(o)>0?"<button class='btn outline sm' data-act='record-payment' data-id='"+esc(o.id)+"'>Record Payment</button>":"")
  +"<button class='btn outline sm' data-act='track-order' data-id='"+esc(o.id)+"'>Track</button>"
  +"<button class='btn outline sm' data-act='job-sheet' data-id='"+esc(o.id)+"'>Job Sheet</button>"
  +"<button class='btn outline sm' data-act='documents' data-id='"+esc(o.id)+"'>Documents</button>"+recordAdminButtons("order",o.id,"Order "+o.id,o.archived)+"</div></td></tr>"}
function orderTable(list){
 return tbl(["Order","Customer","Specification","Status","Delivery","#Price","Actions"],list.map(orderRow).join(""),"No orders match.")}
function uniq(list,fn){var seen={},out=[];arr(list).forEach(function(x){var v=str(fn(x));if(v&&!seen[v]){seen[v]=1;out.push(v)}});return out.sort()}
function opts(values,selected,allLabel){
 var h=allLabel?'<option value="">'+esc(allLabel)+"</option>":"";
 return h+values.map(function(v){return '<option value="'+esc(v)+'"'+(String(v)===String(selected)?" selected":"")+">"+esc(v)+"</option>"}).join("")}
function filteredOrders(){
 var q=low(F.q);
 return S.orders.filter(function(o){
  if(o.archived&&F.status!=="Archived")return false;
  if(F.status==="Archived"&&!o.archived)return false;
  if(F.status&&F.status!=="Archived"&&orderStatus(o)!==F.status&&stageName(o)!==F.status)return false;
  if(F.source&&str(o.source)!==F.source)return false;
  if(F.country&&str(o.country)!==F.country)return false;
  if(F.overdue&&!isOverdue(o))return false;
  if(q){var hay=low([o.id,o.customer,o.country,o.source,o.setting,o.shape,o.metal,o.origin,orderStatus(o),o.salesperson].join(" "));
   if(hay.indexOf(q)===-1)return false}
  return true})}
function vOrders(){
 var h=pageHead("Orders",S.orders.length+" orders · click a row for the full order file",
  '<button class="btn" data-act="toggle-new-order">'+(showNewOrder?"Close Form":"+ New Order")+"</button>");
 if(showNewOrder)h+=newOrderForm();
 h+='<div class="toolbar">'
  +'<div class="field grow"><label>Search</label><input id="ordSearch" type="search" placeholder="Order ID, customer, shape, metal…" value="'+esc(F.q)+'"></div>'
  +'<div class="field"><label>Status / Stage</label><select data-change="f-status">'+opts(["Archived"].concat(uniq(S.orders,orderStatus)).concat(stages().filter(function(s){return uniq(S.orders,orderStatus).indexOf(s)===-1})),F.status,"All statuses")+"</select></div>"
  +'<div class="field"><label>Source</label><select data-change="f-source">'+opts(["Website","Manual","WhatsApp","Email","B2B"].concat(uniq(S.orders,function(o){return o.source}).filter(function(s){return ["Website","Manual","WhatsApp","Email","B2B"].indexOf(s)===-1})),F.source,"All sources")+"</select></div>"
  +'<div class="field"><label>Country</label><select data-change="f-country">'+opts(uniq(S.orders,function(o){return o.country}),F.country,"All countries")+"</select></div>"
  +'<button class="btn outline" data-act="clear-filters">Clear</button></div>';
 var list=filteredOrders();
 h+='<p class="muted" style="margin:0 0 8px">Showing '+list.length+" of "+S.orders.length+" orders · value "+money(sum(list,function(o){return o.price}))+" · outstanding "+money(sum(list,balance))+"</p>";
 h+=orderTable(list);
 return h}
function newOrderForm(){
 var custOpts=activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'"'+(typeof pendingCustomerId!=="undefined"&&pendingCustomerId===c.id?' selected':'')+' data-name="'+esc(str(pick(c,["name","customer"],"Customer")))+'" data-country="'+esc(str(c.country))+'">'+esc(str(pick(c,["name","customer"],"Customer")))+(c.country?" ("+esc(str(c.country))+")":"")+"</option>"}).join("");
 if(!custOpts)custOpts='<option value="">Walk-in Customer</option>';
 var metals=Object.keys((S.rate&&S.rate.metals)||{});
 if(!metals.length)metals=["14K Yellow Gold","14K White Gold","14K Rose Gold","18K Yellow Gold","18K White Gold","18K Rose Gold","Platinum 950"];
 var shapes=S.shapes.length?S.shapes.map(str):["Round","Oval","Emerald","Cushion","Pear","Princess","Marquise","Radiant","Asscher","Heart"];
 var settings=settingList().map(function(s){return s.name});
 if(!settings.length)settings=["Classic Solitaire","Halo","Hidden Halo","Pave Band","Trilogy","Bezel Solitaire"];
 function fld(label,inner){return '<div class="field"><label>'+esc(label)+"</label>"+inner+"</div>"}
 function sel(id,values){return '<select id="'+id+'" data-change="price-field">'+opts(values,values[0])+"</select>"}
 function selVal(id,values,selected){return '<select id="'+id+'" data-change="price-field">'+opts(values,selected)+"</select>"}
 function selPairs(id,pairs,selected){return '<select id="'+id+'" data-change="price-field">'+pairs.map(function(p){return '<option value="'+esc(p[0])+'"'+(String(p[0])===String(selected)?" selected":"")+">"+esc(p[1])+"</option>"}).join("")+"</select>"}
 var prodCats=uniq(activeList(S.products),function(p){return str(p.category)});
 var prodOpts='<option value="">Custom Design / Ring Builder (select options below)</option>'+prodCats.map(function(cat){
  return '<optgroup label="'+esc(cat)+'">'+activeList(S.products).filter(function(p){return str(p.category)===cat}).map(function(p){
   return '<option value="'+esc(p.id)+'">'+esc(str(p.sku||p.id))+" — "+esc(str(p.name||p.title))+"</option>"}).join("")+"</optgroup>"}).join("");
 var caratPairs=[0.25,0.3,0.4,0.5,0.6,0.7,0.75,0.9,1,1.25,1.5,1.75,2,2.5,3,4,5,6].map(function(c){return [String(c),c.toFixed(2)+" ct"]});
 var ukSizes=["H","I","J","K","L","M","N","O","P","Q","R","S","T"];
 var sizePairs=[[3,"US 3"],[3.5,"US 3.5"]].concat(ukSizes.map(function(u,i){var us=4+i/2;return [String(us),"UK "+u+" · US "+us]})).concat([[10.5,"US 10.5"],[11,"US 11"],[11.5,"US 11.5"],[12,"US 12"],[12.5,"US 12.5"],[13,"US 13"]]);
 var partnerPairs=[["","No Partner (direct order)"]].concat(activeList(S.partners).map(function(pt){
  return [pt.id,str(pt.name)+(pt.country?" ("+str(pt.country)+")":"")+" — "+str(pt.code)+(pt.commissionPct?" · "+pt.commissionPct+"% commission":"")]}));
 var referralPairs=[["","No Referral"]].concat(activeList(S.customers).filter(function(c){return c.referralCode}).map(function(c){
  return [c.referralCode,str(pick(c,["name","customer"],"Customer"))+" — "+str(c.referralCode)]}));
 var vendorList=activeList(S.vendors).slice().sort(function(a,b){
  var ra=/full|manufacturer|casting/i.test(str(a.category))?0:1,rb=/full|manufacturer|casting/i.test(str(b.category))?0:1;
  return ra-rb||String(a.name).localeCompare(String(b.name))});
 var vendorPairs=vendorList.map(function(v){return [str(v.name),str(v.name)+(v.category?" — "+str(v.category):"")]})
  .concat([["__new__","+ Add Vendor (create here)"]]);
 var designerPairs=[["","Assign Later"]].concat(activeList(S.vendors).filter(function(v){return /cad|design/i.test(str(v.category))}).map(function(v){return [str(v.name),str(v.name)]}));
 if(designerPairs.length===1)designerPairs=designerPairs.concat([["Sara","Sara"],["In-house CAD","In-house CAD"]]);
 var orderSalespersonPairs=salespersonPairs();
 var firstCust=S.customers.filter(function(c){return typeof pendingCustomerId!=="undefined"&&pendingCustomerId===c.id})[0]||S.customers[0];
 return '<div class="card" id="newOrderCard"><h3>New Order — live rate-card pricing</h3><div class="formgrid">'
  +fld("Customer",'<select id="no-customer" data-change="price-field"><option value="__new__">+ New Customer (create here)</option>'+custOpts+"</select>")
  +'<div id="no-new-customer" style="display:'+(activeList(S.customers).length?"none":"block")+';grid-column:1/-1;border:2px solid var(--gold);border-radius:12px;padding:14px;background:#FBF4E4">'
  +'<h4 style="margin:0 0 10px">New Customer — created with this order, no need to open Customers</h4><div class="formgrid">'
  +fld("Full Name *",'<input id="nc-name" placeholder="Customer full name">')
  +fld("Email",'<input id="nc-email" type="email" placeholder="customer@email.com">')
  +fld("Phone / WhatsApp",'<input id="nc-phone" placeholder="+47 ...">')
  +fld("Address Line 1",'<input id="nc-line1" placeholder="House / flat, street">')
  +fld("Address Line 2",'<input id="nc-line2" placeholder="Area (optional)">')
  +fld("City",'<input id="nc-city" placeholder="City">')
  +fld("State / Region",'<input id="nc-state" placeholder="State / region">')
  +fld("Postal Code",'<input id="nc-postal" placeholder="Postal code">')
  +fld("Country",countrySelect("nc-country","Norway"))
  +'<div class="field"><label>Billing Address</label><label style="display:flex;gap:8px;align-items:center;padding:10px 0"><input type="checkbox" id="nc-billing-same" checked> Same as delivery address</label></div>'
  +"</div><p class='muted small' style='margin:8px 0 0'>Duplicate email/phone shows a warning — select the existing customer or confirm to create a new one.</p></div>" 
  +'<div class="field" style="grid-column:span 2"><label>Delivery Address (from customer)</label>'
  +'<div id="no-addr-preview" class="addrview" style="padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:#FCFAF5">'
  +esc(firstCust?fmtAddr(addrOf(firstCust)):"Add the customer address in Customers first.")+"</div></div>"
  +'<div class="field" style="grid-column:span 2"><label>Product (catalogue)</label><select id="no-product" data-change="price-field">'+prodOpts+"</select>"
  +(activeList(S.products).length?"":'<span class="muted small">No products listed yet — Custom Design order ban sakta hai, ya pehle product add karo. <button type="button" class="btn outline sm" data-act="goto-add-product">+ Add Product</button></span>')
  +"</div>"
  +fld("Setting",sel("no-setting",settings))
  +fld("Shape",sel("no-shape",shapes))
  +fld("Origin",sel("no-origin",["Lab-Grown","Natural"]))
  +fld("Carat",selPairs("no-carat",caratPairs,"1"))
  +fld("Metal",selVal("no-metal",metals,metals.indexOf("18K Yellow Gold")>-1?"18K Yellow Gold":metals[0]))
  +fld("Ring Size",selPairs("no-size",sizePairs,"7"))
  +fld("Diamond Colour",sel("no-colour",["D–G (curated)","D","E","F","G","H"]))
  +fld("Diamond Clarity",sel("no-clarity",["VVS (curated)","VVS1","VVS2","VS1","VS2","SI1"]))
  +fld("Certificate Option",selVal("no-certificate",["No Certificate","DETARA Assurance Certificate (Softcopy)","GIA","IGI","Both"],"DETARA Assurance Certificate (Softcopy)"))
  +'<div class="field" style="grid-column:span 2"><label>Certificate Price Effect</label><div class="addrview" style="padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:#FCFAF5">Price note: DETARA Assurance Certificate (Softcopy) is included at no extra charge. GIA / IGI lab certificate fee is extra if selected (Both = DETARA softcopy + GIA/IGI lab certificate) — confirm the lab fee with the client before final quote; ERP does not auto-add it yet. No Certificate = no lab fee, production/dispatch continue, DETARA Assurance Certificate softcopy still issued.</div></div>'
  +fld("Country",countrySelect("no-country","Norway",'data-change="price-field"'))
  +fld("Source",sel("no-source",["Manual","Website","WhatsApp","Email","B2B","Instagram","Referral","Partner","Ring Builder"]))
  +fld("Partner",selPairs("no-partner",partnerPairs,""))
  +fld("Customer Referral",selPairs("no-referral",referralPairs,""))
  +fld("Payment Method",sel("no-payment-method",["Not Paid Yet","Card / Stripe","PayPal","Bank Transfer","Cash","Store Credit","Klarna / Instalments"]))
  +fld("Payment Terms",sel("no-payment-terms",["Full Payment","50% Deposit + Balance","30 / 40 / 30 Milestones","Pay on Delivery"]))
  +fld("Paid So Far",selPairs("no-paid-pct",[["0","Nothing paid yet (0%)"],["30","30% deposit paid"],["50","50% deposit paid"],["100","Paid in full (100%)"]],"0"))
  +fld("Gift",sel("no-gift",["No Gift Pack","Signature Gift Pack","Gift Pack + Handwritten Card","Gift Wrap Only"]))
  +fld("Gift Message (optional)",'<input id="no-gift-message" type="text" maxlength="200" placeholder="Handwritten card text (optional)">')
  +fld("Personalisation",sel("no-personalisation",["None","Engraving Text","Name","Date","Name + Date","Photo (BENAVI)"]))
  +'<div id="no-pers-fields" style="display:none;grid-column:1/-1"><div class="formgrid">'
  +fld("Personalisation Font",sel("no-personalisation-font",["Serif","Script","Sans","Typewriter"]))
  +fld("Engraving Text",'<input id="no-engraving" type="text" maxlength="40" placeholder="Inside-band text">')
  +'<div class="field" style="grid-column:span 2"><label>Engraving Preview (customer approves before production)</label>'
  +'<div id="no-engraving-preview" style="padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--stone);text-align:center;font-size:22px">Your engraving</div></div>'
  +"</div></div>"
  +fld("Priority",sel("no-priority",["Normal","High","Urgent"]))
  +fld("Salesperson",selPairs("no-salesperson",orderSalespersonPairs,orderSalespersonPairs[0][0]))
  +fld("CAD Designer",selPairs("no-designer",designerPairs,""))
  +fld("Proposal Date (optional)",'<input id="no-proposal-date" type="date" min="'+esc(todayStr())+'">')
  +fld("Promised Delivery Date (optional)",'<input id="no-delivery-date" type="date" min="'+esc(todayStr())+'">')
  +"</div>"
  +'<h3 style="margin:18px 0 4px">Manufacturing Model — Select</h3><p class="muted" style="margin:0 0 10px">Who will manufacture this order? One party or separate vendors?</p>'
  +'<input type="hidden" id="no-model" value="A">'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px">'
  +'<button type="button" id="no-model-A" data-act="pick-model" data-model="A" style="text-align:left;padding:18px;border-radius:14px;cursor:pointer;border:3px solid var(--gold);background:#FBF4E4"><span style="font-size:17px;font-weight:800">✓ Model A — Single Manufacturer</span><span style="display:block;margin-top:7px;color:var(--muted);font-size:13px;line-height:1.55">One party handles all manufacturing. All-in quote — metal, diamond, making and wastage are included in the quote.</span></button>'
  +'<button type="button" id="no-model-B" data-act="pick-model" data-model="B" style="text-align:left;padding:18px;border-radius:14px;cursor:pointer;border:3px solid var(--line);background:#fff"><span style="font-size:17px;font-weight:800">Model B — Split Vendors</span><span style="display:block;margin-top:7px;color:var(--muted);font-size:13px;line-height:1.55">Separate stone, casting and setting vendors. Each stage goes to a specialist vendor with separate cost and payment.</span></button></div>'
  +'<div id="no-model-a-fields"><div class="formgrid" style="margin-top:12px">'
  +fld("Single Manufacturer (all stages)",selPairs("no-model-vendor",vendorPairs,vendorList.length?vendorPairs[0][0]:"__new__"))
  +'<div id="no-new-vendor" style="display:'+(vendorList.length?"none":"block")+';grid-column:1/-1;border:2px solid var(--gold);border-radius:12px;padding:14px;background:#FBF4E4">'
  +'<h4 style="margin:0 0 10px">New Vendor — created with this order, no need to open Vendors</h4><div class="formgrid">'
  +fld("Vendor Name *",'<input id="nv-name" placeholder="Manufacturer / vendor name">')
  +fld("Vendor Type",sel("nv-category",["Manufacturer","Full-Service Manufacturer","Casting","Stone Vendor","Setting","CAD Designer"]))
  +fld("Vendor Country",countrySelect("nv-country","India"))
  +"</div></div>"
  +fld("All-in Quote ₹ INR (manual vendor quote)",'<input id="no-model-quote" type="number" min="0" placeholder="Enter vendor quote manually">')
  +'</div><p class="muted small">Model A: one manufacturer handles every stage — no per-stage vendor choice. Enter the vendor all-in quote manually. Leave blank if the quote is not received yet: the order will show Pending vendor quote and profit will not be calculated. Any system estimate is a suggestion only, not final.</p></div>'
  +'<p class="muted small" id="no-model-b-note" style="display:none;margin-top:10px">Model B: a specialist vendor is assigned to each stage after the order is created — change them per stage in the order Production tab.</p>'
  +'<div class="pricebox"><div><small>Auto Price</small><span class="total" id="no-total">—</span></div>'
  +'<div class="part"><small>Metal</small><b id="no-pmetal">—</b></div>'
  +'<div class="part"><small>Diamond</small><b id="no-pdiamond">—</b></div>'
  +'<div class="part"><small>Melee</small><b id="no-pmelee">—</b></div>'
  +'<div class="part"><small>Est. Weight</small><b id="no-pweight">—</b></div></div>'
  +'<div class="btnrow"><button class="btn" id="createOrderBtn" data-act="create-order">Create Order</button>'
  +'<span class="muted">Price from the live rate card (Settings). VAT/duty handled in backend pricing.</span></div></div>'}
function salespersonList(){var list=arr(S&&S.salespeople).filter(function(x){return x&&str(x.name)});if(list.length)return list;var names=uniq([].concat(arr(S&&S.orders).map(function(o){return str(o.salesperson)}),arr(S&&S.customers).map(function(c){return str(c.salesperson)})).filter(Boolean),function(n){return n});if(!names.length)names=["Suryakiran Kalla"];return names.map(function(n,i){return {id:"SP-"+(i+1),name:n,email:"",phone:"",active:true}})}
function salespersonPairs(selected){var pairs=salespersonList().filter(function(x){return x.active!==false}).map(function(x){return [str(x.name),str(x.name)]});if(selected&&!pairs.some(function(p){return p[0]===str(selected)}))pairs.push([str(selected),str(selected)+" (inactive)"]);if(!pairs.length)pairs=[["Suryakiran Kalla","Suryakiran Kalla"]];return pairs}
function salespersonSelect(id,selected){return '<select id="'+id+'">'+salespersonPairs(selected).map(function(p){return '<option value="'+esc(p[0])+'"'+(p[0]===str(selected||salespersonPairs()[0][0])?" selected":"")+">"+esc(p[1])+"</option>"}).join("")+"</select>"}
function readNewOrder(){
 function v(id){var e=document.getElementById(id);return e?e.value:""}
 var custSel=document.getElementById("no-customer");
 var custName="",custId=v("no-customer");
 if(custSel&&custSel.selectedIndex>=0){var op=custSel.options[custSel.selectedIndex];custName=op.getAttribute("data-name")||op.textContent}
 var nc = custId==="__new__" ? {name:v("nc-name"),email:v("nc-email"),phone:v("nc-phone"),
   shippingAddress:{line1:v("nc-line1"),line2:v("nc-line2"),city:v("nc-city"),state:v("nc-state"),postalCode:v("nc-postal"),country:v("nc-country")},
   billingSameAsShipping:!!(document.getElementById("nc-billing-same")||{}).checked} : null;
 var prodSel=document.getElementById("no-product"),prodId=v("no-product");
 var prodTitle=prodSel&&prodSel.selectedIndex>0?prodSel.options[prodSel.selectedIndex].textContent:"";
 var persType=v("no-personalisation")||"None",giftSel=v("no-gift")||"No Gift Pack";
 var pers=persType==="None"?undefined:{type:persType,text:v("no-engraving"),font:v("no-personalisation-font")||"Serif",
  name:"",date:"",photoName:"",giftWrap:giftSel!=="No Gift Pack",giftMessage:v("no-gift-message"),sizeLength:"",
  status:"Draft",required:/BENAVI|Photo/.test(persType)||/BENAVI/.test(prodTitle)};
 return {customerId:nc?undefined:custId,newCustomer:nc||undefined,customer:nc?nc.name:custName,
  productId:prodId||undefined,productTitle:prodTitle||undefined,setting:v("no-setting"),shape:v("no-shape"),origin:v("no-origin"),
  carat:num(v("no-carat"),1),metal:v("no-metal"),size:num(v("no-size"),7),country:nc?nc.shippingAddress.country:v("no-country"),
  colour:v("no-colour"),clarity:v("no-clarity"),certificate:v("no-certificate"),certificateOption:v("no-certificate"),
  engraving:persType==="None"?"":v("no-engraving"),source:v("no-source")||"Manual",routeModel:v("no-model")||"A",
  partnerId:v("no-partner")||undefined,referralCode:v("no-referral")||undefined,
  paymentMethod:v("no-payment-method"),paymentTerms:v("no-payment-terms"),paidPct:num(v("no-paid-pct")),
  giftPack:{wrap:giftSel,message:v("no-gift-message"),card:giftSel.indexOf("Card")>-1?"Handwritten Card":""},
  personalisation:pers,priority:v("no-priority")||"Normal",salesperson:v("no-salesperson"),designer:v("no-designer")||undefined,
  proposalDate:v("no-proposal-date")||undefined,deliveryDate:v("no-delivery-date")||undefined,
  newVendor:v("no-model-vendor")==="__new__"?{name:v("nv-name"),category:v("nv-category"),country:v("nv-country")}:undefined,
  modelAVendor:v("no-model-vendor")==="__new__"?undefined:v("no-model-vendor"),modelAQuote:num(v("no-model-quote"))||undefined,modelAQuoteCurrency:"INR"}}
var priceTimer=null;
function refreshPrice(){
 clearTimeout(priceTimer);
 priceTimer=setTimeout(async function(){
  var totalEl=document.getElementById("no-total");if(!totalEl)return;
  try{var p=await api("/api/price","POST",readNewOrder());
   var br=p.priceBreak||p.breakdown||p;
   totalEl.textContent=money(pick(p,["total","price"],0));
   document.getElementById("no-pmetal").textContent=money(pick(br,["metal","metalGbp"],0));
   document.getElementById("no-pdiamond").textContent=money(pick(br,["diamond","diamondGbp"],0));
   document.getElementById("no-pmelee").textContent=money(pick(br,["melee","meleeGbp"],0));
   document.getElementById("no-pweight").textContent=fmtN(pick(p,["weight"],0),2)+"g";
  }catch(e){totalEl.textContent="—"}
 },180)}
var savingOrder=false;
function createOrder(){
 if(savingOrder){toast("Saving order — one moment…",2500);return actChain}
 savingOrder=true;
 var payload=readNewOrder();
 if(payload.newCustomer&&!String(payload.newCustomer.name||"").trim()){savingOrder=false;toast("Customer add karo pehle — new customer ka Full Name required hai.");var ncb2=document.getElementById("no-new-customer");if(ncb2)ncb2.style.display="block";var ne=document.getElementById("nc-name");if(ne)ne.focus();return}
 if(!payload.newCustomer&&!payload.customerId){savingOrder=false;toast("Customer select karo ya + New Customer chuno.");return}
 if(payload.newVendor&&!String(payload.newVendor.name||"").trim()){savingOrder=false;toast("Vendor add karo — vendor name required hai, ya existing vendor select karo.");var nv=document.getElementById("nv-name");if(nv)nv.focus();return}
 payload.clientRequestId="ord-"+Date.now()+"-"+Math.random().toString(36).slice(2,10);
 var btn=document.getElementById("createOrderBtn");
 if(btn){btn.disabled=true;btn.textContent="Saving order…";btn.style.opacity="0.65"}
 toast("Saving order…",8000);
 actChain=actChain.then(async function(){busy=true;
  try{var res;
   try{res=await api("/api/orders","POST",payload)}
   catch(e1){if(/Duplicate warning/.test(e1.message)&&window.confirm(e1.message+" Create the new customer anyway?")){payload.confirmDuplicate=true;payload.clientRequestId="ord-"+Date.now()+"-dup";res=await api("/api/orders","POST",payload)}else throw e1}
   if(res&&res.state)applyState(res.state);else await loadState();
   showNewOrder=false;view="Orders";F={q:"",status:"",source:"",country:""};
   var oid=res&&res.order?res.order.id:null;
   if(oid){drawerOrderId=oid;drawerCustomerId=null;drawerProductId=null;drawerTab="Spec"}
   render();window.scrollTo(0,0);
   toast("✓ Order saved"+(oid?": "+oid:"")+" — it is at the top of the list.",6000);
  }catch(e){toast("Order could not be saved: "+e.message+" — please try again.",6000);
   var b2=document.getElementById("createOrderBtn");if(b2){b2.disabled=false;b2.textContent="Create Order";b2.style.opacity=""}}
  busy=false;savingOrder=false});
 return actChain}
/* ---------- Order drawer ---------- */
function kv(label,value){return "<div><small>"+esc(label)+"</small><b>"+value+"</b></div>"}
function routeTable(o){
 var det=arr(o.routeDetailed);
 var isB=o.routeModel==="B";
 var singleVendor=str((o.costing&&o.costing.modelAVendor)||o.modelAVendor||"Full-Service Manufacturer");
 var vendorNames=uniq(S.vendors,function(v){return str(v.name)});
 ["Aurum Casting Co (full-service)","Precision Setters Ltd (full-service)"].forEach(function(n){
  if(vendorNames.indexOf(n)===-1)vendorNames.unshift(n)});
 if(vendorNames.indexOf(singleVendor)===-1)vendorNames.unshift(singleVendor);
 var h='<div class="card"><h3>Production Route Engine — Model '+esc(o.routeModel||"A")+(isB?" Specialist Vendors":" Single Manufacturer")+'</h3>'
  +'<div class="btnrow"><button class="btn '+(!isB?"":"outline")+' sm" data-act="route-model" data-id="'+esc(o.id)+'" data-model="A">'+(!isB?"✓ ":"")+'Model A — Single Manufacturer</button>'
  +'<button class="btn '+(isB?"":"outline")+' sm" data-act="route-model" data-id="'+esc(o.id)+'" data-model="B">'+(isB?"✓ ":"")+'Model B — Split Vendors</button></div>';
 if(!isB){
  h+='<div style="border:2px solid var(--gold);border-radius:12px;padding:14px;margin-top:12px;background:#FBF4E4">'
   +'<h4 style="margin:0 0 4px">Model A — One Manufacturer for All Stages</h4>'
   +'<p class="muted" style="margin:0 0 10px">Select the single manufacturer once. Every stage below is automatically with this one party — there is no per-stage vendor choice in Model A. All-in quote covers metal, diamond, making and wastage.</p>'
   +'<div class="formgrid">'
   +'<div class="field"><label>Single Manufacturer (all stages)</label>'
   +'<select id="route-single-vendor" data-change="route-model-vendor" data-id="'+esc(o.id)+'">'+opts(vendorNames,singleVendor)+'</select></div>'
   +'<div class="field"><label>Manual All-in Vendor Quote ('+esc(str(o.modelAQuoteCurrency||"INR"))+' '+curSym(o.modelAQuoteCurrency||"INR")+')</label>'
   +'<input id="route-single-quote" type="number" min="0" value="'+esc(num(o.modelAQuote))+'">'
   +'<span class="muted small">'+(o.costing&&o.costing.quotePending?'Pending vendor quote — enter the manual quote received from the manufacturer. Suggested only (not final, not used in profit): '+vMoney(o.costing.suggestedModelAQuoteVendor,o.costing.modelAQuoteCurrency):'≈ '+money(o.costing?o.costing.modelAFactory:num(o.modelAQuote)/vendorFxRate(o.modelAQuoteCurrency||"INR"))+' at £1 = '+esc(str(o.modelAQuoteCurrency||"INR"))+' '+vendorFxRate(o.modelAQuoteCurrency||"INR")+' (paid part locked at payment-day rate) · '+esc(str((o.costing&&o.costing.modelAQuoteSource)||"Manual vendor quote")))+'</span></div>'
   +'</div><div class="btnrow" style="margin-top:10px">'
   +'<button class="btn sm" data-act="route-model-vendor-save" data-id="'+esc(o.id)+'">Save Single Manufacturer &amp; Quote</button>'
   +(o.costing?(o.costing.quotePending?'<span class="muted"><b>Pending vendor quote</b> — profit not calculated until manual quote is entered.</span>':'<span class="muted">Factory cost <b>'+money(o.costing.factoryCost)+'</b>'+(canProfit()?' · Net profit <b>'+money(o.costing.netProfit)+' ('+esc(o.costing.marginPct)+'%)</b>':"")+'</span>'):"")
   +'</div></div>';
 }else{
  h+='<p style="margin:10px 0 0"><b>Model B — Split Vendors:</b> choose a specialist vendor for each stage in the dropdowns below.'
   +(o.costing?' Factory cost <b>'+money(o.costing.factoryCost)+'</b>'+(canProfit()?' · Net profit <b>'+money(o.costing.netProfit)+' ('+esc(o.costing.marginPct)+'%)</b>':""):"")+'</p>';
 }
 h+='<p class="muted">Changing the model instantly recalculates vendor assignment, factory cost and profit. Stone and metal procurement run in parallel. Setting follows casting and stones; dispatch follows QC and hallmarking.</p></div>';
 if(!det.length)return h+'<p class="muted">No detailed route.</p>';
 return h+tbl(["Done","Step","Stage","Vendor","Depends On","Status","Actions"],det.map(function(r){
  var vendorCell=isB
   ? esc(r.vendor)+'<br><select data-change="route-vendor" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'"><option value="">Assign vendor…</option>'+opts(activeList(S.vendors).map(function(v){return str(v.name)}),r.vendor)+'</select>'
   : '<span class="strong">'+esc(singleVendor)+'</span><br><span class="muted">Single manufacturer — all stages</span>';
  return "<tr><td>"+stageCheckBtn(o,r)+"</td><td>"+r.step+"</td><td><span class='strong'>"+esc(r.name)+"</span>"+(r.parallel?" "+pill("Parallel"):"")+"</td><td>"+vendorCell+"</td>"
   +"<td>"+esc(arr(r.dependsOn).join(", ")||"—")+(arr(r.blockedBy).length?'<br><span class="muted">Blocked: '+esc(r.blockedBy.join(", "))+"</span>":"")+"</td><td>"+pill(r.status)+"</td>"
   +'<td><div class="btnrow">'
   +(r.status==="Blocked"?'<span class="muted">Waiting for '+esc(arr(r.blockedBy).join(", "))+"</span>":"")
   +(r.status==="In Progress"?'<button class="btn sm" data-act="route-complete" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'">Complete</button>'
     +'<button class="btn outline sm" data-act="route-skip" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'">Skip</button>':"")
   +(r.status==="Completed"?'<button class="btn outline sm" data-act="route-rework" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'">Rework</button>':"")
   +(r.status==="Skipped"?'<button class="btn outline sm" data-act="route-rework" data-id="'+esc(o.id)+'" data-step="'+esc(r.name)+'">Reopen</button>':"")
   +"</div></td></tr>"}).join(""));
}
function drawerHtml(){
 if(drawerProductId)return productDrawerHtml();
 var o=byId(S.orders,drawerOrderId);
 if(!o&&drawerCustomerId)return customerDrawerHtml();
 if(!o)return "";
 var tabs=["Spec","CAD","Production","Materials","Finance","QC","Shipping","Timeline"];
 var oc=o.costing||null;
 var profitLine=oc?'<div class="profit-one"><small>Profit</small>'
  +(oc.quotePending?'<span style="color:#E8C87A">Pending vendor quote</span>'
    :'<span style="color:'+(oc.loss?"#FF9D8A":"#9FE3B1")+'">'+money(oc.netProfit)+" · "+esc(str(oc.marginPct))+"%</span>")
  +'</div><div class="muted">Price '+money(o.price)+" · Paid "+money(o.paid)+" · Balance "+money(balance(o))+"</div>":"";
 var nextBtn;
 if(num(o.stage)>=6)nextBtn='<button class="btn next-action" data-act="return-desk" data-id="'+esc(o.id)+'">↩ Return / Refund / Repair</button>';
 else if(oc&&oc.quotePending)nextBtn='<button class="btn next-action" data-act="drawer-tab" data-id="Finance">Enter Vendor Quote →</button>';
 else if(balance(o)>0&&num(o.stage)>=5)nextBtn='<button class="btn next-action" data-act="record-payment" data-id="'+esc(o.id)+'">Record Payment · '+money(balance(o))+" due</button>";
 else nextBtn='<button class="btn next-action" data-act="advance" data-id="'+esc(o.id)+'">✓ Stage Complete → '+esc(stages()[num(o.stage)+1]||"Delivered")+"</button>";
 var h='<div class="dhead"><div style="flex:1;min-width:0"><h2>'+esc(o.id)+'</h2><div class="muted">'+esc(str(o.customer))+" · "+esc(spec(o))+"</div>"
  +'<div class="stage-line">'+pill(stageName(o))+stageAgeBadge(o)+(isOverdue(o)?pill("Overdue"):"")+"</div>"
  +profitLine+"</div>"
  +'<button class="xbtn" data-act="close-drawer" aria-label="Close">✕</button></div>';
 h+='<div class="tabs">'+tabs.map(function(t){return '<button data-act="drawer-tab" data-id="'+t+'"'+(t===drawerTab?' class="on"':"")+">"+t+"</button>"}).join("")+"</div>";
 h+='<div class="dbody">'+drawerTabHtml(o)+"</div>";
 h+='<div class="dfoot">'+nextBtn
  +'<details class="fold more-actions"><summary>More actions</summary><div class="fold-body"><div class="btnrow">'
  +(num(o.stage)<6?'<button class="btn outline" data-act="advance" data-id="'+esc(o.id)+'">Advance Stage</button>':"")
  +'<button class="btn outline" data-act="record-payment" data-id="'+esc(o.id)+'">Record Payment</button>'
  +'<button class="btn outline" data-act="track-order" data-id="'+esc(o.id)+'">Customer Tracking</button>'
  +'<button class="btn outline" data-act="job-sheet" data-id="'+esc(o.id)+'">Job Sheet</button>'
  +'<button class="btn outline" data-act="documents" data-id="'+esc(o.id)+'">Documents</button>'
  +'<button class="btn outline" data-act="return-desk" data-id="'+esc(o.id)+'">↩ Return / Refund / Repair</button>'
  +recordAdminButtons("order",o.id,"Order "+o.id,o.archived)
  +"</div></div></details></div>";
 return h}
function drawerTabHtml(o){
 if(drawerTab==="Spec"){
  var br=o.priceBreak||{};
  var h=orderGallery(o)+'<div class="kv">'
   +kv("Price",money(o.price))+kv("Balance Due",money(balance(o)))
   +kv("Delivery",esc(fmtDate(o.delivery)))
   +kv("Proposal Date",o.proposalDate?esc(fmtDate(o.proposalDate))+(typeof proposalRisk==="function"&&proposalRisk(o)?" · "+esc(proposalRisk(o).label):""):"—")
   +"</div>"
   +'<details class="fold"><summary>Full order details</summary><div class="fold-body"><div class="kv">'
   +kv("Customer",esc(str(o.customer)))+kv("Country / Source",esc(str(o.country))+" · "+esc(str(o.source)))
   +(o.productTitle?kv("Product",esc(str(o.productTitle))):"")
   +kv("Setting",esc(str(o.setting)))+kv("Shape / Origin",esc(str(o.shape))+" · "+esc(str(o.origin)))
   +kv("Carat",esc(fmtN(o.carat,2)+"ct"))+kv("Metal",esc(str(o.metal)))
   +kv("Ring Size",esc("US "+str(o.size)+(o.ukSize?" · UK "+str(o.ukSize):"")))+kv("Est. Weight",esc(fmtN(o.weight,2)+"g"))
   +kv("Paid / Balance",money(o.paid)+" / "+money(balance(o)))
   +kv("Payment",esc(str(o.paymentMethod||o.payment||"—"))+(o.paymentTerms?" · "+esc(str(o.paymentTerms)):""))
   +kv("Salesperson",esc(str(o.salesperson||"—")))+kv("Certificate Option",esc(str(o.certificateOption||o.cert||"DETARA Assurance Certificate (Softcopy)"))+(o.certificatePriceNote?"<br><span class='muted'>"+esc(o.certificatePriceNote)+"</span>":""))
   +(o.engraving||o.personalisation?kv("Engraving",esc(str(o.engraving||(o.personalisation&&o.personalisation.text)||"—"))):"")+kv("Created",esc(fmtDate(o.created)))+"</div>";
  var stg=settingByName(o.setting);
  var purity=/platinum/i.test(str(o.metal))?"950 Platinum":(/18k/i.test(str(o.metal))?"18K (750)":/14k/i.test(str(o.metal))?"14K (585)":"—");
  var metalColour=/yellow/i.test(str(o.metal))?"Yellow":/rose/i.test(str(o.metal))?"Rose":/white/i.test(str(o.metal))?"White":"Natural white";
  h+='<div class="card"><h3>Centre Stone & Metal Specification</h3><div class="kv" style="margin:0">'
   +kv("Metal Purity",esc(purity))+kv("Metal Colour",esc(metalColour))
   +kv("Centre Shape",esc(str(o.shape)))+kv("Centre Carat",esc(fmtN(o.carat,2)+"ct"))
   +kv("Centre Colour",esc(str(pick(o,["colour","color","diamondColour"],"D–G"))))
   +kv("Centre Clarity",esc(str(pick(o,["clarity","diamondClarity"],"VVS"))))
   +kv("Cut",esc(str(pick(o,["cut","cutGrade"],"Excellent"))))
   +kv("Origin",esc(str(o.origin)))
   +kv("Melee",stg.melee?esc(stg.melee+" × "+fmtN(stg.meleeMm,1)+"mm"):"None")
   +kv("Certificate Option",esc(str(o.certificateOption||o.cert||"DETARA Assurance Certificate (Softcopy)"))+(o.certificatePriceNote?"<br><span class='muted'>"+esc(o.certificatePriceNote)+"</span>":""))
   +kv("Ring Size",esc("US "+str(o.size)))+(o.engraving||o.personalisation?kv("Engraving",esc(str(o.engraving||(o.personalisation&&o.personalisation.text)||"—"))):"")+"</div></div></div></details>";
  h+='<details class="fold"><summary>Price Breakdown</summary><div class="fold-body">'
   +barRow("Metal",money(br.metalGbp),Math.max(num(br.metalGbp),num(br.diamondGbp),num(br.meleeGbp),1))
   +barRow("Diamond",money(br.diamondGbp),Math.max(num(br.metalGbp),num(br.diamondGbp),num(br.meleeGbp),1),"dark")
   +barRow("Melee",money(br.meleeGbp),Math.max(num(br.metalGbp),num(br.diamondGbp),num(br.meleeGbp),1),"green")
   +'<p class="muted">Single final customer price. VAT / import duty are handled in backend pricing and never shown separately.</p></div></details>';
  var ocust=byId(S.customers,o.customerId);
  var oAddr={shippingAddress:o.shippingAddress||addrOf(ocust),billingAddress:o.billingAddress||billOf(ocust),
   billingSameAsShipping:o.billingSameAsShipping!==undefined?o.billingSameAsShipping:(!ocust||ocust.billingSameAsShipping!==false),
   city:o.city,country:o.country};
  h+='<details class="fold"><summary>Delivery Address</summary><div class="fold-body">'
   +'<p class="addrview" style="margin:0 0 4px"><b>Shipping:</b> '+esc(fmtAddr(addrOf(oAddr)))+"</p>"
   +'<p class="addrview muted" style="margin:0"><b>Billing:</b> '
   +esc(oAddr.billingSameAsShipping?"Same as shipping":fmtAddr(billOf(oAddr)))+"</p>"
   +addressForm("oa",oAddr)
   +'<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="order-address-update" data-id="'+esc(o.id)+'">Save Delivery Address</button>'
   +'<span class="muted">Taken from the customer address — edit here for this order only.</span></div></div></details>';
  h+='<details class="fold"><summary>Production Route</summary><div class="fold-body">'+routeTable(o)+'</div></details>';
  return h}
 if(drawerTab==="CAD"){
  var jobs=related(S.cadJobs,o.id);
  if(!jobs.length)return '<p class="muted">No CAD job linked to this order yet.</p>';
  return jobs.map(function(j){return cadCard(j)}).join("")}
 if(drawerTab==="Production"){
  return '<div class="card"><h3>Route — current stage: '+esc(stageName(o))+stageAgeBadge(o)+"</h3>"
   +(stageDays(o)!==null?'<p class="muted" style="margin:0">In this stage since '+esc(fmtDate(o.stageEnteredAt))+" · "+esc(str(stageDays(o)))+(stageDays(o)===1?" day":" days")+(stageDays(o)>=2?' · <b style="color:var(--red)">stuck (2+ days) — follow up first</b>':"")+"</p>":"")+"</div>"+routeTable(o)
   +'<p class="muted">Use “Advance Stage” below when the current vendor confirms completion.</p>'}
 if(drawerTab==="Materials"){
  var mats=related(S.materials,o.id);
  return mats.length?materialsTable(mats):'<p class="muted">No materials issued against this order yet.</p>'}
 if(drawerTab==="Finance"){
  var pays=related(S.payments,o.id),invs=related(S.invoices,o.id);
  var c=o.costing||{};
  var sp=c.splitCosts||{};
  function line(label,val,note){return "<tr><td>"+esc(label)+(note?"<br><span class='muted'>"+esc(note)+"</span>":"")+'</td><td class="num">'+money(val)+"</td></tr>"}
  var h='<div class="card" style="text-align:center;padding:20px"><div class="muted" style="letter-spacing:1.4px;text-transform:uppercase;font-size:11px">Net Profit</div>'
   +'<div style="font-size:36px;font-weight:800;color:'+(c.quotePending?"var(--gold-d,#967F56)":c.loss?"var(--red)":"var(--green)")+'">'
   +(c.quotePending?"Pending vendor quote":money(c.netProfit)+" · "+esc(str(c.marginPct))+"%")+"</div>"
   +'<div class="muted">Price '+money(o.price)+" · Balance "+money(balance(o))+"</div></div>"
   +'<details class="fold"><summary>Full costing details (admin only)</summary><div class="fold-body">'
   +'<div class="alert amber"><span>🔒</span><span><b>Admin profit — admin only.</b> Vendor, staff and customer never see profit, cost or margin.</span></div>';
  h+='<div class="kv">'+kv("Customer Price",money(o.price))+kv("Paid",money(o.paid))+kv("Balance",money(balance(o)))
   +kv("VAT Inside",money(c.vatInside)+" ("+esc(c.vatRatePct)+"% rate)")
   +kv("Discounts",money(c.discounts))+kv("Net Revenue",money(c.netRevenue))
   +kv("Route Model",c.routeModel==="A"?"A — Full-service all-in":"B — Split vendors")
   +kv("Factory Cost",c.quotePending?"Pending vendor quote":money(c.factoryCost))+kv("Landed Cost",c.quotePending?"Pending quote":money(c.landedCost))
   +kv("Total Cost",c.quotePending?"Pending quote":money(c.totalCost))
   +kv("NET PROFIT",c.quotePending?"Pending vendor quote — not calculated":'<span style="color:'+(c.loss?"var(--red)":"var(--green)")+'">'+money(c.netProfit)+" ("+esc(c.marginPct)+"%)</span>")
   +kv("Cash Locked",c.cashLockedDays!=null?c.cashLockedDays+" days":"—")
   +kv("Vendor Paid / Balance (GBP)",money(c.vendorPaid)+" / "+money(c.vendorBalance))
   +kv("Vendor Quote",c.quotePending?"Pending — manual entry required<br><span class='muted'>Suggested only (not final): "+vMoney(c.suggestedModelAQuoteVendor,c.modelAQuoteCurrency)+"</span>":vMoney(c.modelAQuoteVendor,c.modelAQuoteCurrency)+" ≈ "+money(c.modelAFactory)+" @ £1="+esc(str(c.modelAQuoteCurrency))+" "+esc(str(c.modelAQuoteFx))+"<br><span class='muted'>"+esc(str(c.modelAQuoteSource||"Manual vendor quote"))+"</span>")
   +kv("Payable by Currency",Object.keys(c.vendorBalanceByCurrency||{}).map(function(k){return vMoney(c.vendorBalanceByCurrency[k],k)}).join(" · ")||"—")+"</div>";
  if(c.quotePending)h+='<div class="alert amber"><span>⏳</span><span><b>Pending vendor quote:</b> enter the manual all-in quote from the manufacturer. Profit is not calculated yet. Suggested only (not final): '+vMoney(c.suggestedModelAQuoteVendor,c.modelAQuoteCurrency)+'.</span></div>';
  if(c.lowMargin)h+='<div class="alert red"><span>⚠</span><span><b>Margin alert:</b> net margin '+esc(c.marginPct)+'% is below the 30% floor'+(c.loss?" — this order is at a LOSS":"")+'.</span></div>';
  h+='<div class="card"><h3>Route Costing — Model A vs Model B</h3>'
   +tbl(["Route","Detail","#Factory Cost"],
     "<tr"+(c.routeModel==="A"?' style="background:#FBF4E4"':"")+"><td><span class='strong'>Model A — Full-service</span>"+(c.routeModel==="A"?" "+pill("Selected"):"")+"</td><td>"+esc(str(c.modelAVendor))+"<br><span class='muted'>All-in quote: metal + diamond + making + wastage inside quote — wastage/making NOT added again."+(c.quotePending?"<br><b>Pending vendor quote</b> — suggested only (not final): "+vMoney(c.suggestedModelAQuoteVendor,c.modelAQuoteCurrency):"<br>"+esc(str(c.modelAQuoteSource||"Manual vendor quote")))+"</span></td><td class='num'>"+(c.quotePending?"Pending quote":money(c.modelAFactory))+"</td></tr>"
     +"<tr"+(c.routeModel==="B"?' style="background:#FBF4E4"':"")+"><td><span class='strong'>Model B — Split vendors</span>"+(c.routeModel==="B"?" "+pill("Selected"):"")+"</td><td>Stone "+money(sp.stone)+" · Metal "+money(sp.metal)+" · Casting "+money(sp.casting)+" · Setting "+money(sp.setting)+" · Polishing "+money(sp.polishing)+" · Melee "+money(sp.melee)
     +"<br><span class='muted'>Karigar metal ledger applies only when DETARA supplies material: "+(c.detaraSuppliesMetal?"YES — DETARA supplies metal":"NO — vendor supplies")+".</span></td><td class='num'>"+money(c.splitFactory)+"</td></tr>")
   +(c.quotePending?'<p class="small"><b>Pending vendor quote</b> — cheaper-route comparison and profit will calculate after the manual quote is entered.</p></div>':'<p class="small">Cheaper route: <b>Model '+esc(c.cheaperModel)+"</b> · saving "+money(c.modelSaving)+".</p></div>");
  h+='<div class="grid2"><div class="card"><h3>Cost Breakdown</h3>'+tbl(["Line","#GBP"],
     line(c.quotePending?"Factory cost — Pending vendor quote":"Factory cost (Model "+str(c.routeModel)+")",c.factoryCost)
     +(c.routeModel==="B"?line("Scrap recovery (split route only)",-num(c.scrapRecovery),"wastage "+esc(c.actualWastagePct==null?c.expectedWastagePct:c.actualWastagePct)+"% actual vs "+esc(c.expectedWastagePct)+"% expected"):"")
     +line("Freight",c.freight)+line("Duty (DDP backend)",c.duty)+line("Shipping + insurance",c.shippingInsurance)
     +line("CAD",c.cadFee)+line("Hallmark",c.hallmarkFee)+line("Packaging",c.packaging)
     +line("Gateway fee ("+esc(c.gatewayPct)+"%)",c.gatewayFee)
     +line("Provisions ("+esc(c.provisionsPct)+"%)",c.provisions,"return/remake/resize/warranty")
     +line("CAC",c.cac)+line("Affiliate ("+esc(c.affiliatePct)+"%)",c.affiliate)+line("Other Commission",c.commission)
     +line("Employee / Salesperson Commission ("+esc(str(o.salesperson||"—"))+" · "+esc(c.salespersonCommissionPct||0)+"% of paid ex-VAT)",c.salespersonCommission)
     +(c.partnerId?line("Sales Partner Commission ("+esc(c.partnerCode)+" · "+esc(c.partnerCommissionPct)+"% of paid ex-VAT)",c.partnerCommission):"")
     +line(c.quotePending?"TOTAL COST — Pending quote":"TOTAL COST",c.totalCost))+"</div>";
  h+='<div class="card"><h3>Profit Calculation</h3>'+tbl(["Line","#GBP"],
     line("Customer price",o.price)+line("VAT inside price",-num(c.vatInside))
     +line("Discount",-num(c.discount))+line("Coupon",-num(c.couponValue))+line("VIP discount",-num(c.vipDiscount))
     +line("Store credit used (payment, not discount)",c.storeCreditUsed)
     +line("Net revenue",c.netRevenue)+line(c.quotePending?"Total cost — Pending quote":"Total cost",c.quotePending?null:-num(c.totalCost))
     +line(c.quotePending?"NET PROFIT — Pending vendor quote":"NET PROFIT ("+esc(c.marginPct)+"%)",c.netProfit))+"</div></div>";
  h+='<div class="card"><h3>Estimated vs Actual · Wastage · Rate Lock · Cash</h3><div class="kv" style="margin:0">'
   +kv("Est. Cost",money(c.estCost))+kv("Actual Cost",c.actualCost?money(c.actualCost):"—")
   +kv("Est. vs Actual",c.estVsActual==null?"—":money(c.estVsActual))
   +kv("Wastage Expected",esc(c.expectedWastagePct)+"%")
   +kv("Wastage Actual",c.actualWastagePct==null?"—":esc(c.actualWastagePct)+"%")
   +kv("Scrap Recovery",c.routeModel==="B"?money(c.scrapRecovery):"Inside Model A quote")
   +kv("Gold Rate — Order Date",c.rateLock?"£"+fmtN(c.rateLock.orderDateRate,2)+"/g":"—")
   +kv("Gold Rate — Purchase Date",c.rateLock?"£"+fmtN(c.rateLock.purchaseDateRate,2)+"/g":"—")
   +kv("Advance Date",esc(fmtDate(c.advanceDate)))+kv("Delivery",esc(fmtDate(o.delivery)))
   +kv("Cash Locked Days",c.cashLockedDays!=null?c.cashLockedDays+" days":"—")+"</div>"
   +'<p class="muted">Rate history is locked and never overwritten. Landed cost = factory + freight/duty/insurance, kept separate from factory cost.</p></div>';
  h+='<div class="card"><h3>Edit Costing Inputs</h3><div class="formgrid">'
   +fld2("Route Model",sel2("oc-model",["A","B"],c.routeModel))
   +fld2("Model A Manual All-in Vendor Quote ("+str(c.modelAQuoteCurrency||"INR")+" "+curSym(c.modelAQuoteCurrency||"INR")+")",inp("oc-quote",c.modelAQuoteVendor,"number"))
   +fld2("CAC (£)",inp("oc-cac",c.cac,"number"))
   +fld2("Discount (£)",inp("oc-discount",c.discount,"number"))
   +fld2("Coupon (£)",inp("oc-coupon",c.couponValue,"number"))
   +fld2("VIP Discount (£)",inp("oc-vip",c.vipDiscount,"number"))
   +fld2("Affiliate %",inp("oc-affiliate",c.affiliatePct,"number"))
   +fld2("Commission (£)",inp("oc-commission",c.commission,"number"))
   +fld2("Actual Wastage %",inp("oc-wastage",c.actualWastagePct,"number"))
   +fld2("DETARA Supplies Metal (Model B)",sel2("oc-supplies",["No","Yes"],c.detaraSuppliesMetal?"Yes":"No"))
   +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="order-costing-save" data-id="'+esc(o.id)+'">Save Costing</button></div></div>';
  h+="<h3>Customer Payments</h3>"+paymentsTable(pays);
  h+="<h3>Vendor Invoices</h3>"+invoicesTable(invs);
  h+="</div></details>";
  return h}
 if(drawerTab==="QC"){
  var qcs=related(S.qc,o.id),ncs=related(S.nc,o.id);
  return "<h3>Inspections</h3>"+(qcs.length?qcs.map(qcCard).join(""):'<p class="muted">No QC inspection yet.</p>')
   +"<h3 style='margin-top:16px'>Non-Conformances</h3>"+ncTable(ncs)}
 if(drawerTab==="Shipping"){
  var ships=related(S.shipments,o.id);
  var scust=byId(S.customers,o.customerId);
  var shipAddr=o.shippingAddress||addrOf(scust);
  return '<div class="card"><h3>Ship To</h3><p class="addrview" style="margin:0"><b>'+esc(str(o.customer))+"</b><br>"
   +esc(fmtAddr(shipAddr))+'</p><p class="muted small">Edit the delivery address in the Spec tab if the customer asks for a change.</p></div>'
   +(ships.length?shipmentsTable(ships):preparingOrderCardHtml(o))}
 /* Timeline — one line per event: date/time · category · event · user */
 var events=[];
 function addEvent(at,category,text,user){
  if(!text)return;
  events.push({at:str(at||""),category:category||"Update",text:str(text),user:str(user||"System")})}
 function catOf(text,type){
  var t=(str(type)+" "+str(text)).toLowerCase();
  if(/payment|paid|balance|invoice|refund/.test(t))return "Payment";
  if(/cad|design approval|render/.test(t))return "CAD";
  if(/qc|quality|non-conformance|rework/.test(t))return "QC";
  if(/dispatch|packed|packaging|checklist/.test(t))return "Dispatch";
  if(/ship|tracking|courier|delivered|delay|customs/.test(t))return "Shipping";
  if(/customer|whatsapp|email|notification|approval link/.test(t))return "Customer Update";
  if(/stage|production|casting|setting|polishing|plating|route/.test(t))return "Stage";
  if(/order/.test(t))return "Order";
  return "Update"}
 addEvent(o.created||o.createdAt,"Order","Order created"+(o.source?" · "+str(o.source):"")+" · "+str(o.customer||o.customerName||""),o.salesperson||"System");
 arr(S.activity).forEach(function(a){
  var text=str(pick(a,["text","message","action","description","event"],""));
  if(String(pick(a,["orderId","order"],""))===String(o.id)||text.indexOf(String(o.id))>-1)
   addEvent(pick(a,["at","time","date","created"],""),a.category||catOf(text,a.type),text,pick(a,["user","actor","by"],"System"))});
 arr(S.notifications).forEach(function(n){
  var text=str(n.message||n.text||"");
  if(String(n.orderId||"")===String(o.id)||text.indexOf(String(o.id))>-1)
   addEvent(n.at,"Customer Update",(n.title?str(n.title)+" — ":"")+text,pick(n,["user","actor","by"],"System"))});
 related(S.payments,o.id).forEach(function(pay){
  addEvent(pay.at||pay.date,"Payment","Payment "+str(pay.status||"recorded")+" · "+money(pay.amount)+(pay.method?" · "+str(pay.method):""),pay.user||"Finance")});
 related(S.cadJobs,o.id).forEach(function(j){
  addEvent(j.updatedAt||j.createdAt||j.date,"CAD","CAD "+str(j.status||"updated")+(j.designer?" · Designer "+str(j.designer):""),j.designer||"CAD Team");
  arr(j.revisions).forEach(function(r){addEvent(r.at||r.date,"CAD","CAD revision "+str(r.revision||r.version||"")+" · "+str(r.status||r.note||"updated"),r.user||j.designer||"CAD Team")});
  if(j.approval&&j.approval.status)addEvent(j.approval.at||j.approval.sentAt,"Customer Update","CAD approval: "+str(j.approval.status),"Customer")});
 related(S.qc,o.id).forEach(function(q){
  addEvent(q.at||q.date,"QC","QC "+str(q.result||q.status||"recorded")+(q.inspector?" · "+str(q.inspector):""),q.inspector||"QC Team")});
 related(S.shipments,o.id).forEach(function(sh){
  arr(sh.trackingHistory).forEach(function(th){
   addEvent(th.at,(/packed|dispatch/i.test(str(th.status))?"Dispatch":"Shipping"),
    "Shipping: "+str(th.status)+(sh.courier?" · "+str(sh.courier):"")+(sh.trackingNumber?" "+str(sh.trackingNumber):"")+(th.note?" — "+str(th.note):""),
    th.user||th.source||"Dispatch Team")});
  if(sh.dispatchedAt)addEvent(sh.dispatchedAt,"Dispatch","Dispatched"+(sh.courier?" via "+str(sh.courier):""),"Dispatch Team");
  if(sh.deliveredAt)addEvent(sh.deliveredAt,"Shipping","Delivered to customer","Courier")});
 if(o.stageEnteredAt)addEvent(o.stageEnteredAt,"Stage","Current stage: "+stageName(o)+" · "+orderStatus(o),"System");
 addEvent(o.delivery||o.deliveryDate,"Shipping","Promised delivery date","System");
 var seen={};
 events=events.filter(function(e){
  var key=e.at.slice(0,16)+"|"+e.category+"|"+e.text.toLowerCase().replace(/\\s+/g," ").slice(0,120);
  if(seen[key])return false;seen[key]=1;return true});
 events.sort(function(a,b){return str(b.at).localeCompare(str(a.at))});
 var h='<h3>Order Timeline</h3><p class="muted small">Every event in one line — date &amp; time · category · event · user. Latest first.</p><ul class="feed">';
 events.forEach(function(e){
  h+='<li><span class="dot"></span><span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+esc(e.text)+'">'
   +pill(e.category)+" "+esc(e.text)+' <span class="muted">· by '+esc(e.user)+'</span></span>'
   +'<time style="white-space:nowrap">'+esc(fmtDate(e.at))+"</time></li>"});
 h+="</ul>";
 return h}

function labelTables(root){try{if(!root||!root.querySelectorAll)return;
 root.querySelectorAll("table").forEach(function(t){
  var heads=[];t.querySelectorAll("thead th").forEach(function(th){heads.push(th.textContent.trim())});
  if(!heads.length)return;
  t.querySelectorAll("tbody tr").forEach(function(tr){
   tr.querySelectorAll("td").forEach(function(td,i){if(heads[i])td.setAttribute("data-label",heads[i])})})});
}catch(e){}}
function openDrawer(){var d=document.getElementById("drawer"),sc=document.getElementById("scrim");
 if(drawerOrderId||drawerCustomerId||drawerProductId){d.innerHTML=drawerHtml();labelTables(d);d.classList.add("open");sc.classList.add("open")}
 else{d.classList.remove("open");sc.classList.remove("open");d.innerHTML=""}}
/* ---------- Customers ---------- */
function customerOrders(c){
 return S.orders.filter(function(o){return String(o.customerId||"")===String(c.id)||str(o.customer)===str(pick(c,["name","customer"],""))})}
var showNewCustomer=false,pendingCustomerId="";
function tierPill(t){return '<span class="pill '+(t==="VVIP"?"dark":t==="VIP"?"gold":"blue")+'">'+esc(t||"Regular")+"</span>"}
function fld2(label,inner){return '<div class="field"><label>'+esc(label)+"</label>"+inner+"</div>"}
function inp(id,val,type,ph){return '<input id="'+id+'" type="'+(type||"text")+'" value="'+esc(val||"")+'" placeholder="'+esc(ph||"")+'">'}
function sel2(id,values,selected){return '<select id="'+id+'">'+opts(values,selected||values[0])+"</select>"}
/* Address fields: prefix + ship/bill, e.g. nc-ship-line1. Billing block hides when same-as-shipping is on. */
var ADDR_COUNTRIES=COUNTRIES;
function addrOf(x){x=x||{};var a=x.shippingAddress||x.address||{};
 return {line1:a.line1||"",line2:a.line2||"",city:a.city||x.city||"",state:a.state||a.region||"",
  postalCode:a.postalCode||a.postcode||"",country:a.country||x.country||"UK"}}
function billOf(x){x=x||{};var a=x.billingAddress||{};var s=addrOf(x);
 return {line1:a.line1||"",line2:a.line2||"",city:a.city||"",state:a.state||a.region||"",
  postalCode:a.postalCode||a.postcode||"",country:a.country||s.country||"UK"}}
function fmtAddr(a){a=a||{};return [a.line1,a.line2,a.city,a.state,a.postalCode,a.country].filter(Boolean).join(", ")||"—"}
function addrFields(prefix,kind,a){
 var p=prefix+"-"+kind+"-";
 return '<div class="formgrid">'
  +fld2("Address Line 1",inp(p+"line1",a.line1,"text","House / flat, street"))
  +fld2("Address Line 2",inp(p+"line2",a.line2,"text","Area, landmark (optional)"))
  +fld2("City",inp(p+"city",a.city,"text","London / Oslo"))
  +fld2("State / Region",inp(p+"state",a.state,"text","Region / county"))
  +fld2("Postal Code",inp(p+"postal",a.postalCode,"text","Postcode / ZIP"))
  +fld2("Country",countrySelect(p+"country",ADDR_COUNTRIES.indexOf(a.country)>-1?a.country:"UK"))
  +"</div>"}
function addressForm(prefix,x){
 var same=!x||x.billingSameAsShipping!==false;
 return '<div class="addrblock"><h4>Shipping Address</h4>'+addrFields(prefix,"ship",addrOf(x))
  +'<label class="checkrow"><input type="checkbox" id="'+prefix+'-bill-same" data-change="addr-same" data-prefix="'+prefix+'"'+(same?" checked":"")+'>'
  +'<span>Billing address is the same as shipping</span></label>'
  +'<div id="'+prefix+'-bill-block"'+(same?' style="display:none"':"")+'>'
  +'<h4 style="margin:14px 0 10px;font-size:14px">Billing Address</h4>'+addrFields(prefix,"bill",billOf(x))+"</div></div>"}
function readAddr(prefix,kind){
 function v(s){var e=document.getElementById(prefix+"-"+kind+"-"+s);return e?e.value.trim():""}
 return {line1:v("line1"),line2:v("line2"),city:v("city"),state:v("state"),postalCode:v("postal"),country:v("country")}}
function readAddresses(prefix){
 var sameEl=document.getElementById(prefix+"-bill-same");
 var same=sameEl?!!sameEl.checked:true;
 var ship=readAddr(prefix,"ship");
 return {shippingAddress:ship,billingSameAsShipping:same,
  billingAddress:same?Object.assign({},ship):readAddr(prefix,"bill"),
  city:ship.city,country:ship.country}}
function newCustomerForm(){
 return '<div class="card" id="newCustomerCard"><h3>Add Customer</h3><div class="formgrid">'
 +fld2("Name",inp("nc-name","","text","Customer name (sample)"))
 +fld2("Email",inp("nc-email","","email","name@example.com"))
 +fld2("Phone",inp("nc-phone","","tel","+44 / +47 …"))
 +fld2("Source",sel2("nc-source",["Manual","Website","WhatsApp","Email","B2B","Instagram","Referral"]))
 +fld2("Salesperson",salespersonSelect("nc-sales"))
 +fld2("Tier",sel2("nc-tier",["Auto","Regular","VIP","VVIP"]))
 +fld2("Birthday",inp("nc-birthday","","date"))
 +fld2("Anniversary",inp("nc-anniversary","","date"))
 +fld2("Notes",inp("nc-notes","","text","Preferences, ring size…"))
 +"</div>"+addressForm("nc",null)
 +'<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="create-customer">Add Customer</button>'
 +'<span class="muted">Duplicate check runs on email + phone — you will be warned before a duplicate is created.</span></div></div>'}
function createCustomer(force){
 function v(id){var e=document.getElementById(id);return e?e.value:""}
 var payload=Object.assign({name:v("nc-name"),email:v("nc-email"),phone:v("nc-phone"),
  source:v("nc-source"),salesperson:v("nc-sales"),tier:v("nc-tier"),birthday:v("nc-birthday")||null,
  anniversary:v("nc-anniversary")||null,notes:v("nc-notes"),force:!!force},readAddresses("nc"));
 if(!payload.name){toast("Customer name is required.");return}
 actChain=actChain.then(async function(){busy=true;
  try{var res=await api("/api/customers","POST",payload);
   if(res&&res.state)applyState(res.state);else await loadState();
   showNewCustomer=false;view="Customers";
   if(res&&res.customer)drawerCustomerId=res.customer.id;
   render();toast("Customer added"+(res&&res.customer?": "+res.customer.id:"")+".");
  }catch(e){
   if(/duplicate/i.test(e.message)&&window.confirm(e.message+" — Create anyway?")){busy=false;createCustomer(true);return}
   toast("Error: "+e.message)}
  busy=false});
 return actChain}
function customerDrawerHtml(){
 var c=byId(S.customers,drawerCustomerId);if(!c)return "";
 var os=customerOrders(c);
 var total=sum(os,function(o){return o.price}),paid=sum(os,function(o){return o.paid});
 var ledger=arr(S.creditLedger).filter(function(e){return e.customerId===c.id});
 var msgs=arr(S.customerMessages).filter(function(m){return m.customerId===c.id});
 var revs=arr(S.reviews).filter(function(r){return r.customerId===c.id});
 var h='<div class="dhead"><div><h2>'+esc(str(pick(c,["name","customer"],"Customer")))+'</h2><div class="muted">'
  +esc(str(c.country))+" · "+esc(str(c.city||""))+" · "+esc(str(pick(c,["source"],"—")))+" · Sales: "+esc(str(pick(c,["salesperson","sales"],"—")))+"</div>"
  +'<div style="margin-top:8px">'+tierPill(c.tier)+' <span class="pill gold">Store credit '+money(c.creditBalance)+"</span></div></div>"
  +'<button class="xbtn" data-act="close-drawer" aria-label="Close">✕</button></div>';
 h+='<div class="dbody"><div class="kv">'
  +kv("Orders",os.length)+kv("Lifetime Value",money(total))+kv("Paid",money(paid))+kv("Balance",money(Math.max(0,total-paid)))
  +kv("Tier",esc(str(c.tier||"Regular"))+(c.autoTier&&c.autoTier!==c.tier?" (auto: "+esc(c.autoTier)+")":""))
  +kv("Store Credit",money(c.creditBalance))
  +kv("Email",esc(str(pick(c,["email"],"—"))))+kv("Phone",esc(str(pick(c,["phone"],"—"))))
  +kv("Birthday",esc(fmtDate(c.birthday)))+kv("Anniversary",esc(fmtDate(c.anniversary)))
  +kv("Since",esc(fmtDate(pick(c,["created","since","joined"],""))))+"</div>"
  +'<div class="card"><h3>Customer Address</h3><div class="kv" style="margin:0">'
  +kv("Shipping Address",'<span class="addrview">'+esc(fmtAddr(addrOf(c)))+"</span>")
  +kv("Billing Address",'<span class="addrview">'+esc(c.billingSameAsShipping!==false?"Same as shipping":fmtAddr(billOf(c)))+"</span>")
  +"</div></div>";
 h+='<div class="btnrow" style="margin-bottom:14px"><button class="btn" data-act="customer-new-order" data-id="'+esc(c.id)+'">+ New Order for this Customer</button>'
  +'<button class="btn outline" data-act="goto" data-id="Store Credit">Manage Store Credit</button>'
  +'<button class="btn outline" data-act="goto" data-id="VIP Clients">VIP Clients</button>'+recordAdminButtons("customer",c.id,"Customer "+str(pick(c,["name","customer"],"")),c.archived)+'</div>';
 h+='<div class="card"><h3>Edit Customer</h3><div class="formgrid">'
  +fld2("Name",inp("ec-name",c.name))+fld2("Email",inp("ec-email",c.email,"email"))
  +fld2("Phone",inp("ec-phone",c.phone,"tel"))
  +fld2("Source",sel2("ec-source",["Manual","Website","WhatsApp","Email","B2B","Instagram","Referral"],c.source))
  +fld2("Salesperson",salespersonSelect("ec-sales",c.salesperson))
  +fld2("Tier (Auto = by spend)",sel2("ec-tier",["Auto","Regular","VIP","VVIP"],c.autoTier&&c.tier===c.autoTier?"Auto":(c.tier||"Auto")))
  +fld2("Birthday",inp("ec-birthday",c.birthday,"date"))
  +fld2("Anniversary",inp("ec-anniversary",c.anniversary,"date"))
  +fld2("Notes",inp("ec-notes",c.notes))
  +"</div>"+addressForm("ec",c)
  +'<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="customer-update" data-id="'+esc(c.id)+'">Save Customer</button></div></div>';
 h+='<div class="card"><h3>Send Offer</h3><div class="formgrid">'
  +fld2("Channel",sel2("so-channel",["WhatsApp","Email","SMS"]))
  +fld2("Coupon",'<select id="so-offer">'+arr(S.coupons).filter(function(x){return x.status==="Active"}).map(function(x){return '<option value="'+esc(x.code)+'">'+esc(x.code)+" — "+esc(x.type)+" "+esc(x.value)+(x.type==="Percent"?"%":" £")+"</option>"}).join("")+"</select>")
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn outline" data-act="customer-message" data-id="'+esc(c.id)+'">Send Offer (log)</button></div>'
  +(msgs.length?'<ul class="feed" style="margin-top:10px">'+msgs.map(function(m){return "<li><span class='dot'></span><span style='flex:1'>"+esc(str(m.channel))+" · "+esc(str(m.offer))+" · "+esc(str(m.text))+"</span><time>"+esc(fmtDate(m.date))+"</time></li>"}).join("")+"</ul>":'<p class="muted">No offers sent yet.</p>')
  +"</div>";
 h+="<h3>Orders</h3>"+orderTable(os);
 h+="<h3>Store Credit Ledger</h3>"+(ledger.length?tbl(["Date","Type","Reason","Expiry","#Amount","#Balance"],
   ledger.map(function(e){return "<tr><td>"+esc(fmtDate(e.date))+"</td><td>"+pill(e.type)+"</td><td>"+esc(str(e.reason))+"</td><td>"+esc(fmtDate(e.expiry))+'</td><td class="num">'+money(e.amount)+'</td><td class="num">'+money(e.balanceAfter)+"</td></tr>"}).join("")):'<p class="muted">No store credit yet.</p>');
 h+="<h3>Reviews</h3>"+(revs.length?tbl(["Order","Channel","Rating","Status","Visibility",""],
   revs.map(function(r){return "<tr><td>"+esc(str(r.orderId))+"</td><td>"+esc(str(r.channel))+'</td><td>'+esc(r.rating?r.rating+" ★":"—")+"</td><td>"+pill(r.status)+"</td><td>"+pill(r.visibility||"Pending")+"</td><td><div class='btnrow'>"
    +'<button class="btn outline sm" data-act="review-visibility" data-id="'+esc(r.id)+'" data-vis="Approved">Approve</button>'
    +'<button class="btn danger sm" data-act="review-visibility" data-id="'+esc(r.id)+'" data-vis="Hidden">Hide</button></div></td></tr>'}).join("")):'<p class="muted">No reviews from this customer yet.</p>');
 h+="</div>";
 return h}
function vCustomers(){
 var h=pageHead("Customers",S.customers.length+" customers · CRM with tier, store credit and balances",
  '<button class="btn" data-act="toggle-new-customer">'+(showNewCustomer?"Close Form":"+ Add Customer")+"</button>");
 if(showNewCustomer)h+=newCustomerForm();
 h+='<div class="kpis">'+kpi("Customers",S.customers.length,"","gold")
  +kpi("VIP / VVIP",S.customers.filter(function(c){return c.tier==="VIP"||c.tier==="VVIP"}).length,"by spend or manual","gold")
  +kpi("Store Credit Outstanding",money(sum(S.customers,function(c){return c.creditBalance})),"customer wallet liability","gold")
  +kpi("Countries",uniq(S.customers,function(c){return c.country}).join(" · ")||"—","")+"</div>";
 h+='<div class="toolbar"><div class="field grow"><label>Search customers</label><input id="custSearch" type="search" placeholder="Name, email, phone, city…" value="'+esc(CF.q)+'"></div>'
  +'<div class="field"><label>Tier</label><select data-change="cf-tier">'+opts(["Regular","VIP","VVIP"],CF.tier,"All tiers")+"</select></div>"
  +'<button class="btn outline" data-act="clear-cust-filters">Clear</button></div>';
 var custList=S.customers.filter(function(c){if(CF.tier&&c.tier!==CF.tier)return false;
  if(CF.q&&low([c.name,c.email,c.phone,c.city,c.country,c.source,fmtAddr(addrOf(c))].join(" ")).indexOf(low(CF.q))===-1)return false;return true});
 h+='<p class="muted" style="margin:0 0 8px">Showing '+custList.length+" of "+S.customers.length+" customers</p>";
 var rows=custList.map(function(c){
  var os=customerOrders(c);var total=sum(os,function(o){return o.price});var bal=sum(os,balance);
  return '<tr class="click" data-act="open-customer" data-id="'+esc(c.id)+'"><td><span class="strong">'+esc(str(pick(c,["name","customer"],"Customer")))+'</span><br><span class="muted">'+esc(str(pick(c,["email","phone"],"")))+"</span></td>"
   +"<td>"+tierPill(c.tier)+"</td>"
   +"<td>"+esc(str(c.country))+"<br><span class='muted'>"+esc([c.city,addrOf(c).postalCode].filter(Boolean).join(" · "))+"</span></td><td>"+pill(pick(c,["source"],"—"))+"</td><td>"+esc(str(pick(c,["salesperson","sales"],"—")))+"</td>"
   +'<td class="num">'+os.length+'</td><td class="num">'+money(total)+'</td><td class="num">'+money(c.creditBalance)+'</td><td class="num">'+(bal?'<span class="strong">'+money(bal)+"</span>":money(0))+'</td><td><div class="btnrow">'+archivedPill(c)+recordAdminButtons("customer",c.id,"Customer "+str(pick(c,["name","customer"],"")),c.archived)+"</div></td></tr>"}).join("");
 h+=tbl(["Customer","Tier","Country","Source","Salesperson","#Orders","#Total Value","#Store Credit","#Balance","Actions"],rows,"No customers yet.");
 h+='<div class="card"><h3>CRM Rules</h3><p class="small" style="margin:0">Add a customer with <b>+ Add Customer</b> — duplicate email/phone triggers a warning before creating. '
  +"Tier is auto by lifetime spend (VIP/VVIP thresholds in VIP Clients) with manual override. Click any customer to edit, create an order, send an offer, manage store credit and approve/hide reviews.</p></div>";
 return h}
/* ---------- CAD ---------- */
function designers(){
 var d=uniq(S.cadJobs,function(j){return pick(j,["designer","assignedTo","assignee"],"")});
 S.vendors.forEach(function(v){if(/cad|design/i.test(str(v.category)))d.push(str(v.name))});
 ["CAD Studio A","In-house CAD","Freelance Designer"].forEach(function(x){if(d.indexOf(x)===-1)d.push(x)});
 return d.filter(Boolean)}

function cadApprovalLink(j){var base=typeof location!=="undefined"?location.origin+location.pathname:"https://detara-erp-demo.vercel.app/";return base+"#cad-approve-"+((j.approval&&j.approval.token)||"")}
function cadSpecsHtml(j,ro){
 var sp=j.specs||{};
 function f(label,key,ph){return '<div class="field"><label>'+label+'</label><input id="cspec-'+esc(j.id)+'-'+key+'" value="'+esc(str(sp[key]||""))+'" placeholder="'+ph+'"'+(ro?" disabled":"")+'></div>'}
 return '<div class="formgrid">'+f("Dimensions","dimensions","180mm (18cm) x 4.0mm")+f("Gold Weight 14K (g)","gold14k","12.9")
 +f("Gold Weight 18K (g)","gold18k","15.1")+f("Diamond Pcs","diamondPcs","88")+f("Diamond Weight (ct)","diamondCt","1.76")
 +f("Baguette","baguette","3.5 x 1.75 = 44 pcs")+"</div>"}
function cadStatus(j){var cur=str(pick(j,["status"],"Created"));if(cur==="Queued"||cur==="Pending")cur="Created";if(cur==="Approved / Locked")cur="Locked for Production";return cur}
function cadApprovalStatus(j){var cur=cadStatus(j),ap=j.approval||{};
 if(cur==="Approved"||cur==="Locked for Production")return ap.status==="Approved by Customer"?"Approved by Customer":"Approved";
 if(cur==="Customer Review")return "Pending Customer Approval";
 if(cur==="In Progress"&&ap.status==="Change Requested")return "Change Requested";
 return ap.status&&ap.status!=="Pending Customer Approval"?ap.status:"Not Sent"}
function cadExtra(j){
 var renders=arr(j.renders),cfiles=arr(j.cadFiles),ap=j.approval||{status:"Not Sent"},cur=cadStatus(j);
 var locked=cur==="Locked for Production",approved=cur==="Approved",customerReview=cur==="Customer Review";
 var canEdit=!locked&&!approved&&!customerReview&&cur!=="Created";
 var approvalStatus=cadApprovalStatus(j);
 var h='<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:12px"><h4 style="margin:0 0 8px">CAD Render Images</h4>';
 if(renders.length)h+='<div style="display:flex;gap:10px;flex-wrap:wrap">'+renders.map(function(r){
   return '<figure style="margin:0;max-width:340px"><img src="'+esc(r.src)+'" alt="'+esc(r.name)+'" style="width:100%;border-radius:8px;border:1px solid var(--line);background:#111">'
   +'<figcaption class="muted small">'+esc(r.name)+' · Revision '+esc(str(r.revision||1))+"</figcaption></figure>"}).join("")+"</div>";
 else h+='<p class="muted" style="margin:0">No render image yet — upload one below; this is what the customer will see.</p>';
 if(canEdit)h+='<div class="formgrid" style="margin-top:10px">'
  +'<div class="field"><label>⬆ Upload Render Images (multiple)</label><input type="file" accept="image/*" multiple data-change="cad-renders" data-id="'+esc(j.id)+'"></div>'
  +'<div class="field"><label>⬆ Upload CAD File (.3dm/.stl/.step/.obj)</label><input type="file" accept=".3dm,.stl,.step,.stp,.obj" multiple data-change="cad-files" data-id="'+esc(j.id)+'"></div></div>';
 if(cfiles.length)h+='<p class="small">CAD Files: '+cfiles.map(function(f){return '<span class="pill gold">'+esc(f.name)+(f.size?" · "+(Math.round(f.size/1024))+" KB":"")+" · Rev "+esc(str(f.revision||1))+"</span>"}).join(" ")+"</p>";
 h+='<h4 style="margin:14px 0 8px">CAD Specs</h4>'+cadSpecsHtml(j,!canEdit)
  +(canEdit?'<button class="btn outline sm" data-act="cad-save-specs" data-id="'+esc(j.id)+'">Save Specs</button>':"");
 h+='<h4 style="margin:14px 0 8px">Customer Approval</h4><p class="small" style="margin:0 0 8px">Status: '+pill(approvalStatus)
  +(j.customerComment?' · Customer comment: <b>'+esc(j.customerComment)+"</b>":"")+"</p>";
 if(cur==="Internal Review"){
  h+=renders.length?'<div class="btnrow"><button class="btn sm" data-act="cad-send-customer" data-id="'+esc(j.id)+'">📩 Send to Customer for Approval</button></div>'
   :'<p class="muted small">Upload a render image first — then this can be sent to the customer.</p>';
 }else if(customerReview&&ap.token){
  h+='<div class="btnrow"><button class="btn outline sm" data-act="cad-copy-link" data-id="'+esc(j.id)+'">Copy Approval Link</button>'
   +'<button class="btn outline sm" data-act="cad-open-approval" data-id="'+esc(j.id)+'">Open Customer Approval Page</button></div>'
   +'<p class="muted small" style="word-break:break-all">Link: '+esc(cadApprovalLink(j))+"</p>"
   +'<p class="muted small">Waiting for the customer to approve or request a change.</p>';
 }
 var revs=arr(j.revisions);
 if(revs.length)h+='<h4 style="margin:14px 0 8px">Revision Files</h4>'+tbl(["Revision","Status","Files","Renders","Note"],
   revs.map(function(r){var rs=num(r.revision)===(num(j.revision)||1)?cur:r.status;return "<tr><td>Rev "+esc(str(r.revision))+"</td><td>"+pill(rs)+"</td><td>"+esc(arr(r.files).join(", ")||"—")
   +'</td><td class="num">'+esc(str(r.renders||0))+"</td><td>"+esc(str(r.note||""))+"</td></tr>"}).join(""),"No revisions.");
 return h+"</div>"}
function vCadApproval(token){
 var j=S.cadJobs.filter(function(x){return x.approval&&x.approval.token===token})[0];
 if(!j)return '<div class="card"><h2>Approval link invalid</h2><p class="muted">This link has expired or is invalid. Please request a new link from the DETARA team.</p></div>';
 var ap=j.approval||{};var sp=j.specs||{};
 var h='<div class="card" style="max-width:860px;margin:0 auto"><div class="serif" style="letter-spacing:5px;color:var(--muted)">DETARA</div>'
  +'<h2 style="margin:8px 0">Your design is ready for approval</h2><p class="muted">'+esc(str(j.title||j.id))+" · Order "+esc(str(j.orderId))+" · Revision "+esc(str(j.revision||1))+"</p>";
 if(arr(j.renders).length)h+=arr(j.renders).map(function(r){return '<img src="'+esc(r.src)+'" alt="'+esc(r.name)+'" style="width:100%;border-radius:10px;border:1px solid var(--line);background:#111;margin-bottom:10px">'}).join("");
 h+='<div class="kv">'+kv("Dimensions",esc(str(sp.dimensions||"—")))+kv("Gold 14K / 18K",esc(str(sp.gold14k||"—"))+"g / "+esc(str(sp.gold18k||"—"))+"g")
  +kv("Diamonds",esc(str(sp.diamondPcs||"—"))+" pcs · "+esc(str(sp.diamondCt||"—"))+" ct")+kv("Baguette",esc(str(sp.baguette||"—")))+"</div>";
 if(ap.status==="Pending Customer Approval"){
  h+='<div class="field" style="margin-top:14px"><label>Comment (optional)</label><textarea id="cadCustComment" rows="3" placeholder="The design is perfect / I would like a small change..."></textarea></div>'
   +'<div class="btnrow"><button class="btn" data-act="cad-cust-approve" data-id="'+esc(j.id)+'">✓ Approve Design</button>'
   +'<button class="btn outline" data-act="cad-cust-change" data-id="'+esc(j.id)+'">Request Change</button></div>'
   +'<p class="muted small">On approval the design is locked and production (casting) begins. If you request a change, a new revision will be created.</p>';
 }else h+='<p style="margin-top:14px">'+pill(ap.status)+(ap.comment?" · "+esc(ap.comment):"")+'</p><p class="muted">Thank you — the DETARA team has received your decision.</p>';
 return h+"</div>"}
function cadCard(j){
 var files=arr(pick(j,["files","attachments"],[]));
 var rev=num(pick(j,["revision","revisionCount","version"],1))||1;var cur=cadStatus(j);
 var h='<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div>'
  +'<span class="strong">'+esc(str(pick(j,["id"],"CAD")))+"</span> · order "
  +'<a href="#" data-act="open-order" data-id="'+esc(str(pick(j,["orderId","order"],"")))+'">'+esc(str(pick(j,["orderId","order"],"—")))+"</a>"
  +'<div class="muted">'+esc(str(pick(j,["title","customer","description"],"")))+" · Designer: "+esc(str(pick(j,["designer","assignedTo"],"")||"Unassigned"))
  +" · Revisions: <b>"+esc(str(rev))+"</b> · Due "+esc(fmtDate(pick(j,["due","dueDate"],"")))+"</div></div>"
  +"<div>"+pill(cur)+"</div></div>";
 if(files.length)h+='<p class="small" style="margin:10px 0 0">Files: '+files.map(function(f){return '<span class="pill gold">'+esc(str(pick(f,["name","file"],f)))+"</span>"}).join(" ")+"</p>";
 else h+='<p class="muted" style="margin:10px 0 0">Files: render-v'+esc(str(rev||1))+'.jpg · model-v'+esc(str(rev||1))+'.3dm <span>(immutable per revision)</span></p>';
 if(pick(j,["notes","note"],""))h+='<p class="small">'+esc(str(pick(j,["notes","note"],"")))+"</p>";
 h+=cadExtra(j);
 var flow=["Created","Assigned","In Progress","Uploaded","Internal Review","Customer Review","Approved","Locked for Production"];
 var stepCur=cur==="Revision Required"?"In Progress":cur;
 var ci=flow.indexOf(stepCur);if(ci<0)ci=0;
 h+='<div class="btnrow" style="margin-top:12px">'+flow.map(function(st,i){return '<span class="pill '+(i<ci||cur==="Locked for Production"&&i===ci?"green":i===ci?"gold":"")+'" style="'+(i===ci?"outline:2px solid var(--gold)":"opacity:.75")+'">'+(i<ci||cur==="Locked for Production"&&i===ci?"✓ ":"")+esc(st)+'</span>'+(i<flow.length-1?'<span class="muted">→</span>':"")}).join("")+'</div>';
 var hasEvidence=arr(j.renders).length||arr(j.cadFiles).length;
 var action="";
 if(cur==="Created")action='<label class="small strong">Assign designer</label><select data-change="cad-assign" data-id="'+esc(j.id)+'" aria-label="Assign designer"><option value="">Select designer…</option>'+opts(designers(),pick(j,["designer","assignedTo"],""))+"</select>";
 else if(cur==="Assigned")action='<button class="btn sm" data-act="cad-next" data-id="'+esc(j.id)+'">Start Design →</button>';
 else if(cur==="In Progress"||cur==="Revision Required")action=hasEvidence?'<button class="btn sm" data-act="cad-next" data-id="'+esc(j.id)+'">Mark as Uploaded →</button>':'<span class="muted small">Upload the render/CAD file above to continue.</span>';
 else if(cur==="Uploaded")action='<button class="btn sm" data-act="cad-next" data-id="'+esc(j.id)+'">Send for Internal Review →</button>';
 else if(cur==="Internal Review")action='<span class="muted small">Next: send the design to the customer for approval above.</span>'
  +'<button class="btn outline sm" data-act="cad-revision" data-id="'+esc(j.id)+'">Request Revision</button>';
 else if(cur==="Customer Review")action=pill("Waiting for Customer Approval");
 else if(cur==="Approved")action='<button class="btn sm" data-act="cad-lock" data-id="'+esc(j.id)+'">Lock for Production</button>'
  +'<button class="btn outline sm" data-act="cad-revision" data-id="'+esc(j.id)+'">Request Revision</button>';
 else if(cur==="Locked for Production")action=pill("✓ Locked for Production — immutable")
  +'<button class="btn outline sm" data-act="cad-revision" data-id="'+esc(j.id)+'">Request Revision (new revision)</button>';
 h+='<div class="btnrow" style="margin-top:12px;align-items:center">'+action+"</div></div>";
 return h}
function vCad(){
 var h=pageHead("CAD","Design jobs, immutable revisions and customer approval before production");
 var approved=S.cadJobs.filter(function(j){return /approved|locked/i.test(str(j.status))}).length;
 h+='<div class="kpis">'+kpi("CAD Jobs",S.cadJobs.length,"","gold")+kpi("Approved / Locked",approved,"ready for casting","green")
  +kpi("In Revision",S.cadJobs.filter(function(j){return /revision/i.test(str(j.status))}).length,"customer changes","gold")
  +kpi("Total Revisions",sum(S.cadJobs,function(j){return pick(j,["revisions","revision","revisionCount"],0)}),"across all jobs")+"</div>";
 h+=S.cadJobs.length?S.cadJobs.map(cadCard).join(""):'<div class="card"><div class="empty">No CAD jobs yet.</div></div>';
 h+='<p class="muted">Each revision is stored immutably (render + 3DM/STL). Once the customer approves, the CAD is <b>Approved / Locked</b> and production must use that exact version — any change creates a new revision.</p>';`;
