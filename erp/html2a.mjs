export const HTML2A = `
 return h}
function vProcurement(){
 var h=pageHead("Procurement","Requirements → supplier quotes → purchase orders → receipt & inspection");
 h+="<h2 style='margin-bottom:10px'>Requirements</h2>";
 h+=tbl(["Requirement","Order","Item","Qty","Needed By","Status"],
  S.requirements.map(function(r){
   return "<tr><td><span class='strong'>"+esc(str(pick(r,["id"],"REQ")))+"</span></td><td>"+esc(str(pick(r,["orderId","order"],"—")))
    +"</td><td>"+esc(str(pick(r,["item","material","name","description","type"],"—")))
    +(pick(r,["spec","detail"],"")?'<br><span class="muted">'+esc(str(pick(r,["spec","detail"],"")))+"</span>":"")
    +"</td><td>"+esc(str(pick(r,["qty","quantity"],"—")))+" "+esc(str(pick(r,["unit"],"")))
    +"</td><td>"+esc(fmtDate(pick(r,["neededBy","due","dueDate"],"")))+"</td><td>"+pill(pick(r,["status"],"Open"))+"</td></tr>"}).join(""),
  "No open requirements.");
 h+="<h2 style='margin:18px 0 10px'>Supplier Quotes — comparison</h2>";
 if(!S.quotes.length)h+='<div class="card"><div class="empty">No quotes yet.</div></div>';
 else{
  var groups={};S.quotes.forEach(function(q){var k=str(pick(q,["requirementId","requirement","item","orderId"],"General"));(groups[k]=groups[k]||[]).push(q)});
  Object.keys(groups).forEach(function(k){
   var list=groups[k].slice().sort(function(a,b){return num(pick(a,["price","amount","total"],0))-num(pick(b,["price","amount","total"],0))});
   h+='<div class="card"><h3>'+esc(k)+"</h3></div>";
   h+=tbl(["Vendor","#Price","Lead Time","Terms","Valid Until","Status",""],
    list.map(function(q,i){
     return "<tr><td><span class='strong'>"+esc(str(pick(q,["vendor","supplier"],"—")))+"</span>"+archivedPill(q)+(i===0&&list.length>1&&!q.archived?' <span class="pill green">Lowest</span>':"")
      +'</td><td class="num"><span class="strong">'+money(pick(q,["price","amount","total"],0))+"</span></td><td>"
      +esc(str(pick(q,["leadTime","lead","deliveryDays"],"—")))+"</td><td>"+esc(str(pick(q,["terms","paymentTerms"],"—")))
      +"</td><td>"+esc(fmtDate(pick(q,["validUntil","validity"],"")))+"</td><td>"+pill(pick(q,["status"],"Quoted"))+"</td>"
      +'<td>'+(q.archived?"":'<button class="btn sm" data-act="quote-approve" data-id="'+esc(q.id)+'"'+(/approved/i.test(str(q.status))?" disabled":"")+">Approve</button> ")+recordAdminButtons("quote",q.id,"quote "+q.id,q.archived)+"</td></tr>"}).join(""));
  })}
 h+="<h2 style='margin:18px 0 10px'>Purchase Orders</h2>";
 h+=tbl(["PO","Vendor","For","#Amount","Expected","Status",""],
  S.pos.map(function(p){
   return "<tr><td><span class='strong'>"+esc(str(pick(p,["id"],"PO")))+"</span></td><td>"+esc(str(pick(p,["vendor","supplier"],"—")))
    +"</td><td>"+esc(str(pick(p,["requirementId","orderId","item","description"],"—")))
    +'</td><td class="num">'+money(pick(p,["amount","total","price"],0))+"</td><td>"+esc(fmtDate(pick(p,["expected","due","eta","deliveryDate"],"")))
    +"</td><td>"+pill(pick(p,["status"],"Draft"))+"</td>"
    +'<td><button class="btn outline sm" data-act="po-next" data-id="'+esc(p.id)+'">Next Status →</button></td></tr>'}).join(""),
  "No purchase orders yet.");
 h+='<p class="muted">PO flow: Draft → Sent → Confirmed → In Transit → Received → Inspected → Closed. Receipt is inspected before stock/material is released to production.</p>';
 return h}
function matField(m,keys){return num(pick(m,keys,0))}
function materialsTable(list){
 return tbl(["Material","Order","Ownership","Custody","Issued","Consumed","Returned","Loss","Reconciliation",""],
  list.map(function(m){
   var issued=matField(m,["issued","issueQty","qty","quantity"]);
   var consumed=matField(m,["consumed","used","consumption"]);
   var returned=matField(m,["returned","returnQty"]);
   var loss=matField(m,["loss","wastage"]);
   var base=Math.max(issued,consumed+returned+loss,0.0001);
   function pc(v){return Math.min(100,v/base*100)}
   var unit=str(pick(m,["unit"],"g"));
   var recon='<div class="recon"><i class="c1" style="width:'+pc(consumed)+'%"></i><i class="c2" style="width:'+pc(returned)+'%"></i><i class="c3" style="width:'+pc(loss)+'%"></i></div>'
    +'<div class="legend">consumed '+fmtN(consumed,2)+" · returned "+fmtN(returned,2)+" · loss "+fmtN(loss,2)+" "+esc(unit)+"</div>";
   return "<tr><td><span class='strong'>"+esc(str(pick(m,["name","material","item","type"],"Material")))+"</span>"
    +(pick(m,["id"],"")?'<br><span class="muted">'+esc(str(m.id))+"</span>":"")
    +"</td><td>"+esc(str(pick(m,["orderId","order"],"—")))+"</td><td>"+pill(pick(m,["ownership","owner"],"DETARA"))
    +"</td><td>"+esc(str(pick(m,["custody","holder","location","with"],"—")))
    +'</td><td class="num">'+fmtN(issued,2)+" "+esc(unit)+'</td><td class="num">'+fmtN(consumed,2)
    +'</td><td class="num">'+fmtN(returned,2)+'</td><td class="num">'+fmtN(loss,2)+"</td><td>"+recon+"</td>"
    +'<td><button class="btn outline sm" data-act="material-return" data-id="'+esc(m.id)+'">Return +0.1</button></td></tr>'}).join(""),
  "No material records.")}
function vMaterials(){
 var h=pageHead("Materials","Ownership vs custody, issue notes and reconciliation — every gram accounted for");
 var det=S.materials.filter(function(m){return /detara/i.test(str(pick(m,["ownership","owner"],"DETARA")))});
 var ven=S.materials.filter(function(m){return !/detara/i.test(str(pick(m,["ownership","owner"],"DETARA")))});
 function issuedSum(l){return sum(l,function(m){return matField(m,["issued","qty","quantity"])})}
 h+='<div class="kpis">'
  +kpi("Material Lines",S.materials.length,"","gold")
  +kpi("DETARA-Owned",det.length+" lines",fmtN(issuedSum(det),2)+" issued (mixed units)")
  +kpi("Vendor-Owned",ven.length+" lines",fmtN(issuedSum(ven),2)+" issued (mixed units)")
  +kpi("Total Loss",fmtN(sum(S.materials,function(m){return matField(m,["loss","wastage"])}),2),"casting / process loss","red")
  +kpi("Returned",fmtN(sum(S.materials,function(m){return matField(m,["returned"])}),2),"back to stock","green")+"</div>";
 h+=materialsTable(S.materials);
 h+='<div class="grid2"><div class="card"><h3>Ownership vs Custody</h3><p class="small" style="margin:0"><b>Ownership</b> = who paid for the material (DETARA or vendor). <b>Custody</b> = who physically holds it right now. '
  +"DETARA-owned gold/diamonds issued to a vendor stay DETARA property — the vendor must reconcile issued = consumed + returned + agreed loss.</p></div>"
  +'<div class="card"><h3>Casting Loss Tolerance</h3><p class="small" style="margin:0">Casting loss within the agreed tolerance (default: 2%) is accepted automatically. '
  +"Loss above tolerance raises a non-conformance and is deducted from the vendor invoice until explained.</p></div></div>";
 return h}
function currentRoute(o){
 var route=arr(o.route);
 return route[num(o.stage)]||route.filter(function(r){return /progress/i.test(str(r.status))})[0]||{}}
function vProduction(){
 var vendorName=selVendor||"Aurum Casting Co";
 var active=S.orders.filter(function(o){return num(o.stage)<6});
 if(currentRole==="Vendor")active=active.filter(function(o){
  return arr(o.routeDetailed).some(function(r){return r.status==="In Progress"&&str(r.vendor).indexOf(vendorName)>-1})
   ||str(currentRoute(o).vendor).indexOf(vendorName)>-1});
 function currentStep(o){
  var steps=arr(o.routeDetailed);
  var ready=steps.filter(function(r){return r.status==="In Progress"});
  if(currentRole==="Vendor"){var mine=ready.filter(function(r){return str(r.vendor).indexOf(vendorName)>-1});if(mine.length)ready=mine}
  return ready[0]||steps.filter(function(r){return r.status==="Blocked"})[0]||null}
 function isStuck(o){var d=stageDays(o);return !!o.stuck||(d!==null&&d>=2)}
 active=active.slice().sort(function(a,b){
  var av=(isStuck(a)?0:isOverdue(a)?1:2),bv=(isStuck(b)?0:isOverdue(b)?1:2);
  if(av!==bv)return av-bv;
  return String(a.delivery||"9999").localeCompare(String(b.delivery||"9999"))});
 var stuckCount=active.filter(isStuck).length;
 var h=pageHead(currentRole==="Vendor"?"My Production Jobs":"Production",
  currentRole==="Vendor"?"Only your current jobs. One next step on every card.":"Order card, stage line and one next step — everything else is folded.");
 h+='<div class="prod-summary"><span class="pill gold">'+active.length+' active orders</span>'
  +(stuckCount?'<span class="pill red">⚠ '+stuckCount+' stuck — follow up first</span>':'<span class="pill green">Nothing stuck ✓</span>')
  +'<span class="pill">'+S.orders.filter(function(o){return num(o.stage)>=6}).length+' delivered</span></div>';
 if(!active.length)h+='<div class="card"><div class="empty">No active production orders.</div></div>';
 else h+='<div class="prod-list">'+active.map(function(o){
  var step=currentStep(o),late=isOverdue(o),stuck=isStuck(o);
  var photos=arr(o.routePhotos),latest=photos[0];
  var photoHtml=latest&&latest.src?'<img src="'+esc(str(latest.src))+'" alt="Latest production photo for '+esc(o.id)+'">':orderThumb(o,92);
  var stageLine='<div class="prod-stage-line" aria-label="Stage: '+esc(stageName(o))+'">'
   +stages().map(function(st,i){
     return '<div class="prod-stage '+(i<num(o.stage)?"done":i===num(o.stage)?"now":"")+'"><i></i>'+esc(st)+"</div>"}).join("")+"</div>";
  var nextBtn="";
  if(step&&step.status==="In Progress"&&step.name==="Dispatch")
   nextBtn='<button class="btn prod-next" data-act="goto" data-id="Shipping">Open Dispatch Checklist →</button>';
  else if(step&&step.status==="In Progress"&&step.name==="Final QC")
   nextBtn='<button class="btn prod-next" data-act="goto" data-id="QC">Open QC — Approve or Reject →</button>';
  else if(step&&step.status==="In Progress"&&step.name==="CAD")
   nextBtn='<button class="btn prod-next" data-act="goto" data-id="CAD">Open CAD — Next Step →</button>';
  else if(step&&step.status==="In Progress")
   nextBtn='<button class="btn prod-next" data-act="route-complete" data-id="'+esc(o.id)+'" data-step="'+esc(step.name)+'">✓ Complete '+esc(step.name)+' →</button>';
  else if(step&&step.status==="Blocked")
   nextBtn='<button class="btn prod-next" disabled>Waiting for '+esc(arr(step.blockedBy).join(", ")||"previous stage")+'</button>';
  else nextBtn='<button class="btn prod-next" data-act="advance" data-id="'+esc(o.id)+'">✓ Stage Complete → '+esc(stages()[num(o.stage)+1]||"Delivered")+'</button>';
  var routeList=arr(o.routeDetailed).map(function(r){
    return '<li><span>'+(r.status==="Completed"?"✓ ":r.status==="Skipped"?"– ":r.status==="In Progress"?"◆ ":"○ ")+esc(r.name)+'</span>'+pill(r.status)+"</li>"}).join("");
  return '<article class="prod-card'+(late?" late":"")+(stuck?" stuck":"")+'">'
   +'<div class="prod-top"><div class="prod-photo">'+photoHtml+'</div><div class="prod-main">'
   +'<span class="prod-id" data-act="open-order" data-id="'+esc(o.id)+'">'+esc(o.id)+"</span>"
   +'<div class="prod-spec">'+esc(spec(o))+'</div><div class="prod-sub">'+esc(specSub(o))+"</div>"
   +'<div class="prod-badges">'+pill(stageName(o))+stageAgeBadge(o)
   +(late?pill("Overdue"):"")+(o.priority?pill(o.priority):"")+"</div></div></div>"
   +stageLine
   +'<div class="prod-current"><div><small>Current Step</small><b>'+esc(step?step.name:stageName(o))+'</b></div>'
   +'<div style="text-align:right"><small>Delivery</small><b>'+esc(fmtDate(o.delivery))+"</b></div></div>"
   +nextBtn
   +'<label class="btn outline prod-photo-btn">📷 Add Stage Photo'
   +'<input type="file" accept="image/*" capture="environment" data-change="route-photo-file" data-id="'+esc(o.id)+'" data-step="'+esc(step?step.name:stageName(o))+'" style="display:none"></label>'
   +(photos.length?'<p class="muted" style="margin:7px 0 0">'+photos.length+' stage photo'+(photos.length===1?"":"s")+' saved · latest: '+esc(str(latest.step||"Production"))+"</p>":"")
   +'<details class="fold"><summary>Details — vendor, route, job sheet</summary><div class="fold-body">'
   +'<div class="kv">'+kv("Vendor",esc(str(step?step.vendor:currentRoute(o).vendor||"—")))
   +kv("Model",esc(o.routeModel==="B"?"B — Split Vendors":"A — Single Manufacturer"))
   +kv("Stage Due",esc(fmtDate(currentRoute(o).due)))+kv("Delivery",esc(fmtDate(o.delivery)))+"</div>"
   +(routeList?'<ul class="prod-route">'+routeList+"</ul>":"")
   +'<div class="btnrow" style="margin-top:12px"><button class="btn outline" data-act="open-order" data-id="'+esc(o.id)+'">Open Order</button>'
   +'<button class="btn outline" data-act="job-sheet" data-id="'+esc(o.id)+'">Job Sheet</button>'
   +(step&&step.status==="In Progress"&&step.name!=="Dispatch"?'<button class="btn outline" data-act="route-skip" data-id="'+esc(o.id)+'" data-step="'+esc(step.name)+'">Skip Step</button>':"")
   +"</div></div></details></article>"}).join("")+"</div>";
 h+='<details class="fold"><summary>Plating / Rhodium Log</summary><div class="fold-body"><div class="formgrid">'
  +'<div class="field"><label>Order</label><select id="pl-order">'+S.orders.filter(function(x){return num(x.stage)<6}).map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.id)+" — "+esc(str(x.metal))+"</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Plating</label><select id="pl-type">'+opts(["Rhodium","Yellow Gold Plating","Rose Gold Plating","No Plating"],"Rhodium")+"</select></div>"
  +'</div><div class="btnrow" style="margin-top:10px"><button class="btn" data-act="plating-record">Record Plating</button>'
  +'<span class="muted">White gold rhodium re-plate advised every 12–18 months.</span></div>'
  +S.orders.filter(function(x){return x.plating}).map(function(x){return '<p class="small" style="margin:6px 0"><b>'+esc(x.id)+"</b> · "+esc(str(x.plating.type))+" · "+esc(fmtDate(x.plating.date))+"</p>"}).join("")
  +'</div></details>';
 return h}

function vendorInvoices(name){return S.invoices.filter(function(i){return str(pick(i,["vendor","supplier"],""))===name})}
function vendorJobs(name){
 var out=[];
 S.orders.forEach(function(o){var seen={};
  arr(o.routeDetailed).forEach(function(r){if(str(r.vendor).indexOf(name)>-1&&!seen[r.name]){seen[r.name]=1;out.push({order:o,route:r})}});
  arr(o.route).forEach(function(r){if(str(r.vendor)===name&&!seen[r.name])out.push({order:o,route:r})})});
 return out}
function vVendors(){
 var h=pageHead(currentRole==="Vendor"?"My Jobs — Vendor Portal":"Vendors",
  currentRole==="Vendor"?"Only your jobs and invoices are visible. Other vendors, customers and profit are hidden.":"Categories, scorecards and a tenant-scoped vendor portal preview");
 h+=pageHead2VendorScore()+tbl(["Vendor","Category","Country","Currency","#Payable","#Rating","#On-Time %","#QC Pass %","#Jobs Done","#Rejections","Terms","Actions"],
  S.vendors.map(function(v){
   var jobs=pick(v,["jobs","jobCount"],null);
   if(jobs==null)jobs=vendorJobs(str(v.name)).length;
   return '<tr class="click" data-act="vendor-portal" data-id="'+esc(str(v.name))+'"><td><span class="strong">'+esc(str(v.name))+"</span>"
    +(pick(v,["contact","email"],"")?'<br><span class="muted">'+esc(str(pick(v,["contact","email"],"")))+"</span>":"")
    +"</td><td>"+pill(pick(v,["category","type"],"Vendor"))
    +"</td><td>"+esc(str(v.country||(v.currency==="INR"?"India":"UK")))+"</td><td><b>"+esc(str(v.currency||"INR"))+" "+curSym(v.currency||"INR")+"</b>"
    +'</td><td class="num"><b>'+vMoney(sum(S.invoices.filter(function(i){return str(i.vendor)===str(v.name)&&!/paid/i.test(str(i.status))}),function(i){return i.amount}),v.currency||"INR")+"</b>"
    +'</td><td class="num">'+(v.rating!=null?esc(str(v.rating))+" ★":"—")
    +'</td><td class="num">'+(v.onTimePct!=null?esc(str(v.onTimePct))+"%":"—")
    +'</td><td class="num">'+(v.qcPassPct!=null?esc(str(v.qcPassPct))+"%":"—")
    +'</td><td class="num">'+esc(str(v.jobsCompleted!=null?v.jobsCompleted:jobs))+'</td><td class="num">'+esc(str(pick(v,["rejections","rejects"],0)))
    +"</td><td>"+esc(str(pick(v,["terms","paymentTerms"],"—")))+'</td><td><div class="btnrow">'+archivedPill(v)+recordAdminButtons("vendor",v.id||v.name,"Vendor "+str(v.name),v.archived)+"</div></td></tr>"}).join(""),
  "No vendors yet.");
 var names=activeList(S.vendors).map(function(v){return str(v.name)});
 if(!selVendor||names.indexOf(selVendor)===-1)selVendor=names[0]||"";
 h+='<div class="card"><h3>Vendor Portal — tenant-scoped preview</h3>'
  +'<div class="toolbar" style="margin-bottom:6px"><div class="field"><label>View as vendor</label><select data-change="sel-vendor">'+opts(names,selVendor)+"</select></div>"
  +'<span class="muted">This vendor sees only their own jobs and invoices — never other vendors, customers or margins.</span></div></div>';
 if(selVendor){
  var jobs=vendorJobs(selVendor);
  h+="<h3 style='margin:6px 0 10px'>Jobs for "+esc(selVendor)+" ("+jobs.length+")</h3>";
  h+=tbl(["Order","Specification","Stage","Status","Due","#Agreed Cost","Job Sheet"],
   jobs.map(function(j){return "<tr><td><span style='display:flex;gap:9px;align-items:center'>"+orderThumb(j.order,44)+"<span class='strong'>"+esc(j.order.id)+"</span></span></td><td>"+esc(spec(j.order))
    +'<br><span class="muted">'+esc(specSub(j.order))+"</span></td><td>"+esc(str(j.route.name))+"</td><td>"+pill(j.route.status)
    +"</td><td>"+esc(fmtDate(j.route.due))+'</td><td class="num">'+(j.route.cost!=null?money(j.route.cost):"—")+"</td><td><button class='btn outline sm' data-act='job-sheet' data-id='"+esc(j.order.id)+"'>Job Sheet</button></td></tr>"}).join(""),
   "No jobs assigned to this vendor.");
  h+="<h3 style='margin:6px 0 10px'>Invoices for "+esc(selVendor)+"</h3>"+invoicesTable(vendorInvoices(selVendor));
 }
 return h}
var QC_GROUPS=[["Metal & Size",["Metal / Purity","Colour","Ring Size","Dimensions","Weight Tolerance"]],
 ["Stones & Setting",["Centre Stone","Side Stones","Setting Security"]],
 ["Finish & Papers",["Surface Finish","Certificate (if requested)","Photos"]]];
var QC_CRITERIA=QC_GROUPS.reduce(function(a,g){return a.concat(g[1])},[]);
var qcLocal={},qcSaveTimers={};
function qcState(q){
 if(!qcLocal[q.id]){var crit=q.criteria||{};qcLocal[q.id]={};
  QC_CRITERIA.forEach(function(c){qcLocal[q.id][c]=crit[c]==="Fail"?"Fail":"Pass"})}
 return qcLocal[q.id]}
function qcFails(q){var st=qcState(q);return QC_CRITERIA.filter(function(c){return st[c]==="Fail"})}
function qcCard(q){
 var st=qcState(q),fails=qcFails(q);
 var done=/approved|rejected/i.test(str(pick(q,["status","result"],"")));
 var h='<div class="card" id="qc-card-'+esc(q.id)+'"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div>'
  +'<span class="strong">'+esc(str(pick(q,["id"],"QC")))+"</span> · order "
  +'<a href="#" data-act="open-order" data-id="'+esc(str(pick(q,["orderId","order"],"")))+'">'+esc(str(pick(q,["orderId","order"],"—")))+"</a>"
  +'<div class="muted">Inspector: '+esc(str(pick(q,["inspector","by","qcBy"],"DETARA QC")))+" · "+esc(fmtDate(pick(q,["date","at","created"],"")))+"</div></div>"
  +'<div data-qc-status>'+pill(pick(q,["status","result"],"Pending"))+"</div></div>";
 h+='<p class="muted" style="margin:10px 0 4px">Everything is <b>Pass</b> by default. Tap only the item that failed — tap again to undo. No waiting, saves in the background.</p>';
 h+=QC_GROUPS.map(function(g){
   return '<h4 style="margin:12px 0 6px">'+esc(g[0])+'</h4><div style="display:flex;flex-wrap:wrap;gap:8px">'
    +g[1].map(function(c){var fail=st[c]==="Fail";
      return '<button data-act="qc-toggle" data-id="'+esc(q.id)+'" data-criterion="'+esc(c)+'" '
       +'style="min-height:56px;flex:1 1 150px;border-radius:12px;cursor:pointer;font-size:15px;font-weight:600;border:2px solid '
       +(fail?'var(--red)':'var(--green)')+';background:'+(fail?'var(--red-bg)':'var(--green-bg)')+';color:var(--ink)">'
       +(fail?"✕ FAIL — ":"✓ ")+esc(c)+"</button>"}).join("")
    +"</div>"}).join("");
 if(pick(q,["notes","note","remarks"],""))h+='<p class="small">'+esc(str(pick(q,["notes","note","remarks"],"")))+"</p>";
 h+='<p data-qc-summary style="margin:14px 0 8px"><b>'+(fails.length?fails.length+" failed: "+esc(fails.join(", ")):"All "+QC_CRITERIA.length+" items pass ✓")+"</b></p>"
  +'<button data-act="qc-final" data-id="'+esc(q.id)+'" style="display:block;width:100%;min-height:64px;font-size:18px;font-weight:700;border-radius:14px;border:0;cursor:pointer;color:#fff;background:'
  +(fails.length?"var(--red)":"var(--green)")+'">'
  +(fails.length?"✕ Reject + Send for Rework ("+fails.length+" failed)":"✓ All Pass — Approve QC")+"</button>"
  +'<p class="muted small" style="margin:8px 0 0">Approve moves the order to Dispatch. Any Fail raises a non-conformance and routes the order to rework. Dispatch stays blocked until QC passes.</p></div>';
 return h}
function ncTable(list){
 return tbl(["NC","Order","Issue","Severity","Owner","Due","Status"],
  arr(list).map(function(n){
   return "<tr><td><span class='strong'>"+esc(str(pick(n,["id"],"NC")))+"</span></td><td>"+esc(str(pick(n,["orderId","order"],"—")))
    +"</td><td>"+esc(str(pick(n,["issue","type","description","title"],"—")))+"</td><td>"+pill(pick(n,["severity","priority"],"Medium"))
    +"</td><td>"+esc(str(pick(n,["owner","assignedTo","vendor"],"—")))+"</td><td>"+esc(fmtDate(pick(n,["due","dueDate"],"")))
    +"</td><td>"+pill(pick(n,["status"],"Open"))+"</td></tr>"}).join(""),
  "No non-conformances.")}
function vQc(){
 var h=pageHead("Quality Control","Checkpoints at casting, setting, polishing and final QC — reject opens rework + reinspection");
 var passed=S.qc.filter(function(q){return /pass/i.test(str(pick(q,["status","result"],"")))}).length;
 var rejected=S.qc.filter(function(q){return /reject|fail/i.test(str(pick(q,["status","result"],"")))}).length;
 var openNc=S.nc.filter(function(n){return !/closed|resolved/i.test(str(n.status))}).length;
 h+='<div class="kpis">'+kpi("Inspections",S.qc.length,"","gold")+kpi("Passed",passed,"","green")
  +kpi("Rejected",rejected,"rework loop",rejected?"red":"")+kpi("Open NC",openNc,"non-conformances",openNc?"red":"green")+"</div>";
 h+="<h2 style='margin-bottom:10px'>Inspections</h2>";
 h+=S.qc.length?'<div class="grid2">'+S.qc.map(qcCard).join("")+"</div>":'<div class="card"><div class="empty">No inspections yet.</div></div>';
 h+="<h2 style='margin:8px 0 10px'>Non-Conformances</h2>"+ncTable(S.nc);
 h+='<p class="muted">A QC rejection creates a non-conformance, routes the order back for rework, and blocks dispatch until a reinspection passes.</p>';
 return h}
function paymentsTable(list){
 return tbl(["Payment","Order / Record","Party","Method","Date","Status","#Amount"],
  arr(list).map(function(p){
   return "<tr><td>"+esc(str(pick(p,["id"],"PAY")))+(p.type?"<br><span class='muted'>"+esc(str(p.type))+"</span>":"")+"</td><td>"+esc(str(p.buybackId||pick(p,["orderId","order"],"—")))
    +"</td><td>"+esc(str(pick(p,["party","customer","from"],"—")))+"</td><td>"+esc(str(pick(p,["method","mode","type"],"—")))
    +"</td><td>"+esc(fmtDate(pick(p,["date","at","created"],"")))+"</td><td>"+pill(pick(p,["status"],"Received"))
    +'</td><td class="num"><span class="strong" style="color:'+(p.direction==="Out"?"var(--red)":"var(--green)")+'">'+(p.direction==="Out"?"− ":"")+money(pick(p,["amount","value"],0))+"</span></td></tr>"}).join(""),
  "No payments recorded.")}
function invoicesTable(list){
 return tbl(["Invoice","Vendor","Order","Milestone","Due","Status","#Amount",""],
  arr(list).map(function(i){
   return "<tr><td><span class='strong'>"+esc(str(pick(i,["id"],"INV")))+"</span></td><td>"+esc(str(pick(i,["vendor","supplier"],"—")))
    +"</td><td>"+esc(str(pick(i,["orderId","order"],"—")))+"</td><td>"+esc(str(pick(i,["milestone","stage","description"],"—")))
    +"</td><td>"+esc(fmtDate(pick(i,["due","dueDate"],"")))+"</td><td>"+pill(pick(i,["status"],"Draft"))
    +'</td><td class="num"><span class="strong">'+vMoney(pick(i,["amount","total"],0),i.currency||"GBP")+"</span>"+(i.fxLocked?'<br><span class="muted small">FX locked £1='+esc(str(i.currency))+" "+esc(str(i.fxLocked))+" · "+money(i.amountGbp)+"</span>":'<br><span class="muted small">≈ '+money(num(i.amount)/vendorFxRate(i.currency||"GBP"))+"</span>")+"</td>"
    +'<td><button class="btn outline sm" data-act="invoice-next" data-id="'+esc(i.id)+'">Advance Status →</button></td></tr>'}).join(""),
  "No vendor invoices.")}
function vFinance(){
 var received=S.payments.length?sum(S.payments.filter(function(p){return p.direction!=="Out"&&p.status!=="Awaiting Payment"}),function(p){return pick(p,["amount","value"],0)}):sum(S.orders,function(o){return o.paid});
 var bbAwait=arr(S.buybacks).filter(function(b){return b.receiptStatus==="Awaiting Payment"});
 var bbClosed=arr(S.buybacks).filter(function(b){return b.status==="Closed"});
 var outstanding=sum(S.orders,balance);
 var payableMap=payablesByCurrency();var payable=Object.keys(payableMap).reduce(function(a,k){return a+payableMap[k]/vendorFxRate(k)},0);
 var payableLabel=Object.keys(payableMap).map(function(k){return vMoney(payableMap[k],k)}).join(" + ")||"—";
 var h=pageHead("Finance","Customer ledger, vendor ledger, milestone invoices and order profitability");
 h+='<div class="kpis">'
  +kpi("Received",money(received),"customer payments","green")
  +kpi("Outstanding",money(outstanding),"customer balance due",outstanding?"red":"green")
  +kpi("Vendor Payable",payableLabel,"≈ "+money(payable)+" GBP · unpaid vendor invoices","gold")
  +kpi("Revenue",money(sum(S.orders,function(o){return o.price})),"order value")
  +kpi("Est. Profit",money(sum(S.orders,function(o){return num(o.price)-num(o.estCost)})),"price − est. cost","gold")
  +kpi("Buyback Receivable",money(sum(bbAwait,function(b){return b.resaleValue})),bbAwait.length+" payment due from vendor",bbAwait.length?"red":"green")
  +kpi("Buyback Profit (closed)",money(sum(bbClosed,function(b){return b.profitLoss})),bbClosed.length+" closed records","green")+"</div>";
 h+='<div class="card"><h3>Milestone Payments — 30 / 40 / 30</h3><p class="small" style="margin:0">Vendor/manufacturer invoices are raised against milestones: <b>30%</b> on order confirmation, <b>40%</b> on CAD approval / casting, <b>30%</b> on QC pass before dispatch. '
  +"Invoice approval states: Draft → Submitted → Approved → Paid (use “Advance Status”). No milestone is paid before its stage evidence exists.</p></div>";
 h+="<h2 style='margin-bottom:10px'>Finance Ledger — customer payment, buyback payout (out), buyback receivable</h2>"+paymentsTable(S.payments);
 h+="<h2 style='margin:18px 0 10px'>Vendor Receivable — buyback resale/melt payment due</h2>";
 h+=tbl(["Record","Vendor (Buyer/Refiner)","Mode","#Agreed Value","#Expected P/L","Status"],bbAwait.map(function(b){
   return "<tr><td><span class='strong'>"+esc(b.id)+"</span></td><td>"+esc(str(b.resaleParty||"—"))+"</td><td>"+pill(b.resaleMode)+'</td><td class="num"><b>'+money(b.resaleValue)+'</td><td class="num">'+money(b.profitLoss)+"</td><td>"+pill("Awaiting Payment")+"</td></tr>"}).join(""),
  "No buyback receivable — all payments received. ✓");
 h+="<h2 style='margin:18px 0 10px'>Vendor Invoices (ledger)</h2>"+invoicesTable(S.invoices);
 h+="<h2 style='margin:18px 0 10px'>Vendor Ledger — total work / paid / balance</h2>";
 h+=tbl(["Vendor","Category","#Invoices","#Total Work","#Paid","#Balance","Advance / Milestones","Quality / Time"],
  S.vendors.map(function(v){
   var invs=S.invoices.filter(function(i){return str(i.vendor)===str(v.name)});
   var total=sum(invs,function(i){return i.amount});
   var paid=sum(invs.filter(function(i){return /paid/i.test(str(i.status))}),function(i){return i.amount});
   var adv=sum(invs.filter(function(i){return /advance|30%/i.test(str(i.milestone||""))}),function(i){return i.amount});
   return "<tr><td><span class='strong'>"+esc(str(v.name))+"</span><br><span class='muted'>"+esc(str(v.country||"India"))+" · "+esc(str(v.currency||"INR"))+"</span></td><td>"+pill(v.category)+'</td><td class="num">'+invs.length+'</td><td class="num">'+vMoney(total,v.currency||"INR")+'</td><td class="num">'+vMoney(paid,v.currency||"INR")+'</td><td class="num"><span class="strong">'+vMoney(total-paid,v.currency||"INR")+'</span><br><span class="muted small">≈ '+money((total-paid)/vendorFxRate(v.currency||"INR"))+'</span></td><td>'+vMoney(adv,v.currency||"INR")+' advance<br><span class="muted">'+esc(str(v.terms||"30/40/30"))+'</span></td><td>'+esc(str(v.score||"—"))+" score · "+esc(str(v.turnaround||""))+"</td></tr>"}).join(""),
  "No vendors yet.");
 h+="<h2 style='margin:18px 0 10px'>Order Cost Sheet — net profit (admin only)</h2>";
 h+=tbl(["Order","Model","#Price","#Net Revenue","#Total Cost","#Net Profit","#Margin"],
  S.orders.map(function(o){var c=o.costing||{};
   return '<tr class="click" data-act="open-order" data-id="'+esc(o.id)+'"><td><span class="strong">'+esc(o.id)+"</span><br><span class='muted'>"+esc(str(o.customer))+"</span></td><td>"+pill("Model "+str(c.routeModel||"A"))
    +'</td><td class="num">'+money(o.price)+'</td><td class="num">'+money(c.netRevenue)+'</td><td class="num">'+(c.quotePending?"Pending quote":money(c.totalCost))
    +'</td><td class="num"><span class="strong" style="color:'+(c.loss?"var(--red)":"var(--green)")+'">'+(c.quotePending?"Pending quote":money(c.netProfit))+'</span></td><td class="num">'+(c.quotePending?pill("Pending"):pill(c.marginPct+"%"))+(c.lowMargin?"<br>"+pill("Margin <30%"):"")+"</td></tr>"}).join(""),
  "No orders yet.");
 return h}
var SHIPPING_COURIERS=["DHL","FedEx","UPS"];
var TRACKING_STEPS=["Packed","Shipped","In Transit","Customs","Out for Delivery","Delivered"];
var TRACKING_STATUSES=TRACKING_STEPS.concat(["Delay"]);
function trackingStatusOf(s){
 var t=str(s&&s.trackingStatus);
 if(TRACKING_STATUSES.indexOf(t)>-1)return t;
 if(/deliver/i.test(str(s&&s.status)))return "Delivered";
 if(/dispatch|ship|transit/i.test(str(s&&s.status)))return "Shipped";
 return "Packed"}
function trackingStepsHtml(s){
 var cur=trackingStatusOf(s);var idx=TRACKING_STEPS.indexOf(cur);
 if(cur==="Delay")idx=TRACKING_STEPS.indexOf(str(s.previousTrackingStatus)); if(idx<0)idx=1;
 return '<div class="miles" style="margin:8px 0">'+TRACKING_STEPS.map(function(step,i){
   return '<div class="mile '+(i<idx?"done":i===idx?"now":"")+'"><span class="tick">'+(i<idx?"✓":i===idx?"◆":"○")+"</span>"+esc(step)+"</div>"}).join("")+"</div>"
  +(cur==="Delay"?'<div class="alert red" style="margin:6px 0"><span>⚠</span><span><b>Delay:</b> '+esc(str(s.delayReason||"Courier delay — follow up with the carrier."))+"</span></div>":"")}
function shipCourierOf(s){
 var courier=str(pick(s,["courier","carrier"],"DHL"));
 if(/^dhl/i.test(courier))return "DHL";
 if(/^fedex/i.test(courier))return "FedEx";
 if(/^ups/i.test(courier))return "UPS";
 return "DHL"}
function shipTrackingUrl(courier,number){
 number=str(number||"").trim(); if(!number||number.indexOf("*")>-1)return "";
 var n=encodeURIComponent(number);
 if(courier==="DHL")return "https://www.dhl.com/en/express/tracking.html?AWB="+n;
 if(courier==="FedEx")return "https://www.fedex.com/fedextrack/?trknbr="+n;
 if(courier==="UPS")return "https://www.ups.com/track?tracknum="+n;
 return ""}
function shipAfterShipUrl(courier,number){
 number=str(number||"").trim(); if(!number||number.indexOf("*")>-1)return "";
 var slug={DHL:"dhl",FedEx:"fedex",UPS:"ups"}[courier];
 return slug?"https://www.aftership.com/track/"+slug+"/"+encodeURIComponent(number):""}
function refreshShipLink(id){
 var c=document.getElementById("ship-courier-"+id),t=document.getElementById("ship-tracking-"+id);
 var link=document.getElementById("ship-link-"+id),after=document.getElementById("ship-aftership-"+id),note=document.getElementById("ship-link-note-"+id);
 if(!c||!t)return;
 var url=shipTrackingUrl(c.value,t.value),afterUrl=shipAfterShipUrl(c.value,t.value);
 if(link){link.href=url||"#";link.textContent=url?"Track Parcel ↗":"Tracking link will appear here";link.style.opacity=url?"1":".55"}
 if(after){after.href=afterUrl||"#";after.style.display=afterUrl?"":"none"}
 if(note)note.textContent=url?"Tracking link ready automatically — no separate save needed before the next step.":"Enter the tracking number and the tracking link will appear automatically."}
function shipmentDispatched(s){
 return !!(s&&(s.dispatchedAt||s.status==="Dispatched"||s.status==="Delivered"||["Shipped","In Transit","Customs","Out for Delivery","Delivered"].indexOf(trackingStatusOf(s))>-1))}
function shipmentGate(s,ord){
 ord=ord||{};var cl=(s&&s.checklist)||{},route=arr(ord.routeDetailed);
 function routeDone(name){var r=route.filter(function(x){return x.name===name})[0];
  return r?r.status==="Completed"||r.status==="Skipped":num(ord.stage)>=5}
 var productionNames=["CAD","Stone Procurement","Metal Procurement","Casting","Pre-Setting Inspection","Setting","Finishing","Polishing","Plating"];
 var production=productionNames.map(function(name){return {label:name,done:routeDone(name)}});
 var qcRecord=arr(S.qc).filter(function(q){return q.orderId===ord.id})[0];
 var qcApproved=!!cl.qcPassed||!!(qcRecord&&/Approved|Passed/.test(str(qcRecord.result||qcRecord.status)));
 var qc=[{label:"Final QC",done:routeDone("Final QC")},{label:"QC Approved",done:qcApproved}];
 var certOption=str(ord.certificateOption||ord.cert||"");
 var giftNeeded=!!((ord.gift&&ord.gift!=="No Gift")||(ord.personalisation&&ord.personalisation.giftWrap));
 var dispatch=[
  {label:"Certification",done:routeDone("Certification")||!!cl.certificationDone||!!cl.certificateIncluded||/No Certificate/i.test(certOption),key:"certificationDone"},
  {label:"Photography",done:routeDone("Photography")||!!cl.photographyDone,key:"photographyDone"},
  {label:"Packaging",done:routeDone("Packaging")||!!cl.packagingSealed,key:"packagingSealed"},
  {label:"Address confirmed",done:!!cl.addressVerified,key:"addressVerified"},
  {label:"Invoice included",done:!!cl.invoiceIncluded,key:"invoiceIncluded"},
  {label:"Hallmark checked",done:!!cl.hallmarkChecked,key:"hallmarkChecked"},
  {label:"Warranty card",done:!!cl.warrantyCard,key:"warrantyCard"}];
 if(giftNeeded)dispatch.push({label:"Gift pack + message",done:!!cl.giftPack,key:"giftPack"});
 var hallmarkBlocked=arr(S.hallmarks).some(function(h){return h.orderId===ord.id&&h.required&&h.status!=="Hallmarked"});
 if(hallmarkBlocked)dispatch.push({label:"Required hallmark complete",done:false});
 var groups=[{title:"Production",items:production},{title:"QC",items:qc},{title:"Dispatch Checklist",items:dispatch}];
 groups.forEach(function(g){g.done=g.items.filter(function(x){return x.done}).length;g.total=g.items.length;g.complete=g.done===g.total});
 var done=groups.reduce(function(n,g){return n+g.done},0),total=groups.reduce(function(n,g){return n+g.total},0);
 return {groups:groups,done:done,total:total,complete:done===total,
  missing:groups.reduce(function(out,g){return out.concat(g.items.filter(function(x){return !x.done}).map(function(x){return x.label}))},[])};
}
function gateGroupHtml(g,s){
 return '<div class="gate-group"><h4>'+esc(g.title)+' · '+g.done+'/'+g.total+(g.complete?' ✓':'')+'</h4>'
  +'<div class="gate-bar"><i style="width:'+Math.round(g.done/g.total*100)+'%"></i></div>'
  +(g.title==="Dispatch Checklist"&&s
    ?'<div class="gate-checks">'+g.items.map(function(item){
       return item.key?'<button class="btn outline sm" data-act="shipment-checklist" data-id="'+esc(s.id)+'" data-item="'+item.key+'">'+(item.done?"✓":"○")+" "+esc(item.label)+'</button>'
        :'<div class="small"><span class="'+(item.done?"done":"pending")+'">'+(item.done?"✓":"○")+'</span> '+esc(item.label)+'</div>'}).join("")+'</div>'
    :'<ul class="gate-list">'+g.items.map(function(item){
       return '<li><span class="'+(item.done?"done":"pending")+'">'+(item.done?"✓":"○")+'</span> '+esc(item.label)+'</li>'}).join("")+'</ul>')
  +'</div>'}
function shipmentChecklistHtml(s,ord){
 var gate=shipmentGate(s,ord),bal=num(ord&&ord.balance);
 var action="";
 if(s&&gate.complete){
  if(bal>0&&currentRole!=="Super Admin")
   action='<div class="alert red" style="margin-top:14px"><span>⚠</span><span><b>Balance pending: '+money(bal)+'.</b> Collect payment before dispatch.</span></div>';
  else action='<div class="ship-actions"><button class="btn next-action" data-act="shipment-next" data-id="'+esc(s.id)+'" data-status="Shipped" data-override="'+(bal>0?"1":"")+'">'
   +(bal>0?"✓ Dispatch Anyway — Admin Override":"✓ Dispatch")+'</button></div>'
   +'<p class="ship-link-note">Courier, tracking number and status options will appear after dispatch.</p>';
 }else if(s){
  action='<p class="ship-link-note" style="margin-top:12px"><b>Checklist progress only.</b> Complete production, QC and the dispatch checklist to unlock Dispatch. Courier and tracking appear after dispatch.</p>';
 }else{
  action='<p class="ship-link-note" style="margin-top:12px"><b>Checklist progress only.</b> Shipping options will appear after production, QC and the dispatch checklist are complete and the parcel is dispatched.</p>';
 }
 return '<div class="stage-line"><b>Checklist Progress · '+gate.done+'/'+gate.total+'</b>'+pill(gate.complete?"Ready to Dispatch":"Checklist Pending")+'</div>'
  +'<div class="gate-groups">'+gate.groups.map(function(g){return gateGroupHtml(g,s)}).join("")+'</div>'+action}
function shipmentNextStep(s,ord){
 var cur=trackingStatusOf(s);
 if(cur==="Delivered")return {label:"✓ Delivered",status:"",done:true};
 if(cur==="Delay"){
  var back=TRACKING_STEPS.indexOf(str(s.previousTrackingStatus))>-1&&str(s.previousTrackingStatus)!=="Packed"?str(s.previousTrackingStatus):"Shipped";
  return {label:"✓ Delay Cleared — Back to "+back,status:back}}
 if(!str(s.trackingNumber||""))return {label:"✓ Save Courier + Tracking",status:"",saveTracking:true};
 var idx=TRACKING_STEPS.indexOf(cur),next=TRACKING_STEPS[idx+1]||"Delivered";
 return {label:"✓ Mark "+next,status:next}}
function shipmentCardHtml(s){
 var ord=byId(S.orders,s.orderId)||{},cl=s.checklist||{},cur=trackingStatusOf(s);
 var customer=str(pick(s,["customer"],""))||str(ord.customer||ord.customerName||"Customer");
 var destination=str(pick(s,["destination","country","address"],""))||str(ord.country||"");
 var head='<div class="ship-head"><div><h3>'+esc(str(s.orderId||s.id))+' · '+esc(customer)+'</h3><p>'
  +esc(destination||"Destination not set")+' · '+esc(str(s.id))+'</p></div>';
 if(!shipmentDispatched(s)){
  var gate=shipmentGate(s,ord);
  return '<section class="card ship-card">'+head+pill(gate.complete?"Ready to Dispatch":"Checklist Pending")+'</div>'
   +shipmentChecklistHtml(s,ord)+'</section>'}
 var next=shipmentNextStep(s,ord),courier=shipCourierOf(s),number=str(s.trackingNumber||"");
 var link=shipTrackingUrl(courier,number),afterShipLink=shipAfterShipUrl(courier,number),eta=str(s.eta||"").slice(0,10);
 var checks=[["addressVerified","Address confirmed"],["certificateIncluded","DETARA Assurance Certificate softcopy sent (optional)"],["invoiceIncluded","Invoice included"],["packagingSealed","Packaging sealed"],["hallmarkChecked","Hallmark checked"],["giftPack","Gift pack + message"],["warrantyCard","Warranty card"]];
 return '<section class="card ship-card">'+head.replace('</p></div>','</p></div>')+pill(cur)+'</div>'
  +'<div class="ship-steps">'+trackingStepsHtml(s)+'</div>'
  +'<div class="ship-main">'
  +'<div class="field"><label>Courier</label><select id="ship-courier-'+esc(s.id)+'" data-change="ship-tracking" data-id="'+esc(s.id)+'">'+opts(SHIPPING_COURIERS,courier)+'</select></div>'
  +'<div class="field"><label>Tracking Number</label><input id="ship-tracking-'+esc(s.id)+'" data-ship-tracking="'+esc(s.id)+'" value="'+esc(number)+'" placeholder="Enter tracking number" autocomplete="off"></div>'
  +'</div>'
  +'<div class="ship-track-row"><a id="ship-link-'+esc(s.id)+'" class="btn outline" data-act="ship-track-open" data-id="'+esc(s.id)+'" href="'+esc(link||"#")+'" target="_blank" rel="noopener" style="opacity:'+(link?"1":".55")+'">'+(link?"Track Parcel ↗":"Tracking link will appear here")+'</a>'
  +'<span id="ship-link-note-'+esc(s.id)+'" class="ship-link-note">'+(link?"Tracking link ready automatically.":"Enter the tracking number and the tracking link will appear automatically.")+'</span></div>'
  +'<div class="ship-actions">'
  +(next.done?'<button class="btn next-action" disabled>'+esc(next.label)+'</button>'
    :next.saveTracking?'<button class="btn next-action" data-act="shipment-tracking-save" data-id="'+esc(s.id)+'">'+esc(next.label)+'</button>'
    :'<button class="btn next-action" data-act="shipment-next" data-id="'+esc(s.id)+'" data-status="'+esc(next.status)+'">'+esc(next.label)+'</button>')
  +(cur!=="Delivered"&&cur!=="Delay"?'<button class="btn danger ship-delay" data-act="shipment-delay" data-id="'+esc(s.id)+'">⚠ Mark Delay</button>':"")
  +'</div>'
  +'<details class="fold ship-more"><summary>More details</summary><div class="fold-body">'
  +'<div class="ship-more-grid">'
  +'<div class="field"><label>ETA</label><input id="ship-eta-'+esc(s.id)+'" type="date" value="'+esc(eta)+'"></div>'
  +'<div class="field"><label>Manual Tracking Status</label><select id="ship-status-'+esc(s.id)+'">'+opts(TRACKING_STATUSES,cur)+'</select></div>'
  +'<div class="field"><label>Delay Reason (optional)</label><input id="ship-delay-'+esc(s.id)+'" value="'+esc(str(s.delayReason||""))+'" placeholder="e.g. Customs hold in Norway"></div>'
  +'</div>'
  +'<div class="btnrow" style="margin-top:12px"><button class="btn outline" data-act="shipment-tracking-save" data-id="'+esc(s.id)+'">Save Tracking</button>'
  +'<button class="btn outline" data-act="shipment-tracking-status" data-id="'+esc(s.id)+'">Update Status</button>'
  +'<a id="ship-aftership-'+esc(s.id)+'" class="btn outline" href="'+esc(afterShipLink||"#")+'" target="_blank" rel="noopener" style="display:'+(afterShipLink?"":"none")+'">AfterShip Link</a></div>'
  +'<div class="small muted" style="margin-top:8px">Use Manual Tracking Status only to skip a step. Manual update until AfterShip API is connected.</div>'
  +'<div class="ship-checks">'+checks.map(function(item){
      return '<button class="btn outline sm" data-act="shipment-checklist" data-id="'+esc(s.id)+'" data-item="'+item[0]+'">'+(cl[item[0]]?"✓":"○")+" "+item[1]+'</button>'}).join("")+'</div>'
  +'</div></details></section>'}
function preparingOrderCardHtml(ord){
 var gate=shipmentGate(null,ord);
 return '<section class="card ship-card"><div class="ship-head"><div><h3>'+esc(ord.id)+' · '+esc(str(ord.customer||ord.customerName||"Customer"))+'</h3><p>'
  +esc(str(ord.country||""))+' · '+esc(stageName(ord))+'</p></div>'+pill(gate.complete?"Ready to Dispatch":"Checklist Pending")+'</div>'
  +shipmentChecklistHtml(null,ord)+'</section>'}
function shipmentsTable(list){
 var sorted=arr(list).slice().sort(function(a,b){
  function rank(s){var cur=trackingStatusOf(s),ord=byId(S.orders,s.orderId)||{};
   if(cur==="Delay")return 0;
   if(shipmentDispatched(s)&&cur!=="Delivered")return 1;
   if(!shipmentDispatched(s)&&shipmentGate(s,ord).complete)return 2;
   if(!shipmentDispatched(s))return 3;
   return 4}
  return rank(a)-rank(b)});
 if(!sorted.length)return '<div class="card"><div class="empty">No shipments yet.</div></div>';
 return sorted.map(shipmentCardHtml).join("")}
function vShipping(){
 var h=pageHead("Shipping","Complete production, QC and dispatch checklist first. Courier and tracking appear after dispatch.");
 var preparing=arr(S.orders).filter(function(o){return num(o.stage)>=4&&num(o.stage)<6&&!arr(S.shipments).some(function(s){return s.orderId===o.id})});
 var checklistPending=arr(S.shipments).filter(function(s){return !shipmentDispatched(s)&&!shipmentGate(s,byId(S.orders,s.orderId)||{}).complete}).length+preparing.length;
 var ready=arr(S.shipments).filter(function(s){return !shipmentDispatched(s)&&shipmentGate(s,byId(S.orders,s.orderId)||{}).complete}).length;
 var inTransit=arr(S.shipments).filter(function(s){return shipmentDispatched(s)&&["Shipped","In Transit","Customs","Out for Delivery","Delay"].indexOf(trackingStatusOf(s))>-1}).length;
 var delivered=arr(S.shipments).filter(function(s){return trackingStatusOf(s)==="Delivered"}).length;
 var delays=arr(S.shipments).filter(function(s){return trackingStatusOf(s)==="Delay"||s.delayed});
 h+='<div class="kpis">'+kpi("Checklist Pending",checklistPending,"production · QC · dispatch","gold")
  +kpi("Ready to Dispatch",ready,"checklist complete","green")
  +kpi("In Transit",inTransit,"courier + tracking active","gold")
  +kpi("Shipping Delays",delays.length,delays.length?"follow up today":"no delays",delays.length?"red":"green")
  +kpi("Delivered",delivered,"","green")+"</div>";
 if(delays.length)h+='<div class="alert red"><span>⚠</span><span><b>'+delays.length+' delayed parcel'+(delays.length===1?"":"s")+'</b> — delayed shipments are shown first below.</span></div>';
 h+=shipmentsTable(arr(S.shipments));
 if(preparing.length)h+='<h2 style="margin:20px 0 10px">Preparing — Checklist Progress</h2>'+preparing.map(preparingOrderCardHtml).join("");
 h+='<details class="fold"><summary>How shipping works</summary><div class="fold-body"><p class="muted" style="margin:0">'
  +'Before dispatch, only <b>Production, QC and Dispatch Checklist</b> progress is shown. '
  +'When the checklist is complete, tap <b>Dispatch</b>. Courier, tracking number, automatic tracking link and status steps appear after dispatch. '
  +'<b>Mark Delay</b> is one tap after dispatch; when the parcel moves again, tap <b>Delay Cleared</b>. '
  +'The DETARA Assurance Certificate tick is optional and never blocks dispatch. AfterShip-ready tracking will update automatically after the API is connected.</p></div></details>';
 return h}
var MILESTONES=["Confirmed","Design","Approved","Materials","Production","QC","Dispatch","Delivered"];
function milestoneIndex(o){
 if(isDelivered(o))return 7;
 var n=low(stageName(o))+" "+low(orderStatus(o));
 if(/dispatch|ship|transit/.test(n))return 6;
 if(/qc|quality/.test(n))return 5;
 if(/casting|setting|polishing|production|manufactur/.test(n))return 4;
 if(/material|procure/.test(n))return 3;
 if(/approved|locked/.test(n))return 2;
 if(/cad|design/.test(n))return 1;
 var st=stages();var frac=st.length>1?num(o.stage)/(st.length-1):0;
 return Math.max(0,Math.min(7,Math.round(frac*7)))}
function vTracking(){
 var h=pageHead("Customer Tracking","Exactly what the customer sees — milestones only, no vendor or cost information");
 if(!S.orders.length)return h+'<div class="card"><div class="empty">No orders to track.</div></div>';
 if(!selTrack||!byId(S.orders,selTrack))selTrack=S.orders[0].id;
 var o=byId(S.orders,selTrack);var idx=milestoneIndex(o);
 if(currentRole!=="Customer")h+='<div class="toolbar"><div class="field" style="min-width:280px"><label>Select order (customer view)</label>'
  +'<select data-change="sel-track">'+S.orders.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===selTrack?" selected":"")+">"+esc(x.id)+" — "+esc(spec(x))+"</option>"}).join("")+"</select></div></div>";
 h+='<div class="card"><div class="serif" style="font-size:13px;letter-spacing:5px;color:var(--muted)">DETARA</div>'
  +'<h2 style="margin-top:6px">Your ring is '+esc(MILESTONES[idx]==="Delivered"?"delivered":("at: "+MILESTONES[idx]))+"</h2>"
  +'<p class="muted" style="margin:0">'+esc(spec(o))+" · "+esc(str(o.metal))+" · Size US "+esc(str(o.size))+" · Order "+esc(o.id)+"</p>"
  +'<div class="miles">'+MILESTONES.map(function(m,i){
     return '<div class="mile '+(i<idx?"done":i===idx?"now":"")+'"><span class="tick">'+(i<idx?"✓":i===idx?"◆":"○")+"</span>"+esc(m)+"</div>"}).join("")+"</div>"
  +'<div class="kv">'+kv("Estimated Delivery",esc(fmtDate(o.delivery)))
  +kv("Current Milestone",esc(MILESTONES[idx]))
  +kv("Balance Due",balance(o)?money(balance(o)):"Paid in full ✓")+"</div>"
  +(o.proposalDate?(function(){var dl=daysLeft(o.proposalDate);var r=proposalRisk(o);var msg=isDelivered(o)?"Delivered — ready for your proposal ✓":(r&&r.level==="red"?"We are prioritising your order for your proposal date":r&&r.level==="amber"?"Your proposal is near — your ring is being prioritised":"On track for your proposal date ✓");return '<p style="margin:10px 0 0"><b>Proposal Countdown:</b> '+(dl!==null&&dl>=0?"<b>"+dl+" day"+(dl===1?"":"s")+" to go</b> · ":"")+esc(fmtDate(o.proposalDate))+" — "+esc(msg)+"</p>"})():"")
  +(function(){var jj=arr(S.cadJobs).filter(function(x){return x.orderId===o.id})[0];if(!jj)return "";
     var ap=jj.approval||{};var st=ap.status==="Pending Customer Approval"?"⏳ Design approval pending — please check your approval link (email/WhatsApp)"
       :ap.status==="Approved by Customer"||/locked/i.test(str(jj.status))?"✓ Design approved — in production"
       :ap.status==="Change Requested"?"✎ Design change requested — a new revision is being prepared"
       :"Your design is being prepared — the approval link will arrive when it is ready";
     return '<p style="margin:10px 0 0"><b>Design:</b> '+esc(st)+"</p>"})()
  +(function(){var rc=arr(S.returns).filter(function(r){return r.orderId===o.id})[0];
     var tc=arr(S.afterSales).filter(function(t){return t.orderId===o.id})[0];
     var out="";
     if(rc)out+='<p style="margin:10px 0 0"><b>'+esc(rc.type)+' status:</b> '+esc(str(rc.customerStatus||rc.status))+"</p>";
     if(tc)out+='<p style="margin:10px 0 0"><b>'+esc(tc.type)+' status:</b> '+esc(str(tc.customerStatus||tc.status))+"</p>";
     return out})()
  +(arr(o.routePhotos).length?'<p style="margin:10px 0 4px"><b>Latest workshop photo</b> — '+esc(str(arr(o.routePhotos)[0].step||"in production"))+'</p><img src="'+esc(str(arr(o.routePhotos)[0].src))+'" alt="Your jewellery in production" style="width:100%;max-height:300px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">':"")
  +(function(){var sh=arr(S.shipments).filter(function(x){return x.orderId===o.id})[0];
     if(!sh||!shipmentDispatched(sh))return '<p style="margin:14px 0 0"><b>Parcel Tracking:</b> Your jewellery is being prepared and checked. Courier and tracking details will appear here after dispatch.</p>';
     var tStatus=trackingStatusOf(sh);var link=str(sh.trackingLink||"");
     return '<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"><h3 style="margin:0 0 6px">Parcel Tracking</h3>'
      +'<p style="margin:0"><b>'+esc(tStatus)+'</b> · '+esc(str(sh.courier||sh.carrier||"Courier"))
      +(sh.trackingNumber?' · Tracking number <b>'+esc(str(sh.trackingNumber))+"</b>":" · Tracking number will appear after dispatch")
      +(sh.eta?' · Estimated delivery <b>'+esc(fmtDate(sh.eta))+"</b>":"")+"</p>"
      +trackingStepsHtml(sh)
      +(link?'<div class="btnrow"><a class="btn" href="'+esc(link)+'" target="_blank" rel="noopener">Track Your Parcel</a></div>':"")
      +"</div>"})()
  +'<p class="muted" style="margin:0">We will notify you at every milestone. Vendor names, internal stages and costs are never shown to customers.</p></div>';
 return h}
function vReports(){
 var h=pageHead("Reports","Profitability, vendor performance, delays and exports",
  '<button class="btn outline" data-act="export-kind" data-id="products">⬇ Products</button><button class="btn outline" data-act="export-kind" data-id="customers">⬇ Customers</button><button class="btn outline" data-act="export-kind" data-id="profit">⬇ Profit Report</button><button class="btn" data-act="export-kind" data-id="orders">⬇ Export Orders CSV</button>');
 h+="<h2 style='margin-bottom:10px'>Profitability by Order</h2>";
 var sorted=S.orders.slice().sort(function(a,b){return (num(b.price)-num(b.estCost))-(num(a.price)-num(a.estCost))});
 h+=tbl(["Order","Source","Country","#Price","#Est. Cost","#Actual Cost","#Profit","#Margin"],
  sorted.map(function(o){var cost=num(o.actCost)||num(o.estCost);var profit=num(o.price)-cost;
   return "<tr><td><span class='strong'>"+esc(o.id)+"</span></td><td>"+pill(o.source)+"</td><td>"+esc(str(o.country))
    +'</td><td class="num">'+money(o.price)+'</td><td class="num">'+money(o.estCost)+'</td><td class="num">'+(o.actCost?money(o.actCost):"—")
    +'</td><td class="num"><span class="strong">'+money(profit)+'</span></td><td class="num">'+(num(o.price)?Math.round(profit/num(o.price)*100)+"%":"—")+"</td></tr>"}).join(""),
  "No orders yet.");
 h+="<h2 style='margin:18px 0 10px'>Buyback Profit / Loss</h2>";
 h+=tbl(["Record","Customer","Vendor","#Paid to Customer","#Received","#Profit/Loss","Status"],arr(S.buybacks).map(function(b){
   return "<tr><td><span class='strong'>"+esc(b.id)+"</span></td><td>"+esc(str(b.customerName))+"</td><td>"+esc(str(b.resaleParty||"—"))
    +'</td><td class="num">'+money(b.total)+'</td><td class="num">'+(b.receivedAmount!=null?money(b.receivedAmount):"—")
    +'</td><td class="num"><span class="strong" style="color:'+(num(b.profitLoss)<0?"var(--red)":"var(--green)")+'">'+(b.profitLoss!=null?money(b.profitLoss):"—")+"</span></td><td>"+pill(b.status)+"</td></tr>"}).join(""),
  "No buyback records yet.");
 h+="<h2 style='margin:18px 0 10px'>Product Margin Ranking (admin only)</h2>";
 var ranked=S.products.slice().sort(function(a,b){return num(b.marginPct)-num(a.marginPct)});
 function marginRows(list){return list.map(function(p){
   return '<tr class="click" data-act="open-product" data-id="'+esc(p.id)+'"><td><span class="strong">'+esc(p.name)+'</span><br><span class="muted">'+esc(p.sku)+" · "+esc(p.category)+'</span></td><td class="num">'+money(p.fromPrice)+'</td><td class="num">'+money(p.bom?p.bom.totalCost:0)+'</td><td class="num"><span class="strong" style="color:'+(p.lowMargin?"var(--red)":"var(--green)")+'">'+money(p.grossProfit)+'</span></td><td class="num">'+pill(p.marginPct+"%")+(p.lowMargin?" "+pill("Margin <30%"):"")+"</td></tr>"}).join("")}
 h+="<h3>Best Margin Products</h3>"+tbl(["Product","#Selling (from)","#Cost","#Gross Profit","#Margin"],marginRows(ranked.slice(0,10)),"No products.");
 h+="<h3>Worst Margin Products</h3>"+tbl(["Product","#Selling (from)","#Cost","#Gross Profit","#Margin"],marginRows(ranked.slice(-10).reverse()),"No products.");
 h+='<p class="muted">'+S.products.filter(function(p){return p.lowMargin}).length+' of '+S.products.length+' products are below the 30% gross-margin floor (red alert).</p>';
 h+='<div class="grid2"><div class="card"><h3>Revenue by Source</h3>'
  +bars(groupCount(S.orders,function(o){return str(o.source)}).map(function(p){return [p[0]+" ("+p[1]+")",sum(S.orders.filter(function(o){return str(o.source)===p[0]}),function(o){return o.price})]}))
  +'<p class="muted">Bar length = order value in £.</p></div>'
  +'<div class="card"><h3>Revenue by Country</h3>'
  +bars(groupCount(S.orders,function(o){return str(o.country)}).map(function(p){return [p[0]+" ("+p[1]+")",sum(S.orders.filter(function(o){return str(o.country)===p[0]}),function(o){return o.price})]}),"dark")
  +'<p class="muted">Bar length = order value in £.</p></div></div>';
 h+="<h2 style='margin-bottom:10px'>Vendor Performance</h2>";
 h+=tbl(["Vendor","Category","#Score","#Jobs","#Rejections","#Route Cost"],
  S.vendors.map(function(v){
   var jobs=vendorJobs(str(v.name));
   return "<tr><td><span class='strong'>"+esc(str(v.name))+"</span></td><td>"+pill(v.category)
    +'</td><td class="num">'+esc(str(pick(v,["score","rating"],"—")))+'</td><td class="num">'+esc(str(pick(v,["jobs"],jobs.length)))
    +'</td><td class="num">'+esc(str(pick(v,["rejections"],0)))
    +'</td><td class="num">'+money(sum(jobs,function(j){return j.route.cost}))+"</td></tr>"}).join(""),
  "No vendors yet.");
 h+="<h2 style='margin:18px 0 10px'>Stage Delays</h2>";
 var delays=[];
 S.orders.forEach(function(o){
  if(isOverdue(o))delays.push([o.id,"Delivery overdue since "+fmtDate(o.delivery),stageName(o)]);
  arr(o.route).forEach(function(r){if(r.due&&isPast(r.due)&&!/done|complete/i.test(str(r.status)))
   delays.push([o.id,str(r.name)+" stage due "+fmtDate(r.due)+" · "+str(r.vendor),str(r.status)])})});
 h+=tbl(["Order","Delay","Stage / Status"],
  delays.map(function(d){return '<tr class="click" data-act="open-order" data-id="'+esc(d[0])+'"><td><span class="strong">'+esc(d[0])+"</span></td><td>"+esc(d[1])+"</td><td>"+pill(d[2])+"</td></tr>"}).join(""),
  "No delays — everything is on schedule. ✓");
 return h}
function exportCsv(){
 var head=["Order","Customer","Country","Source","Setting","Shape","Origin","Carat","Metal","Size","Price GBP","Paid GBP","Balance GBP","Est Cost GBP","Actual Cost GBP","Status","Stage","Delivery","Salesperson"];
 function cell(v){var s=str(v);return /[",\\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
 var lines=[head.join(",")].concat(S.orders.map(function(o){
  return [o.id,o.customer,o.country,o.source,o.setting,o.shape,o.origin,o.carat,o.metal,o.size,o.price,o.paid,balance(o),o.estCost,o.actCost,orderStatus(o),stageName(o),o.delivery,o.salesperson].map(cell).join(",")}));
 var blob=new Blob([lines.join("\\n")],{type:"text/csv"});
 var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="detara-orders.csv";
 document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
 toast("Orders CSV downloaded ("+S.orders.length+" rows).")}
var BRACKETS=["≤0.49ct","0.50–0.69ct","0.70–0.99ct","1.00–1.49ct","1.50–1.99ct","2.00ct+"];
function rateVal(v){if(v&&typeof v==="object")return num(pick(v,["rate","price","value","usd"],0));return num(v)}
function vSettings(){
 var r=S.rate||{};var metals=r.metals||{};
 var h=pageHead("Settings / Rate Card","Decided pricing rules — edit rates and save; new orders price instantly from this card",
  '<button class="btn" data-act="save-rate">Save Rate Card</button>');
 h+='<div class="card"><h3>Access Matrix — Settings Profiles</h3><p class="muted">Rule: <b>Super Admin full edit.</b> Managers can edit only their own module. Auditor/Customer are view-only. Profit is visible only to Super Admin, Finance Manager and Auditor. Switch the profile above to test — current: <b>'+esc(currentRole)+'</b></p>'
  +tbl(["Profile","Edit Access","Profit","Rate Card"],ROLES.map(function(r){var e=EDIT[r]||[];return "<tr><td><span class='strong'>"+esc(r)+"</span></td><td>"+esc(e.indexOf("*")>-1?"FULL EDIT":e.length?e.join(", "):"View only")+"</td><td>"+(PROFIT_ROLES.indexOf(r)>-1?pill("Visible"):pill("Hidden"))+"</td><td>"+(r==="Super Admin"?pill("Edit"):pill("No edit"))+"</td></tr>"}).join(""))+'</div>';
 if(AUTH_USER&&AUTH_USER.role==="Super Admin"){
  var users=arr(S.users);
  h+='<div class="card"><h3>User Management</h3><p class="muted">Real logins with role-based access. Create a user, assign a profile, disable access or reset a temporary password. Vendor, Customer and Sales Partner users see only their own data. Link a Sales Executive / Sales Manager user to their salesperson record so their own commission dashboard shows on login.</p>'
   +tbl(["Name","Email","Profile","Status","Actions"],users.map(function(u){
     return "<tr><td><span class='strong'>"+esc(u.name)+"</span></td><td>"+esc(u.email)+"</td>"
     +'<td><select id="profile-'+esc(u.id)+'">'+opts(ROLES,u.role)+"</select> "
     +'<select id="linked-salesperson-'+esc(u.id)+'" aria-label="Linked salesperson"><option value="">No salesperson link</option>'+salespersonList().map(function(sp){return '<option value="'+esc(sp.id)+'"'+(u.linkedSalespersonId===sp.id?' selected':'')+'>'+esc(sp.name)+'</option>'}).join("")+'</select> '
     +'<button class="btn outline sm" data-act="user-profile" data-id="'+esc(u.id)+'">Assign</button></td>'
     +"<td>"+(u.disabled?pill("Disabled"):pill("Active"))+(u.mustChangePassword?' <span class="muted">temp password</span>':"")+"</td>"
     +'<td><div class="btnrow"><button class="btn outline sm" data-act="user-reset" data-id="'+esc(u.id)+'">Reset Password</button>'
     +'<button class="btn outline sm" data-act="user-toggle" data-next="'+(u.disabled?"enable":"disable")+'" data-id="'+esc(u.id)+'">'+(u.disabled?"Enable":"Disable")+"</button></div></td></tr>"}).join(""),"No users yet.")
   +'<h4 style="margin:16px 0 8px">Add User</h4><div class="formgrid">'
   +'<div class="field"><label>Name</label><input id="nu-name" placeholder="Full name"></div>'
   +'<div class="field"><label>Email</label><input id="nu-email" type="email" placeholder="name@company.com"></div>'
   +'<div class="field"><label>Temporary Password</label><input id="nu-password" type="text" placeholder="Min 8 characters"></div>'
   +'<div class="field"><label>Profile</label><select id="nu-role">'+opts(ROLES,"Customer Support")+"</select></div>"
   +'<div class="field"><label>Linked Vendor (Vendor profile only)</label><input id="nu-vendor" placeholder="Vendor name"></div>'
   +'<div class="field"><label>Linked Partner (Sales Partner profile only)</label><select id="nu-partner"><option value="">First partner (default)</option>'+activeList(S.partners).map(function(pt){return '<option value="'+esc(pt.id)+'">'+esc(pt.name)+' ('+esc(pt.code)+')</option>'}).join("")+'</select></div>'
   +'<div class="field"><label>Linked Salesperson (Sales Executive / Manager)</label><select id="nu-salesperson"><option value="">Match by email / name</option>'+salespersonList().map(function(sp){return '<option value="'+esc(sp.id)+'">'+esc(sp.name)+'</option>'}).join("")+'</select></div>'
   +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="user-create">Create User</button></div>'
   +'<h4 style="margin:22px 0 8px">Salespeople</h4><p class="muted">This is the master salesperson list. Add or edit a salesperson here — the same active list appears in the New Order, customer and consultation dropdowns. Inactive salespeople stay on old records but do not appear for new orders. Commission % is locked on each new order and calculated on the paid ex-VAT amount; it is included as a cost in order profit and reversed on returns.</p>'
   +tbl(["Salesperson","Email","Phone","Commission %","Monthly Target £","Status","Actions"],arr(S.salespeople).map(function(sp){
     return "<tr><td><input id='sp-name-"+esc(sp.id)+"' value='"+esc(sp.name)+"' aria-label='Salesperson name'></td>"
     +"<td><input id='sp-email-"+esc(sp.id)+"' type='email' value='"+esc(sp.email||"")+"' placeholder='name@company.com' aria-label='Salesperson email'></td>"
     +"<td><input id='sp-phone-"+esc(sp.id)+"' value='"+esc(sp.phone||"")+"' placeholder='+91 / +44 / +47' aria-label='Salesperson phone'></td>"
     +"<td><input id='sp-commission-"+esc(sp.id)+"' type='number' min='0' max='50' step='0.1' value='"+esc(num(sp.commissionPct))+"' aria-label='Commission percent'></td>"
     +"<td><input id='sp-target-"+esc(sp.id)+"' type='number' min='0' step='100' value='"+esc(num(sp.monthlyTarget))+"' aria-label='Monthly sales target'></td>"
     +"<td><select id='sp-active-"+esc(sp.id)+"'>"+opts(["Active","Inactive"],sp.active===false?"Inactive":"Active")+"</select></td>"
     +"<td><div class='btnrow'><button class='btn outline sm' data-act='salesperson-save' data-id='"+esc(sp.id)+"'>Save</button>"+recordAdminButtons("salesperson",sp.id,"Salesperson "+sp.name,sp.archived)+"</div></td></tr>"}).join(""),"No salespeople yet.")
   +'<h4 style="margin:16px 0 8px">Add Salesperson</h4><div class="formgrid">'
   +'<div class="field"><label>Name *</label><input id="sp-new-name" placeholder="Salesperson full name"></div>'
   +'<div class="field"><label>Email</label><input id="sp-new-email" type="email" placeholder="name@company.com"></div>'
   +'<div class="field"><label>Phone / WhatsApp</label><input id="sp-new-phone" placeholder="+91 / +44 / +47"></div>'
   +'<div class="field"><label>Commission % (of paid ex-VAT)</label><input id="sp-new-commission" type="number" min="0" max="50" step="0.1" value="0"></div>'
   +'<div class="field"><label>Monthly Sales Target (£)</label><input id="sp-new-target" type="number" min="0" step="100" value="0"></div>'
   +'<div class="field"><label>Status</label><select id="sp-new-active">'+opts(["Active","Inactive"],"Active")+'</select></div>'
   +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="salesperson-save" data-id="">+ Add Salesperson</button></div></div>';
 }
 h+='<div class="card"><h3>Change Password</h3><div class="formgrid">'
  +'<div class="field"><label>Current Password</label><input id="pw-current" type="password" autocomplete="current-password"></div>'
  +'<div class="field"><label>New Password</label><input id="pw-new" type="password" autocomplete="new-password" placeholder="Min 8 characters"></div>'
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="change-password">Change Password</button></div></div>';
 h+='<div class="card"><h3>Decided Pricing Notes</h3><ul class="small" style="margin:0;padding-left:18px;line-height:1.8">'
  +"<li><b>Rate card = selling price, margin inside.</b> Metal/diamond/melee rates already carry margin — no extra margin layer is added in code.</li>"
  +"<li><b>Norway VAT is backend-only.</b> Customer sees one final price; VAT/duty are never shown as separate lines (order Finance tab shows the VAT-inside portion for internal reference).</li>"
  +"<li><b>Size-weight:</b> +0.12g per 0.5 size above US 5 (editable below as size increment).</li>"
  +"<li><b>12 settings</b> in the catalogue, each with base weight + melee count/size.</li>"
  +"<li><b>Lab diamond rates</b> are RP (rate-card) USD/ct by carat bracket; natural rates are draft until confirmed.</li>"
  +"<li><b>BENAVI by DETARA</b> is the personalised silver/gifting category inside DETARA; DETARA itself stays fine diamond jewellery.</li></ul></div>";
 h+='<div class="card"><h3>Core Rates</h3><div class="formgrid">'
  +'<div class="field"><label>FX (USD per £1)</label><input type="number" step="0.01" min="0" id="rate-fx" value="'+esc(rateVal(r.fx)||1.35)+'"></div>'
  +'<div class="field"><label>Size Increment (g per 0.5 above US5)</label><input type="number" step="0.01" min="0" id="rate-sizeIncrement" value="'+esc(rateVal(r.sizeIncrement)||0.12)+'"></div>'
  +'<div class="field"><label>Melee Lab (USD/ct)</label><input type="number" step="1" min="0" id="rate-meleeLab" value="'+esc(rateVal(r.meleeLab))+'"></div>'
  +'<div class="field"><label>Melee Natural (USD/ct)</label><input type="number" step="1" min="0" id="rate-meleeNatural" value="'+esc(rateVal(r.meleeNatural))+'"></div>'
  +"</div></div>";
 h+='<div class="card"><h3>Metal Rates (USD / gram, selling price)</h3><div class="formgrid">'
  +Object.keys(metals).map(function(m,i){
    return '<div class="field"><label>'+esc(m)+'</label><input type="number" step="1" min="0" data-metal="'+esc(m)+'" id="rate-metal-'+i+'" value="'+esc(rateVal(metals[m]))+'"></div>'}).join("")
  +"</div></div>";
 function bracketCard(title,key){
  var vals=arr(r[key]);
  return '<div class="card"><h3>'+esc(title)+'</h3><div class="formgrid">'
   +BRACKETS.map(function(b,i){
     return '<div class="field"><label>'+esc(b)+' (USD/ct)</label><input type="number" step="1" min="0" id="rate-'+key+"-"+i+'" value="'+esc(rateVal(vals[i]))+'"></div>'}).join("")
   +"</div></div>"}
 h+='<div class="grid2">'+bracketCard("Lab-Grown Diamond — RP Rates","lab")+bracketCard("Natural Diamond — Draft Rates","natural")+"</div>";
 var inc=rateVal(r.sizeIncrement)||0.12;
 var settingNames=settingList().map(function(s){return s.name});
 var exampleName=settingNames[0]||"Classic Solitaire";
 var exampleBase=num(settingByName(exampleName).weight,3.2);
 var sizeRows="";
 for(var size=3;size<=10;size+=0.5){
  var extra=size<=5?0:(size-5)*2*inc;
  sizeRows+="<tr><td>US "+fmtN(size,1).replace(/\\.0$/,"")+'</td><td class="num">+'+fmtN(extra,2)+'g</td><td class="num">'+fmtN(exampleBase+extra,2)+"g</td></tr>"}
 h+='<div class="grid2"><div><h3 style="margin-bottom:10px">Size-Weight Table</h3>'
  +tbl(["Ring Size","#Extra Grams","#Example: "+exampleName],sizeRows)
  +'<p class="muted">Extra = max(0, size − 5) × 2 × '+esc(inc)+'g. Edit the size increment above and save to update pricing.</p></div>'
  +'<div><h3 style="margin-bottom:10px">Settings Catalogue ('+settingNames.length+")</h3>"
  +tbl(["Setting","#Base Weight","#Melee","#Melee mm"],
    settingNames.map(function(n){var s=settingByName(n);
     return "<tr><td><span class='strong'>"+esc(n)+'</span></td><td class="num">'+fmtN(s.weight,2)+'g</td><td class="num">'+esc(str(s.melee||0))+'</td><td class="num">'+(s.meleeMm?fmtN(s.meleeMm,1):"—")+"</td></tr>"}).join(""),
    "No settings loaded.")
  +'<p class="muted">BENAVI by DETARA products sit in their own silver/gifting category and do not use this diamond rate card.</p></div></div>';
 var cs=S.costingSettings||{};var prov=cs.provisions||{};
 h+='<div class="card"><h3>Manufacturing & Profit Control</h3>'
  +'<div class="alert amber"><span>🔒</span><span><b>Profit visibility: '+esc(str(cs.profitVisibility||"Admin only"))+'.</b> Vendor, staff and customer never see profit/cost/margin.</span></div>'
  +'<div class="formgrid">'
  +'<div class="field"><label>In-House Manufacturing (future)</label><select id="cs-inhouse">'+opts(["Off — third-party only","On"],cs.inHouseManufacturing?"On":"Off — third-party only")+'</select></div>'
  +'<div class="field"><label>Profit Visibility</label><select id="cs-visibility">'+opts(["Admin only","Admin + Finance"],cs.profitVisibility||"Admin only")+'</select></div>'
  +'<div class="field"><label>Gateway Fee %</label><input id="cs-gateway" type="number" step="0.1" value="'+num(cs.gatewayPct,2.9)+'"></div>'
  +'<div class="field"><label>Shipping + Insurance (£)</label><input id="cs-shipping" type="number" value="'+num(cs.shippingInsurance,45)+'"></div>'
  +'<div class="field"><label>Packaging (£)</label><input id="cs-packaging" type="number" value="'+num(cs.packaging,18)+'"></div>'
  +'<div class="field"><label>CAD Fee (£)</label><input id="cs-cad" type="number" value="'+num(cs.cadFee,35)+'"></div>'
  +'<div class="field"><label>Hallmark Fee (£)</label><input id="cs-hallmark" type="number" value="'+num(cs.hallmarkFee,25)+'"></div>'
  +'<div class="field"><label>Freight (£)</label><input id="cs-freight" type="number" value="'+num(cs.freight,38)+'"></div>'
  +'<div class="field"><label>Return Provision %</label><input id="cs-prov-return" type="number" step="0.1" value="'+num(prov.return,2)+'"></div>'
  +'<div class="field"><label>Remake Provision %</label><input id="cs-prov-remake" type="number" step="0.1" value="'+num(prov.remake,1.5)+'"></div>'
  +'<div class="field"><label>Resize Provision %</label><input id="cs-prov-resize" type="number" step="0.1" value="'+num(prov.resize,1)+'"></div>'
  +'<div class="field"><label>Warranty Provision %</label><input id="cs-prov-warranty" type="number" step="0.1" value="'+num(prov.warranty,1)+'"></div>'
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="costing-settings-save">Save Costing Settings</button>'
  +'<span class="muted">No own manufacturing now — Model A full-service or Model B split vendors per order.</span></div></div>';
 var vfx=(r.vendorFx)||{};
 h+='<div class="card"><h3>Vendor Currency & FX Rates</h3><p class="muted" style="margin-top:0">Manufacturers and diamond wholesalers are mostly in India — vendor quotes, invoices, paid and balance are in <b>INR (₹)</b> by default. Order profit stays in GBP: unpaid cost converts at the current rate below, paid invoices lock the payment-day rate forever.</p><div class="formgrid">'
  +[["INR","₹ per £1"],["USD","$ per £1"],["EUR","€ per £1"],["NOK","kr per £1"]].map(function(x){return '<div class="field"><label>'+x[0]+' ('+x[1]+')</label><input type="number" step="0.01" min="0" id="vfx-'+x[0]+'" value="'+esc(num(vfx[x[0]])||vendorFxRate(x[0]))+'"></div>'}).join("")
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="vendor-fx-save">Save Vendor FX Rates</button></div></div>';
 if(currentRole==="Super Admin"){
  var afterShip=(S.shippingSettings&&S.shippingSettings.aftership)||{};
  h+='<div class="card"><h3>AfterShip Tracking '+pill(afterShip.enabled?"Placeholder On":"Manual Mode")+'</h3>'
   +'<p class="muted">AfterShip-ready shipping is active in the ERP: courier dropdown, tracking number, automatic tracking link, Packed → Shipped → In Transit → Customs → Out for Delivery → Delivered steps, Delay alerts and customer tracking. '
   +'Until the API is connected, the team updates tracking status manually in Shipping.</p>'
   +'<div class="formgrid"><div class="field"><label>AfterShip API</label><select id="aftership-enabled">'+opts(["Off — Manual Status Updates","On — API Placeholder"],afterShip.enabled?"On — API Placeholder":"Off — Manual Status Updates")+"</select></div>"
   +'<div class="field"><label>AfterShip API Key (placeholder)</label><input id="aftership-api-key" type="password" autocomplete="off" placeholder="'+(afterShip.apiKeyConfigured?"Configured on server":"Paste later — never stored in ERP data")+'"></div></div>'
   +'<p class="muted small">Security: the real API key must be saved only in the server environment variable <b>AFTERSHIP_API_KEY</b>. This ERP screen never stores or displays the key. '
   +(afterShip.apiKeyConfigured?"Server key status: <b>configured</b>.":"Server key status: <b>not configured yet</b>.")+"</p>"
   +'<div class="btnrow"><button class="btn" data-act="aftership-settings-save">Save AfterShip Settings</button></div></div>';
 }
 h+='<div class="card"><h3>Live Mode '+(S.liveMode?pill("ON — live data protected"):pill("OFF"))+'</h3>'
  +'<p class="muted">When Live Mode is <b>ON</b>, sample partners, consultations, referrals and sample records <b>never re-add</b> after data is cleared, the catalogue is never overwritten by sample data, and <b>Reset is Super Admin only</b> with a typed RESET confirmation. Turn it ON before entering live data.</p>'
  +(currentRole==="Super Admin"?'<div class="btnrow"><button class="btn'+(S.liveMode?" outline":"")+'" data-act="live-mode-toggle">'+(S.liveMode?"Turn Live Mode OFF":"Turn Live Mode ON")+"</button></div>"
   :'<p class="muted">Only the Super Admin can switch Live Mode.</p>')+"</div>";
 var bb=S.buybackSettings||{metalPctByKarat:{},diamondPct:{}};
 h+='<div class="card"><h3>Buyback / Exchange Margin Settings '+(currentRole==="Super Admin"?pill("Admin only"):pill("View only"))+'</h3>'
  +'<p class="muted">Metal % of current rate by karat, diamond % by natural/lab + certificate, age deduction per year, overall deduction %. <b>Making charges value: zero.</b> Every buyback needs Super Admin approval before credit/payment.</p><div class="formgrid">'
  +Object.keys(bb.metalPctByKarat||{}).map(function(k){return '<div class="field"><label>'+esc(k)+' — Metal % of Rate</label><input id="bbs-metal-'+esc(k.replace(/[^A-Za-z0-9]/g,""))+'" data-karat="'+esc(k)+'" type="number" min="0" max="100" value="'+num(bb.metalPctByKarat[k])+'"></div>'}).join("")
  +[["naturalCertified","Natural + Certificate %"],["naturalNoCertificate","Natural, No Certificate %"],["labCertified","Lab + Certificate %"],["labNoCertificate","Lab, No Certificate %"]].map(function(x){return '<div class="field"><label>'+x[1]+'</label><input id="bbs-dia-'+x[0]+'" type="number" min="0" max="100" value="'+num((bb.diamondPct||{})[x[0]])+'"></div>'}).join("")
  +'<div class="field"><label>Age Deduction % / Year</label><input id="bbs-age" type="number" step="0.5" min="0" value="'+num(bb.ageDeductionPctPerYear,2)+'"></div>'
  +'<div class="field"><label>Max Age Deduction %</label><input id="bbs-agemax" type="number" min="0" max="90" value="'+num(bb.maxAgeDeductionPct,20)+'"></div>'
  +'<div class="field"><label>Overall Deduction %</label><input id="bbs-deduction" type="number" step="0.5" min="0" max="90" value="'+num(bb.deductionPct,5)+'"></div>'
  +'<div class="field"><label>Making Charges Value</label><input value="£0 — always zero" disabled></div>'
  +'</div>'+(currentRole==="Super Admin"?'<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="buyback-settings-save">Save Buyback Settings</button></div>':"")+"</div>";
 h+=goldSettingsCard();
 var roles=[["Super Admin","Full access incl. rate card + roles"],["Operations","Orders, routes, vendors, dispatch"],
  ["Sales","Customers, quotations, order entry"],["CAD","CAD jobs, revisions, approvals"],
  ["Procurement","Requirements, quotes, POs"],["Production","Stage updates, material issue/return"],
  ["Finance","Ledgers, invoices, payments, cost sheet"],["QC","Inspections, NC, rework sign-off"],
  ["Dispatch","Packaging, shipments, tracking"],["Vendor","Tenant-scoped: own jobs + invoices only"],
  ["Customer","Milestone tracking only — no vendor/cost"]];
 h+='<div class="card"><h3>Roles & Access (RBAC)</h3><div class="grid3" style="margin:0">'
  +roles.map(function(x){return '<div style="border:1px solid var(--line);border-radius:10px;padding:11px 13px"><b>'+esc(x[0])+'</b><div class="muted">'+esc(x[1])+"</div></div>"}).join("")
  +"</div></div>";
 return h}
function saveRate(){
 function v(id){var e=document.getElementById(id);return e?num(e.value):0}
 var metals={};
 document.querySelectorAll("[data-metal]").forEach(function(inp){metals[inp.getAttribute("data-metal")]=num(inp.value)});
 var rate={fx:v("rate-fx"),sizeIncrement:v("rate-sizeIncrement"),metals:metals,
  lab:BRACKETS.map(function(b,i){return v("rate-lab-"+i)}),
  natural:BRACKETS.map(function(b,i){return v("rate-natural-"+i)}),
  meleeLab:v("rate-meleeLab"),meleeNatural:v("rate-meleeNatural")};
 act({type:"rate",rate:rate,fx:rate.fx,sizeIncrement:rate.sizeIncrement,metals:metals,
  lab:rate.lab,natural:rate.natural,meleeLab:rate.meleeLab,meleeNatural:rate.meleeNatural},
  "Rate card saved — new prices use the updated rates.")}
function vNotifications(){
 var h=pageHead("Notifications","Customer & team notification log (email / WhatsApp / SMS) and system controls",
  (currentRole==="Super Admin"?'<button class="btn danger" data-act="reset-demo">'+(S.liveMode?"Reset (Live Mode protected)":"Reset Sample Data")+"</button>":""));
 h+=tbl(["When","Channel","To","Subject / Message","Order","Status"],
  S.notifications.map(function(n){
   return "<tr><td class='nowrap'>"+esc(fmtDate(pick(n,["at","time","date","created"],"")))+"</td><td>"+pill(pick(n,["channel","type"],"Email"))
    +"</td><td>"+esc(str(pick(n,["to","recipient","customer"],"—")))
    +"</td><td>"+esc(str(pick(n,["subject","message","text","title"],"—")))
    +"</td><td>"+esc(str(pick(n,["orderId","order"],"—")))+"</td><td>"+pill(pick(n,["status"],"Sent"))+"</td></tr>"}).join(""),
  "No notifications logged yet.");
 h+='<div class="card"><h3>Audit Log</h3><p class="small" style="margin:0 0 10px">Every action (stage advance, payment, approval, QC result, rate change) is written to the activity/audit log.</p>'
  +(S.activity.length?'<ul class="feed">'+S.activity.slice(0,15).map(function(a){
     return '<li><span class="dot"></span><span style="flex:1">'+esc(str(pick(a,["text","message","action","description","event"],"Activity")))
      +(pick(a,["user","actor","by"],"")?' <span class="muted">· '+esc(str(pick(a,["user","actor","by"],"")))+"</span>":"")
      +"</span><time>"+esc(fmtDate(pick(a,["at","time","date","created"],"")))+"</time></li>"}).join("")+"</ul>"
    :'<p class="muted">No audit entries yet — take an action anywhere in the ERP.</p>')+"</div>";
 return h}
var PF={q:"",cat:"",status:"",mode:""}, showNewProduct=false, drawerProductId=null;
var RING_SIZES=[[4,"H"],[4.5,"I"],[5,"J"],[5.5,"K"],[6,"L"],[6.5,"M"],[7,"N"],[7.5,"O"],[8,"P"],[8.5,"Q"],[9,"R"],[9.5,"S"],[10,"T"]];
function prodPrice(p,carat,origin,metal,size){
 var r=S.rate||{},fx=num(r.fx)||1.35,inc=num(r.sizeIncrement,0.12);
 size=num(size)||5;
 var extra=size>5?(size-5)*2*inc:0, weight=num(p.baseWeight)+extra;
 var metals=r.metals||{}, mr=metals[metal];
 if(mr==null){mr=/silver/i.test(metal)?18:/platinum/i.test(metal)?160:/18\\s*k/i.test(metal)?193:150}
 var metalGbp=Math.round(weight*mr/fx);
 var dia=0;
 if(carat>0&&p.pricingMode!=="Plain Metal"&&p.pricingMode!=="Personalised"){
  var caps=[0.49,0.69,0.99,1.49,1.99,99],bi=0;
  while(bi<caps.length&&carat>caps[bi])bi++;
  var table=/nat/i.test(origin||"")?(r.natural||[4500,5500,7000,9000,11000,14000]):(r.lab||[603,648,900,1170,1800,2070]);
  var pc=num(table[bi]);
  if(p.shape&&p.shape!=="Round"&&p.shape!=="—"){ if(!/nat/i.test(origin||"")&&carat>=1&&carat<=1.49)pc=1350; else pc*=0.9; }
  dia=Math.round(carat*pc/fx);
 }
`;
