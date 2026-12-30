import { ensureAuthCertificate } from './certificate.mjs';
import { applyDeleteAction } from './delete-records.mjs';
import { applyActionPart2 } from './backend-actions2.mjs';
import { SHIPPING_COURIERS, TRACKING_STATUSES, ensureShipping, ensureShipmentTracking, isRealTrackingNumber, normaliseCourier, recordTrackingStatus, updateShipmentTrackingDetails } from './shipping.mjs';
export function ensureCad(job){
 if(!Array.isArray(job.renders))job.renders=[];
 if(!Array.isArray(job.cadFiles))job.cadFiles=(job.files||[]).filter(f=>/\.(3dm|stl|step|stp|obj)$/i.test(String(f))).map(f=>({name:String(f),size:0,revision:job.revision||1,uploadedAt:''}));
 if(!job.specs)job.specs={dimensions:'',gold14k:'',gold18k:'',diamondPcs:'',diamondCt:job.carat||'',baguette:''};
 if(!Array.isArray(job.revisions))job.revisions=[{revision:job.revision||1,status:job.status,files:(job.files||[]).slice(),renders:job.renders.length,at:'',note:''}];
 if(!job.approval)job.approval={status:'Not Sent',token:'',sentAt:'',decidedAt:'',comment:''};
 if(job.status==='Queued'||job.status==='Pending')job.status='Created';
 if(job.status==='Approved / Locked')job.status='Locked for Production';
 if(!job.revision||job.revision<1)job.revision=1;
 if(['Approved','Locked for Production'].includes(job.status)&&job.approval.status!=='Approved by Customer')job.approval.status='Approved';
 if(job.status==='Customer Review'&&job.approval.status==='Not Sent')job.approval.status='Pending Customer Approval';
 const curRev=job.revisions.find(r=>r.revision===job.revision);if(curRev)curRev.status=job.status;
 return job;
}
function cadToken(){return 'cad-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)}
function syncRouteDone(state,orderId,step,done=true){
 const order=(state.orders||[]).find(o=>o.id===orderId);if(!order)return;
 order.routeDone=Array.isArray(order.routeDone)?order.routeDone:[];
 order.routeSkipped=Array.isArray(order.routeSkipped)?order.routeSkipped:[];
 if(done){if(!order.routeDone.includes(step))order.routeDone.push(step);order.routeSkipped=order.routeSkipped.filter(x=>x!==step)}
 else order.routeDone=order.routeDone.filter(x=>x!==step);
}
export function makeApplyAction(deps) {
const { dispatchGuard, PO_FLOW, INVOICE_FLOW, advanceOrder, applyPartnerAction, applyRouteModelVendors, bulkImport, byId, byIdOrOrder, dateOffset, detailedRoute, ensureCosting, ensureFeatures, ensureJewellery, ensureStorefront, formatAddress, goldAlertInfo, jobToken, logEvent, money, nextInFlow, orderCosting, referralCodeFor, refreshOrderStatus, resolveAddresses, round3, seedState, buildNilState, syncStage, warrantyInfo, creditBalance, productFields, listField, applyAutoSeo, findDuplicateProduct, suggestUniqueProductName, ALL_METALS } = deps;
return function applyAction(state, body, ctx = {}) {
const ALIAS={'cad-status':'cad','cad-next':'cad','cad-assign':'cadAssign','quote-approve':'quoteApprove','po-status':'poNext','material-return':'materialReturn','invoice-status':'invoice','shipment':'dispatch'};
const type = ALIAS[body.type] || body.type;
const deleteResult = applyDeleteAction(state, {...body,type}, ctx, logEvent);
if (deleteResult !== null) return deleteResult;
if(/^partner-/.test(type))return applyPartnerAction(state,{...body,type},ctx);
if(type==='qc' && !body.result && body.status) body.result={'Passed':'Approved','Pass':'Approved','Rejected':'Rejected','Rework':'Rework Required'}[body.status]||body.status;
const id = body.id ?? body.orderId ?? body.jobId ?? body.quoteId ?? body.poId ?? body.materialId ?? body.invoiceId ?? body.shipmentId ?? body.qcId;

switch (type) {
case 'advance': {
const res = advanceOrder(state, body.orderId ?? body.id, { override: !!body.adminOverride, role: ctx.role });
if (typeof res === 'string' && res.startsWith('BLOCKED:')) return res;
if (!res) return 'BLOCKED:Order not found.';
break;
}
case 'cad': {
const job = byIdOrOrder(state.cadJobs, id);
if (!job) return 'BLOCKED:CAD job not found.';
ensureCad(job);
const norm=(x)=>({'Queued':'Created','Pending':'Created','Approved / Locked':'Locked for Production'}[x]||x);
const cur=norm(job.status);
let target=body.status?norm(body.status):null;
if(body.next){
 const NEXT={'Assigned':'In Progress','In Progress':'Uploaded','Revision Required':'Uploaded','Uploaded':'Internal Review','Approved':'Locked for Production'};
 target=NEXT[cur];
 if(!target)return `BLOCKED:CAD is ${cur} — ${cur==='Created'?'assign a designer first':cur==='Internal Review'?'send it to the customer for approval':cur==='Customer Review'?'waiting for customer approval':'no next step is available'}.`;
}
if(cur==='Locked for Production' && target!=='Revision Required')
 return 'BLOCKED:CAD is Locked for Production — immutable. Request Revision to create a new revision.';
if(target==='Revision Required'){
 if(!['Internal Review','Approved','Locked for Production'].includes(cur))return `BLOCKED:Revision can be requested only after internal review — CAD is ${cur}.`;
 job.revision=(job.revision||1)+1;job.status='In Progress';job.approval={status:'Not Sent',token:'',sentAt:'',decidedAt:'',comment:''};job.customerComment='';
 job.revisions.push({revision:job.revision,status:'In Progress',files:[],renders:0,at:new Date().toISOString(),note:'Revision requested internally'});
 job.files=[...(job.files||[]),`${String(job.orderId).toLowerCase()}-cad-v${job.revision}.3dm`,`${String(job.orderId).toLowerCase()}-render-v${job.revision}.jpg`];
 job.updatedAt=new Date().toISOString();syncRouteDone(state,job.orderId,'CAD',false);syncStage(state,job.orderId,0,true);
 logEvent(state,`CAD revision ${job.revision} created for ${job.orderId} — back to In Progress`,'cad','CAD revision created');
}else if(target){
 const ALLOWED={'Assigned':['In Progress'],'In Progress':['Uploaded'],'Revision Required':['Uploaded'],'Uploaded':['Internal Review'],'Approved':['Locked for Production']};
 if(!(ALLOWED[cur]||[]).includes(target))
  return `BLOCKED:CAD cannot move from ${cur} to ${target}. ${cur==='Created'?'Assign a designer first.':cur==='Internal Review'?'Send it to the customer for approval.':cur==='Customer Review'?'Waiting for customer approval.':'Complete the current step first.'}`;
 if(target==='Uploaded'&&!(job.renders||[]).length&&!(job.cadFiles||[]).length)return 'BLOCKED:Upload a render or CAD file first.';
 job.status=target;job.updatedAt=new Date().toISOString();ensureCad(job);
 if(target==='Locked for Production'){job.approval.status=job.approval.status==='Approved by Customer'?'Approved by Customer':'Approved';syncRouteDone(state,job.orderId,'CAD',true);syncStage(state,job.orderId,1);}
 logEvent(state,`CAD ${job.id} (${job.orderId}) → ${job.status}`,'cad','CAD stage updated');
}
break;
}
case 'cadAssign': {
const job = byIdOrOrder(state.cadJobs, id);
if (!job) return 'BLOCKED:CAD job not found.';
ensureCad(job);
if (!['Created'].includes(job.status)) return `BLOCKED:Designer can be assigned only before work starts — CAD is ${job.status}.`;
if (body.designer) {
job.designer = body.designer; job.status='Assigned';ensureCad(job);
job.updatedAt = new Date().toISOString();
logEvent(state, `CAD ${job.id} (${job.orderId}) assigned to ${body.designer}`, 'cad', 'CAD assigned');
}
break;
}
case 'cad-upload': {
const job = byIdOrOrder(state.cadJobs, id);
if (!job) return 'BLOCKED:CAD job not found.';
ensureCad(job);
if(['Locked for Production','Approved','Customer Review','Created'].includes(job.status))return `BLOCKED:CAD is ${job.status} — ${job.status==='Created'?'assign a designer first':job.status==='Customer Review'?'waiting for customer approval':'request a revision before uploading'}.`;
const renders=(body.renders||[]).filter(r=>r&&r.src&&String(r.src).length<900000).slice(0,8)
 .map(r=>({name:String(r.name||'render.jpg').slice(0,120),src:String(r.src),revision:job.revision||1,uploadedAt:new Date().toISOString()}));
const cadFiles=(body.cadFiles||[]).filter(f=>f&&/\.(3dm|stl|step|stp|obj)$/i.test(String(f.name||''))).slice(0,6)
 .map(f=>({name:String(f.name).slice(0,140),size:Math.min(Number(f.size)||0,200000000),revision:job.revision||1,uploadedAt:new Date().toISOString()}));
if(body.renders&&body.renders.length&&!renders.length)return 'BLOCKED:Render image is too large — please upload a smaller/compressed image.';
if(body.cadFiles&&body.cadFiles.length&&!cadFiles.length)return 'BLOCKED:Only .3dm / .stl / .step / .obj CAD files are supported.';
job.renders=[...job.renders,...renders].slice(-12);
job.cadFiles=[...job.cadFiles,...cadFiles].slice(-12);
job.files=[...new Set([...(job.files||[]),...renders.map(r=>r.name),...cadFiles.map(f=>f.name)])];
if(body.specs&&typeof body.specs==='object'){['dimensions','gold14k','gold18k','diamondPcs','diamondCt','baguette','sieve'].forEach(k=>{if(body.specs[k]!==undefined)job.specs[k]=String(body.specs[k]).slice(0,80)});}
const curRev=job.revisions.find(r=>r.revision===(job.revision||1));
if(curRev){curRev.files=job.files.slice();curRev.renders=job.renders.length;curRev.at=new Date().toISOString();}
if((renders.length||cadFiles.length)&&['Assigned','In Progress','Revision Required','Internal Review'].includes(job.status))job.status='Uploaded';ensureCad(job);
job.updatedAt=new Date().toISOString();
logEvent(state,`CAD ${job.id} upload: ${renders.length} render(s), ${cadFiles.length} CAD file(s) — status ${job.status}`,'cad','CAD render/file uploaded');
break;
}
case 'cad-send-customer': {
const job = byIdOrOrder(state.cadJobs, id);
if (!job) return 'BLOCKED:CAD job not found.';
ensureCad(job);
if(!job.renders.length)return 'BLOCKED:Upload a render image first, then send it to the customer.';
if(job.status!=='Internal Review')return `BLOCKED:Send to customer only after internal review — CAD is ${job.status}.`;
job.approval={status:'Pending Customer Approval',token:cadToken(),sentAt:new Date().toISOString(),decidedAt:'',comment:''};
job.status='Customer Review';job.updatedAt=new Date().toISOString();ensureCad(job);
const order=byId(state.orders,job.orderId);
const cust=byId(state.customers,job.customerId)||{};
if(!Array.isArray(state.customerMessages))state.customerMessages=[];
['Email','WhatsApp'].forEach(ch=>state.customerMessages.unshift({id:`MSG-${Date.now()}-${ch}`,customerId:job.customerId,customerName:cust.name||'',channel:ch,offer:'CAD Approval',
 text:`Your design is ready for approval — ${job.title||job.id} (${job.orderId}). Approval link: /#cad-approve-${job.approval.token} (message log; live sending pending)`,date:dateOffset(0),status:'Sent (log)'}));
logEvent(state,`CAD ${job.id} sent to the customer for approval (${job.orderId}) — Email + WhatsApp log`,'cad','Design approval sent to customer');
break;
}
case 'cad-customer-decision': {
const job=(state.cadJobs||[]).find(j=>j.approval&&j.approval.token&&j.approval.token===body.token);
if(!job)return 'BLOCKED:Approval link is invalid or has expired. Please request a new link.';
ensureCad(job);
if(job.approval.status!=='Pending Customer Approval')return 'BLOCKED:This design has already been decided ('+job.approval.status+').';
const comment=String(body.comment||'').slice(0,500);
if(body.decision==='approve'){
 job.approval.status='Approved by Customer';job.approval.decidedAt=new Date().toISOString();job.approval.comment=comment;
 job.customerComment=comment;job.status='Locked for Production';job.updatedAt=new Date().toISOString();
 const r=job.revisions.find(x=>x.revision===(job.revision||1));if(r){r.status='Locked for Production';r.note='Customer approved'+(comment?': '+comment:'');}
 ensureCad(job);syncRouteDone(state,job.orderId,'CAD',true);syncStage(state,job.orderId,1);
 logEvent(state,`Customer APPROVED CAD ${job.id} — locked; order ${job.orderId} moved to Casting`,'cad','Customer approved design');
}else if(body.decision==='change'){
 job.approval.status='Change Requested';job.approval.decidedAt=new Date().toISOString();job.approval.comment=comment;
 job.customerComment=comment;
 const old=job.revision||1;
 job.revisions.push({revision:old+1,status:'In Progress',files:[],renders:0,at:new Date().toISOString(),note:'Customer change: '+(comment||'—')});
 job.revision=old+1;job.status='In Progress';job.updatedAt=new Date().toISOString();ensureCad(job);
 syncRouteDone(state,job.orderId,'CAD',false);syncStage(state,job.orderId,0,true);
 logEvent(state,`Customer APPROVED CAD ${job.id}: ${comment||'—'} — Revision ${job.revision} created`,'cad','Customer requested design change');
}else return 'BLOCKED:Decision must be approve or change.';
break;
}
case 'quoteApprove': {
const quote = byId(state.quotes, id);
if (quote) {
state.quotes.forEach((q) => {
if (q.requirementId === quote.requirementId) {
q.status = q.id === quote.id ? 'Approved' : 'Rejected';
}
});
const req = byId(state.requirements, quote.requirementId);
if (req) {
req.status = 'Approved';
req.approvedQuoteId = quote.id;
req.approvedSupplier = quote.supplier;
req.approvedPrice = quote.price;
}
logEvent(
state,
`Quote ${quote.id} from ${quote.supplier} approved for ${quote.requirementId}`,
'quote',
'Quote approved',
);
}
break;
}
case 'poNext': {
const po = byId(state.pos, id);
if (po) {
po.status = nextInFlow(PO_FLOW, po.status);
logEvent(state, `Purchase order ${po.id} moved to ${po.status}`, 'po', 'Purchase order updated');
}
break;
}
case 'materialReturn': {
const material = byId(state.materials, id);
if (material) {
material.returned = round3((Number(material.returned) || 0) + 0.1);
material.loss = round3(
Math.max(0, (material.issued || 0) - (material.consumed || 0) - material.returned),
);
logEvent(
state,
`0.1${material.unit} of ${material.item} returned to stock`,
'material',
'Material returned',
);
}
break;
}
case 'qc': {
const record = byIdOrOrder(state.qc, id);
if (record && body.criteria && typeof body.criteria === 'object') {
 record.criteria = { ...(record.criteria || {}), ...Object.fromEntries(Object.entries(body.criteria).filter(([,v])=>['Pass','Fail','N/A'].includes(v))) };
 const vals = Object.values(record.criteria);
 const failed = Object.entries(record.criteria).filter(([,v])=>v==='Fail').map(([k])=>k);
 if (body.final) {
   record.result = failed.length ? 'Rejected' : 'Approved'; record.status = record.result; record.date = dateOffset(0);
   if (!failed.length) { Object.keys(record.checks||{}).forEach(k=>record.checks[k]=true); syncRouteDone(state,record.orderId,'Final QC',true); syncStage(state,record.orderId,5); logEvent(state,`QC approved (all pass) for ${record.orderId}`,'qc','QC approved'); }
   else { syncRouteDone(state,record.orderId,'Final QC',false); syncStage(state,record.orderId,4,true);
     if(!state.nc.some(n=>n.qcId===record.id&&n.status==='Open'))state.nc.unshift({id:`NC-${Date.now()}`,qcId:record.id,orderId:record.orderId,issue:`QC fail: ${failed.join(', ')}`,severity:'High',status:'Open',action:'Rework then reinspection',owner:record.inspector||'DETARA QC',raisedAt:new Date().toISOString(),due:dateOffset(3),dueDate:dateOffset(3)});
     logEvent(state,`QC rejected (${failed.join(', ')}) for ${record.orderId} — NC + rework`,'qc','QC failed'); }
 } else {
   record.result = failed.length ? 'Rejected' : 'Pending'; record.status = record.result; record.date = dateOffset(0);
   if (failed.length) { syncStage(state,record.orderId,4,true);
     if(!state.nc.some(n=>n.qcId===record.id&&n.status==='Open'))state.nc.unshift({id:`NC-${Date.now()}`,qcId:record.id,orderId:record.orderId,issue:`QC fail: ${failed.join(', ')}`,severity:'High',status:'Open',action:'Rework then reinspection',owner:record.inspector||'DETARA QC',raisedAt:new Date().toISOString(),due:dateOffset(3),dueDate:dateOffset(3)}); }
 }
 break;
}
if (record && body.criterion) {
 record.criteria = record.criteria || {};
 record.criteria[body.criterion] = body.value;
 const vals = Object.values(record.criteria);
 record.result = vals.includes('Fail') ? 'Rejected' : (vals.length>=11 && vals.every(v=>v==='Pass'||v==='N/A')) ? 'Approved' : 'Pending';
 record.status = record.result; record.date = dateOffset(0);
 if(record.result==='Approved'){syncRouteDone(state,record.orderId,'Final QC',true);syncStage(state,record.orderId,5);logEvent(state,`QC all criteria pass for ${record.orderId}`,'qc','QC approved');}
 else if(record.result==='Rejected'){syncRouteDone(state,record.orderId,'Final QC',false);syncStage(state,record.orderId,4,true);
   if(!state.nc.some(n=>n.qcId===record.id&&n.status==='Open'))state.nc.unshift({id:`NC-${Date.now()}`,qcId:record.id,orderId:record.orderId,issue:`QC fail: ${body.criterion}`,severity:'High',status:'Open',action:'Rework then reinspection',owner:record.inspector||'DETARA QC',raisedAt:new Date().toISOString(),due:dateOffset(3),dueDate:dateOffset(3)});
   logEvent(state,`QC criterion failed (${body.criterion}) for ${record.orderId} — NC + rework`,'qc','QC failed');}
 else logEvent(state,`QC criterion ${body.criterion} = ${body.value} for ${record.orderId}`,'qc','QC criteria updated');
 break;
}
if (record && body.result) {
record.result = body.result;
record.status = body.result;
record.date = dateOffset(0);
if (body.result === 'Approved') {
Object.keys(record.checks || {}).forEach((key) => { record.checks[key] = true; });
logEvent(state, `QC approved for ${record.orderId}`, 'qc', 'QC approved'); syncRouteDone(state,record.orderId,'Final QC',true); syncStage(state,record.orderId,5);
} else {
state.nc.unshift({
id: `NC-${Date.now()}`,
qcId: record.id,
orderId: record.orderId,
issue: body.issue || `QC result: ${body.result} — corrective action required`,
severity: body.severity || 'Medium',
status: 'Open',
action: body.action || 'Inspect, correct and re-submit to QC',
owner: record.inspector || 'Verify QC Labs',
raisedAt: new Date().toISOString(),
due: dateOffset(3),
dueDate: dateOffset(3),
});
logEvent(state, `Non-conformance raised for ${record.orderId} (${body.result})`, 'qc', 'QC issue raised'); syncRouteDone(state,record.orderId,'Final QC',false); syncStage(state,record.orderId,4,true);
}
}
break;
}
case 'payment': {
const order = byId(state.orders, body.orderId ?? body.id);
if (order) {
refreshOrderStatus(order);
const amount = Math.max(0, Math.min(money(body.amount), order.balance));
if (amount > 0) {
order.paid = money(order.paid) + amount;
state.payments.unshift({
id: `PAY-${Date.now()}`,
orderId: order.id,
customerId: order.customerId,
amount,
currency: 'GBP',
method: body.method || 'Card',
status: 'Completed',
reference: String(body.reference||body.transactionId||'').trim() || `PAY-***${String(Date.now()).slice(-4)}`,
date: dateOffset(0),
at: new Date().toISOString(),
note: body.note || 'Customer payment (sample)',
});
refreshOrderStatus(order);
}
logEvent(
state,
`Payment of £${amount.toLocaleString('en-GB')} recorded for ${order.id}`,
'payment',
'Payment received',
);
}
break;
}
case 'invoice': {
const invoice = byId(state.invoices, id);
if (invoice) {
invoice.status = nextInFlow(INVOICE_FLOW, invoice.status);
if(invoice.status==='Paid'&&!invoice.fxLocked){ensureCosting(state);const fx=(state.rate&&state.rate.vendorFx)||{};invoice.fxLocked=Number(body.fxLocked)||fx[invoice.currency||'GBP']||1;invoice.amountGbp=Math.round((Number(invoice.amount)||0)/invoice.fxLocked);invoice.paidDate=dateOffset(0);}
logEvent(state, `Invoice ${invoice.id} moved to ${invoice.status}${invoice.status==='Paid'?' — FX locked at £1 = '+(invoice.currency||'GBP')+' '+invoice.fxLocked+' (£'+invoice.amountGbp+')':''}`, 'invoice', 'Invoice updated');
}
break;
}
case 'dispatch': {
const shipment = byIdOrOrder(state.shipments, id);
if (!shipment) return 'BLOCKED:Shipment not found.';
ensureShipping(state); ensureJewellery(state); ensureShipmentTracking(shipment);
const wantsDeliver = body.verb === 'deliver' || body.status === 'Delivered';
const alreadyDispatched = !!(shipment.dispatchedAt || shipment.status === 'Dispatched' || shipment.status === 'Delivered' || ['Shipped','In Transit','Customs','Out for Delivery','Delivered'].includes(shipment.trackingStatus));
if (shipment.status === 'Delivered') return 'BLOCKED:Shipment is already Delivered.';
if (!wantsDeliver && alreadyDispatched) {
  // Legacy one-button flow: second tap delivers. New UI uses manual tracking steps.
  recordTrackingStatus(shipment, 'Delivered', { note: 'Delivered — marked in ERP.' }); syncRouteDone(state,shipment.orderId,'Dispatch',true);
  const order = byId(state.orders, shipment.orderId);
  if (order) { order.stage = 6; order.stageEnteredAt = new Date().toISOString(); refreshOrderStatus(order); }
} else {
  const ord = byId(state.orders, shipment.orderId);
  if (!alreadyDispatched) {
    if (wantsDeliver) return 'BLOCKED:Dispatch the parcel first — courier, tracking and status options appear after dispatch.';
    if (ord) { const guard = dispatchGuard(state, ord, { override: !!body.adminOverride, role: ctx.role }, shipment); if (guard) return guard;
      if (ord.balance > 0 && body.adminOverride) logEvent(state, `Admin override dispatch for ${ord.id} with balance £${ord.balance} pending`, 'dispatch', 'Admin override dispatch'); }
  }
  recordTrackingStatus(shipment, wantsDeliver ? 'Delivered' : 'Shipped', { note: wantsDeliver ? 'Delivered — marked in ERP.' : 'Dispatched — courier and tracking number to be added after dispatch.' }); syncRouteDone(state,shipment.orderId,'Dispatch',true);
  if (wantsDeliver) {
    const order = byId(state.orders, shipment.orderId);
    if (order) { order.stage = 6; order.stageEnteredAt = new Date().toISOString(); refreshOrderStatus(order); }
  } else syncStage(state, shipment.orderId, 5);
}
logEvent(state, `Shipment ${shipment.id} (${shipment.orderId}) tracking is now ${shipment.trackingStatus}${shipment.trackingNumber ? ' via ' + shipment.courier + ' ' + shipment.trackingNumber : ''}`, 'dispatch', shipment.trackingStatus === 'Delay' ? 'Shipping delay' : 'Shipment updated');
break;
}
case 'shipment-tracking-save': {
const shipment = byIdOrOrder(state.shipments, id);
if (!shipment) return 'BLOCKED:Shipment not found.';
ensureShipping(state); ensureShipmentTracking(shipment);
const dispatched = !!(shipment.dispatchedAt || shipment.status === 'Dispatched' || shipment.status === 'Delivered' || ['Shipped','In Transit','Customs','Out for Delivery','Delivered'].includes(shipment.trackingStatus));
if (!dispatched) return 'BLOCKED:Courier and tracking options appear after dispatch. Complete production, QC and the dispatch checklist first.';
const err = updateShipmentTrackingDetails(shipment, body);
if (err) return err;
logEvent(state, `Tracking saved for ${shipment.orderId}: ${shipment.courier} ${shipment.trackingNumber || 'number pending'}${shipment.trackingLink ? ' — tracking link created' : ''}`, 'dispatch', 'Tracking saved');
break;
}
case 'shipment-tracking-status': {
const shipment = byIdOrOrder(state.shipments, id);
if (!shipment) return 'BLOCKED:Shipment not found.';
ensureShipping(state); ensureJewellery(state); ensureShipmentTracking(shipment);
const target = String(body.trackingStatus || body.status || '').trim();
if (!TRACKING_STATUSES.includes(target)) return 'BLOCKED:Select a tracking status: Packed, Shipped, In Transit, Customs, Out for Delivery, Delivered or Delay.';
const order = byId(state.orders, shipment.orderId);
const wasDelivered = shipment.status === 'Delivered';
if (wasDelivered && target !== 'Delivered' && ctx.role !== 'Super Admin') return 'BLOCKED:Only the Super Admin can reopen a Delivered shipment.';
const alreadyDispatched = !!(shipment.dispatchedAt || shipment.status === 'Dispatched' || shipment.status === 'Delivered' || ['Shipped','In Transit','Customs','Out for Delivery','Delivered'].includes(shipment.trackingStatus));
if (!alreadyDispatched) {
  if (target !== 'Shipped') return 'BLOCKED:Shipping status options appear after dispatch. Complete production, QC and the dispatch checklist, then tap Dispatch.';
  if (order) { const guard = dispatchGuard(state, order, { override: !!body.adminOverride, role: ctx.role }, shipment); if (guard) return guard;
    if (order.balance > 0 && body.adminOverride) logEvent(state, `Admin override dispatch for ${order.id} with balance £${order.balance} pending`, 'dispatch', 'Admin override dispatch'); }
} else {
  const detailErr = updateShipmentTrackingDetails(shipment, {
    courier: body.courier !== undefined ? body.courier : shipment.courier,
    trackingNumber: body.trackingNumber !== undefined ? body.trackingNumber : shipment.trackingNumber,
    eta: body.eta,
  });
  if (detailErr) return detailErr;
}
if(target==='Shipped'||target==='Delivered')syncRouteDone(state,shipment.orderId,'Dispatch',true);
recordTrackingStatus(shipment, target, {
  delayReason: body.delayReason,
  note: target === 'Delay' ? String(body.delayReason || 'Courier delay — follow up with the carrier.') : (!alreadyDispatched ? 'Dispatched — courier and tracking number to be added after dispatch.' : `Manual tracking update: ${target}.`),
});
if (target === 'Delivered' && order) { order.stage = 6; order.stageEnteredAt = new Date().toISOString(); refreshOrderStatus(order); }
else if (target !== 'Packed' && target !== 'Delay') syncStage(state, shipment.orderId, 5);
else if (target === 'Packed' && order && Number(order.stage) >= 6) { order.stage = 5; order.stageEnteredAt = new Date().toISOString(); refreshOrderStatus(order); }
logEvent(state, `Shipment ${shipment.id} (${shipment.orderId}) tracking is now ${shipment.trackingStatus}${shipment.trackingNumber ? ' via ' + shipment.courier + ' ' + shipment.trackingNumber : ''}${target === 'Delay' ? ' — ' + shipment.delayReason : ''}`, 'dispatch', target === 'Delay' ? 'Shipping delay' : 'Tracking updated');
break;
}
case 'aftership-settings-save': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:AfterShip settings are Super Admin only.';
ensureShipping(state);
const aftership = state.shippingSettings.aftership;
aftership.enabled = !!body.enabled;
aftership.mode = aftership.enabled ? 'AfterShip API (placeholder)' : 'Manual';
if (body.apiKeyPlaceholderSaved || body.hasApiKey) aftership.apiKeyPlaceholderSaved = true;
aftership.updatedAt = new Date().toISOString();
// Deliberately ignore any raw key if a client sends one: it must live in
// the AFTERSHIP_API_KEY server environment variable, never in ERP state.
logEvent(state, `AfterShip tracking ${aftership.enabled ? 'placeholder enabled — manual status updates continue until the API key is configured on the server' : 'off — manual tracking status updates'}`, 'settings', 'AfterShip settings');
break;
}
case 'rate': {
const incoming = body.rate || {};
state.rate = {
...state.rate,
...incoming,
metals: { ...(state.rate.metals || {}), ...(incoming.metals || {}) },
vendorFx: { ...((state.rate&&state.rate.vendorFx)||{}), ...(incoming.vendorFx || body.vendorFx || {}) },
};
logEvent(state, 'Pricing rate card updated', 'rate', 'Rates updated');
break;
}
case 'product-toggle': {
const prod = byId(state.products, id);
if (prod) { prod.status = prod.status === 'Live' ? 'Draft' : 'Live'; logEvent(state, `Product ${prod.sku} set to ${prod.status}`, 'product', 'Product updated'); }
break;
}
case 'product-update': {
const prod = byId(state.products, id);
if (prod && findDuplicateProduct) {
 const cand={id:prod.id,name:body.name?String(body.name):prod.name,category:body.category||prod.category,collection:body.collection!==undefined?body.collection:prod.collection,seoTitle:body.seoTitle!==undefined?body.seoTitle:prod.seoTitle,slug:body.slug!==undefined?body.slug:prod.slug};
 const dup=findDuplicateProduct(state,cand,prod.id);
 if(dup){const sug=suggestUniqueProductName?suggestUniqueProductName(state,cand):null;
  return 'BLOCKED:Duplicate '+dup.fields.join(' / ')+': "'+cand.name+'" already exists ('+(dup.product.sku||dup.product.id)+' — '+dup.product.name+'). Change the collection/name'+(sug?'. Suggested: "'+sug.name+'" (collection '+sug.collection+').':'.');}
}
if (prod) {
prod.webConfigured=true;
if (body.baseWeight !== undefined) prod.baseWeight = Math.max(0, Number(body.baseWeight) || 0);
if (body.melee !== undefined) prod.melee = Math.max(0, Math.round(Number(body.melee) || 0));
if (body.meleeMm !== undefined) prod.meleeMm = Math.max(0, Number(body.meleeMm) || 0);
if (body.status) prod.status = body.status;
Object.assign(prod, productFields(body, prod));
['name','category','setting','shape','pricingMode','description'].forEach(k=>{if(body[k])prod[k]=String(body[k])});
if(body.metals){const mm=listField(body.metals,prod.metals).filter(m=>!ALL_METALS||ALL_METALS.includes(m));if(mm.length)prod.metals=mm}
if(body.origins)prod.origins=listField(body.origins,prod.origins);
if(body.caratSteps)prod.caratSteps=listField(body.caratSteps,prod.caratSteps).map(Number).filter(n=>n>0);
if(applyAutoSeo)applyAutoSeo(state,prod,body);
logEvent(state, `Product ${prod.sku} updated (weight ${prod.baseWeight}g, melee ${prod.melee})`, 'product', 'Product updated');
}
break;
}

case 'cert-link': {
const cert = byId(state.certificates, id);
if (!cert) return 'BLOCKED:Certificate not found.';
const serial = String(body.stoneSerial || '').trim();
const stone = (state.diamondInventory || []).find((x) => x.serial === serial || x.certNo === cert.certNo);
if (serial && !stone) return `BLOCKED:Stone serial ${serial} not found in Diamond Inventory.`;
if (stone) {
  if (stone.allocatedOrderId && stone.allocatedOrderId !== cert.orderId) return `BLOCKED:Stone ${stone.serial} is already allocated to ${stone.allocatedOrderId}.`;
  stone.allocatedOrderId = cert.orderId; stone.status = 'Allocated'; stone.certNo = cert.certNo; stone.lab = cert.lab;
  cert.stoneSerial = stone.serial; cert.stoneId = stone.id;
}
if (body.orderId) cert.orderId = body.orderId;
logEvent(state, `Certificate ${cert.lab} ${cert.certNo} linked to stone ${cert.stoneSerial || '—'} / order ${cert.orderId}`, 'certificate', 'Certificate vault updated');
break;
}
case 'auth-certificate-issue': {
const order = byId(state.orders, body.orderId || id);
if (!order) return 'BLOCKED:Order not found.';
const auth = ensureAuthCertificate(order);
logEvent(state, `DETARA Assurance Certificate softcopy issued for ${order.id} (${auth.id}; hardcopy optional${order.certificateRequested===false||order.cert==='No Certificate' ? '; no GIA/IGI requested' : ''})`, 'certificate', 'Assurance Certificate softcopy issued');
return { certificateId: auth.id, hardcopy: 'Optional' };
}
case 'cert-send': {
const cert = byId(state.certificates, id);
if (cert) { cert.sentToCustomer = true; cert.status = 'Issued to Customer'; logEvent(state, `Certificate ${cert.certNo} sent to customer for ${cert.orderId}`, 'certificate', 'Certificate issued'); }
break;
}
case 'cert-verify': {
const cert = byId(state.certificates, id);
if (cert) { cert.verifyStatus = 'Verified'; logEvent(state, `Certificate ${cert.certNo} verified with ${cert.lab}`, 'certificate', 'Certificate verified'); }
break;
}
case 'hallmark-next': {
const hm = byId(state.hallmarks, id);
if (hm) {
const flow = ['Not Required','Sent to Assay','Hallmarked'];
hm.status = hm.status === 'Rejected' ? 'Sent to Assay' : nextInFlow(flow, hm.status);
logEvent(state, `Hallmark ${hm.id} (${hm.orderId}) now ${hm.status}`, 'hallmark', 'Hallmarking updated');
}
break;
}
case 'stone-allocate': {
const stone = byId(state.diamondInventory, id);
const order = byId(state.orders, body.orderId) || (state.orders || []).find((o) => o.stage < 3);
if (stone && order && stone.status === 'Available') {
stone.status = 'Allocated'; stone.allocatedOrderId = order.id; stone.location = 'With setter';
logEvent(state, `Stone ${stone.serial} (${stone.carat}ct ${stone.shape}) allocated to ${order.id}`, 'inventory', 'Diamond allocated');
}
break;
}
case 'metal-rate': {
state.metalLiveRates = { ...(state.metalLiveRates || {}), ...(body.rates || {}) };
logEvent(state, 'Live metal rates updated', 'metal', 'Metal rates updated');
break;
}
case 'metal-entry': {
const karigarTypes = ['Given to Karigar','Returned from Karigar','Karigar Wastage'];
if (karigarTypes.includes(body.entryType)) {
  const ord = byId(state.orders, body.orderId);
  if (!ord) return 'BLOCKED:Select the order for this karigar metal entry.';
  if (ord.routeModel !== 'B') return 'BLOCKED:Karigar metal ledger is Model B only — Model A all-in quote already includes metal + wastage (never double-count).';
  if (!ord.detaraSuppliesMetal) return 'BLOCKED:DETARA does not supply metal on this order — vendor-owned metal needs no karigar ledger.';
  const grams = Math.max(0, Number(body.grams) || Number(body.gramsIn) || Number(body.gramsOut) || 0);
  if (!grams) return 'BLOCKED:Enter grams for this karigar metal entry.';
  body.gramsIn = body.entryType === 'Returned from Karigar' ? grams : 0;
  body.gramsOut = body.entryType === 'Returned from Karigar' ? 0 : grams;
  body.wastageGrams = body.entryType === 'Karigar Wastage' ? grams : 0;
}
const entry = {
id: `MET-${Date.now()}`, date: dateOffset(0), metal: body.metal || '18K Gold',
type: body.entryType || 'Return from Vendor', party: body.party || 'Aurum Casting Co',
gramsIn: Math.max(0, Number(body.gramsIn) || 0), gramsOut: Math.max(0, Number(body.gramsOut) || 0),
orderId: body.orderId || null, karigar: body.party || '', wastageGrams: Math.max(0, Number(body.wastageGrams) || 0), note: body.note || 'Manual ledger entry',
rateGbp: (state.metalLiveRates || {})[body.metal || '18K Gold'] || 0,
};
state.metalLedger.unshift(entry);
logEvent(state, `Metal ledger: ${entry.type} ${entry.gramsIn || entry.gramsOut}g ${entry.metal}`, 'metal', 'Metal account updated');
break;
}
case 'aftersales-next': {
const t = byId(state.afterSales, id);
if (t) {
const flow = ['Received','Awaiting Customer Approval','In Workshop','Quality Check','Dispatched Back','Closed'];
t.status = nextInFlow(flow, t.status); t.customerStatus = ({'Received':'Request received','Awaiting Customer Approval':'Waiting for your approval','In Workshop':'In our workshop','Quality Check':'Quality check in progress','Dispatched Back':'On its way back to you','Closed':'Case closed — thank you'})[t.status]||t.status;
logEvent(state, `After-sales ${t.id} (${t.type}) now ${t.status}`, 'aftersales', 'After-sales updated');
}
break;
}
case 'return-decide': {
const r = byId(state.returns, id);
if (r && body.decision) {
r.status = body.decision;
if (/refund/i.test(body.decision)) {
const o = byId(state.orders, r.orderId);
r.refundAmount = o ? money(o.price * 0.95) : r.refundAmount;
}
logEvent(state, `Return ${r.id} (${r.orderId}) decision: ${body.decision}`, 'returns', 'Return decided');
}
break;
}

case 'return-create': {
const o = byId(state.orders, body.orderId || id);
if (!o && body.customerId) {
  const cust = byId(state.customers, body.customerId);
  if (!cust) return 'BLOCKED:Customer not found.';
  if (!body.reason) return 'BLOCKED:Please select a reason.';
  const wtype = ['Refund','Exchange','Resize','Repair'].includes(body.caseType) ? body.caseType : 'Repair';
  const wrec = { id:'RET-'+Date.now(), orderId:'Walk-in', customerId:cust.id, customerName:cust.name, type:wtype, reason:body.reason, detail:body.detail||'',
    personalised:false, rule:'Walk-in case — verify purchase/certificate before refund.', status:'Requested',
    customerStatus:'Request received — we will confirm shortly', pickupStatus:'Not Booked', qcStatus:'Pending',
    refundStatus:'Not Started', refundAmount:0, refundMethod: body.refundMethod||'Original payment method',
    stockStatus:'Not Returned', commissionReversed:false, opened:dateOffset(0) };
  state.returns.unshift(wrec);
  logEvent(state, `${wtype} walk-in requested for ${cust.name}: ${body.reason}`, 'returns', 'Return / after-sales requested');
  return { return: wrec };
}
if (!o) return 'BLOCKED:Order not found.';
if (!body.reason) return 'BLOCKED:Please select a reason.';
const type = ['Refund','Exchange','Resize','Repair'].includes(body.caseType) ? body.caseType : 'Refund';
const w = warrantyInfo(o);
const pers = !!o.engraving;
const rec = { id:'RET-'+Date.now(), orderId:o.id, customerName:o.customer, type, reason:body.reason, detail:body.detail||'',
  personalised:pers, rule: pers?'Personalised item: return only for manufacturing defect.':'Standard item: 30-day return if unworn, certificate + hallmark intact.',
  status:'Requested', customerStatus:'Return requested — we will confirm pickup shortly',
  pickupStatus:'Not Booked', qcStatus:'Pending', refundStatus:'Not Started',
  refundAmount: money(o.paid||o.price||0), refundMethod: body.refundMethod||'Original payment method',
  stockStatus:'Not Returned', commissionReversed:false, warranty:w, opened:dateOffset(0) };
state.returns.unshift(rec);
o.returnStatus = rec.customerStatus;
if (type==='Resize' || type==='Repair') {
  state.afterSales.unshift({ id:'AS-'+Date.now(), orderId:o.id, customerName:o.customer, type:type==='Resize'?'Resizing':'Repair',
    issue: body.reason + (body.detail?(' — '+body.detail):''), cost: type==='Resize' ? (w.freeResize?0:45) : (w.inWarranty?0:75),
    status:'Received', customerStatus:'Request received — pickup will be arranged', freeResizeEligible:w.freeResize,
    warrantyYears:2, warranty:w, returnId:rec.id, opened:dateOffset(0), due:dateOffset(7),
    commsNote: w.inWarranty?'In warranty until '+w.warrantyEnd+'.':'Out of warranty (ended '+w.warrantyEnd+') — chargeable quote first.' });
}
state.notifications.unshift({id:'NTF-'+Date.now()+'-'+Math.floor(Math.random()*9999),title:'Customer update',message:`${type} requested for ${o.id} — customer tracking updated.`,at:new Date().toISOString(),read:false});
logEvent(state, `${type} requested for ${o.id}: ${body.reason}`, 'returns', 'Return / after-sales requested');
return { return: rec };
break;
}
case 'return-step': {
const r = byId(state.returns, id);
if (!r) return 'BLOCKED:Return not found.';
const o = byId(state.orders, r.orderId);
const step = body.step;
const setCust = (txt)=>{ r.customerStatus=txt; if(o)o.returnStatus=txt;
  state.notifications.unshift({id:'NTF-'+Date.now()+'-'+Math.floor(Math.random()*9999),title:'Customer update',message:`${r.orderId}: ${txt}`,at:new Date().toISOString(),read:false}); };
if (step==='approve') { r.status='Approved — Pickup Pending'; setCust('Return approved — pickup will be booked'); }
else if (step==='decline') { r.status='Declined — Policy'; r.refundStatus='Not Applicable'; setCust('Return could not be approved — our team will contact you'); }
else if (step==='book-pickup') { r.pickupStatus='Booked — '+(body.pickupDate||dateOffset(2)); r.status='Pickup Booked'; setCust('Pickup booked for '+(body.pickupDate||dateOffset(2))+' — please keep the item, box and certificate ready'); }
else if (step==='received') { r.pickupStatus='Collected'; r.status='Received — QC Pending'; setCust('Item received — quality check in progress'); }
else if (step==='qc-pass') { r.qcStatus='Passed'; r.status = r.type==='Exchange' ? 'QC Passed — Exchange Dispatch Pending' : 'QC Passed — Refund Pending';
  setCust(r.type==='Exchange'?'Quality check passed — exchange piece is being prepared':'Quality check passed — refund is being processed'); }
else if (step==='qc-fail') { r.qcStatus='Failed — '+(body.note||'wear/damage found'); r.status='QC Failed — Under Review'; setCust('Quality check needs review — our team will contact you'); }
else if (step==='refund-paid') {
  if (r.qcStatus!=='Passed') return 'BLOCKED:QC must pass before refund is paid.';
  r.refundAmount = money(body.amount!=null?body.amount:r.refundAmount);
  r.refundMethod = body.method || r.refundMethod;
  r.refundStatus='Paid'; r.status='Refund Paid'; r.refundPaidAt=dateOffset(0);
  if (o) { o.returned=true; o.refundAmount=r.refundAmount; o.refundStatus='Paid'; }
  if (o && o.partnerId) r.commissionReversed=true;
  setCust('Refund of £'+r.refundAmount+' paid via '+r.refundMethod);
}
else if (step==='exchange-dispatch') { r.status='Exchange Dispatched'; setCust('Exchange piece dispatched — tracking will follow'); }
else if (step==='stock-back') {
  r.stockStatus='Back in Stock';
  const prod = o && (state.products||[]).find(x=>x.id===o.productId);
  if (prod) prod.stock = (Number(prod.stock)||0)+1;
  logEvent(state, `Returned item from ${r.orderId} added back to stock`, 'returns', 'Stock updated');
}
else if (step==='close') { r.status='Closed'; setCust('Case closed — thank you'); }
else return 'BLOCKED:Unknown return step.';
logEvent(state, `Return ${r.id} (${r.orderId}) step: ${step} -> ${r.status}`, 'returns', 'Return updated');
return { return: r };
break;
}
case 'aftersales-create': {
const o = byId(state.orders, body.orderId || id);
if (!o) return 'BLOCKED:Order not found.';
const type = ['Repair','Resizing','Exchange','Warranty Claim'].includes(body.caseType) ? body.caseType : 'Repair';
const w = warrantyInfo(o);
const t = { id:'AS-'+Date.now(), orderId:o.id, customerName:o.customer, type, issue:body.issue||body.reason||type,
  cost: type==='Resizing' ? (w.freeResize?0:45) : (w.inWarranty?0:75), status:'Received',
  customerStatus:'Request received — pickup will be arranged', freeResizeEligible:w.freeResize,
  warrantyYears:2, warranty:w, opened:dateOffset(0), due:dateOffset(7),
  commsNote: w.inWarranty?'In warranty until '+w.warrantyEnd+'.':'Out of warranty (ended '+w.warrantyEnd+') — chargeable quote first.' };
state.afterSales.unshift(t);
logEvent(state, `After-sales ${t.id} (${type}) created for ${o.id}`, 'aftersales', 'After-sales created');
return { ticket: t };
break;
}

case 'customs-doc': {
const c = byId(state.customs, id);
if (c && body.doc && c.documents) {
c.documents[body.doc] = !c.documents[body.doc];
const all = Object.values(c.documents).every(Boolean);
c.status = all ? 'Documents Ready' : 'Preparing Documents';
logEvent(state, `Customs documents for ${c.orderId}: ${body.doc} ${c.documents[body.doc] ? 'ready' : 'pending'}`, 'customs', 'Customs updated');
}
break;
}
case 'proposal-set': {
const o = byId(state.orders, body.orderId ?? id);
if (o) { o.proposalDate = body.proposalDate || null; logEvent(state, `Proposal date for ${o.id} set to ${o.proposalDate || 'none'}`, 'proposal', 'Proposal deadline updated'); }
break;
}
case 'lead-next': {
const lead = byId(state.leads, id);
if (lead) {
const flow = ['New Lead','WhatsApp follow-up sent','Consultation booked','Quote sent','Converted'];
const idx = flow.findIndex((f) => lead.followUp && lead.followUp.toLowerCase().includes(f.split(' ')[0].toLowerCase()));
lead.followUp = flow[Math.min((idx < 0 ? 0 : idx) + 1, flow.length - 1)];
lead.nextFollowUp = dateOffset(2);
logEvent(state, `Lead ${lead.id} follow-up: ${lead.followUp}`, 'lead', 'Lead updated');
}
break;
}
case 'review-request': {
const r = byId(state.reviews, id);
if (r) { r.status = 'Request Sent'; logEvent(state, `Review request sent for ${r.orderId} (${r.channel})`, 'review', 'Review requested'); }
break;
}
case 'customer-update': {
const c = byId(state.customers, id);
if (c) {
['name','email','phone','source','salesperson','notes','birthday','anniversary'].forEach((k) => { if (body[k] !== undefined) c[k] = body[k]; });
const addrs = resolveAddresses(body, c);
c.shippingAddress = addrs.shippingAddress;
c.billingAddress = addrs.billingAddress;
c.billingSameAsShipping = addrs.billingSameAsShipping;
c.address = addrs.address;
c.country = addrs.shippingAddress.country || c.country;
c.city = addrs.shippingAddress.city || c.city;
if (body.tier !== undefined) c.tier = body.tier === 'Auto' ? null : body.tier;
logEvent(state, `Customer ${c.id} updated`, 'customer', 'Customer updated');
}
break;
}
case 'order-address-update': {
const o = byId(state.orders, body.orderId ?? id);
if (!o) return 'BLOCKED:Order not found.';
const cust = byId(state.customers, o.customerId) || {};
const addrs = resolveAddresses(body, {
shippingAddress: o.shippingAddress || cust.shippingAddress,
billingAddress: o.billingAddress || cust.billingAddress,
billingSameAsShipping: o.billingSameAsShipping,
country: o.country, city: o.city,
});
o.shippingAddress = addrs.shippingAddress;
o.billingAddress = addrs.billingAddress;
o.billingSameAsShipping = addrs.billingSameAsShipping;
o.country = addrs.shippingAddress.country || o.country;
o.city = addrs.shippingAddress.city || o.city;
(state.shipments || []).filter((sh) => sh.orderId === o.id && sh.status !== 'Delivered').forEach((sh) => {
sh.shippingAddress = { ...o.shippingAddress };
sh.address = formatAddress(o.shippingAddress);
sh.destination = sh.address;
sh.city = o.city; sh.country = o.country;
});
logEvent(state, `Shipping address updated for order ${o.id}: ${formatAddress(o.shippingAddress)}`, 'order', 'Order address updated');
break;
}
case 'banner-save': {
ensureStorefront(state);
const fields = ['headline','subtext','ctaText','ctaLink','country','placement','start','end','status'];
let b = body.id ? byId(state.banners, body.id) : null;
if (!b) { b = { id: `BAN-${Date.now()}` }; state.banners.unshift(b); }
fields.forEach((k) => { if (body[k] !== undefined) b[k] = body[k]; });
if (!b.status) b.status = 'Draft';
logEvent(state, `Banner ${b.id} saved (${b.status}): ${b.headline || ''}`, 'storefront', 'Banner saved');
break;
}
case 'banner-toggle': {
const b = byId(state.banners, id);
if (b) { b.status = b.status === 'Published' ? 'Draft' : 'Published'; logEvent(state, `Banner ${b.id} ${b.status}`, 'storefront', 'Banner ' + b.status); }
break;
}
case 'banner-delete': {
state.banners = (state.banners || []).filter((b) => b.id !== id);
logEvent(state, `Banner ${id} deleted`, 'storefront', 'Banner deleted');
break;
}
case 'announcement-save': {
ensureStorefront(state);
state.announcement = { text: body.text ?? state.announcement.text, on: body.on !== undefined ? !!body.on : state.announcement.on, country: body.country || state.announcement.country, link: body.link ?? state.announcement.link };
logEvent(state, `Announcement bar ${state.announcement.on ? 'ON' : 'OFF'}: ${state.announcement.text}`, 'storefront', 'Announcement updated');
break;
}
case 'popup-save': {
ensureStorefront(state);
state.popup = { ...state.popup, headline: body.headline ?? state.popup.headline, text: body.text ?? state.popup.text, offerCode: body.offerCode ?? state.popup.offerCode, delaySeconds: Number(body.delaySeconds ?? state.popup.delaySeconds) || 0, frequency: body.frequency || state.popup.frequency, on: body.on !== undefined ? !!body.on : state.popup.on };
logEvent(state, `Popup offer ${state.popup.on ? 'ON' : 'OFF'} (${state.popup.offerCode})`, 'storefront', 'Popup updated');
break;
}
case 'page-save': {
ensureStorefront(state);
const pg = (state.pages || []).find((x) => x.slug === body.slug);
if (pg) { if (body.title !== undefined) pg.title = body.title; if (body.body !== undefined) pg.body = body.body; if (body.status) pg.status = body.status; }
else if (body.slug) state.pages.push({ slug: body.slug, title: body.title || body.slug, body: body.body || '', status: body.status || 'Draft' });
logEvent(state, `Page ${body.slug} saved`, 'storefront', 'Page updated');
break;
}
case 'links-save': {
ensureStorefront(state);
const list = (v, fb) => Array.isArray(v) ? v : (typeof v === 'string' && v.trim() ? v.split(',').map((x) => x.trim()).filter(Boolean) : fb);
state.links = { menu: list(body.menu, state.links.menu), footer: list(body.footer, state.links.footer), social: { ...state.links.social, ...(body.social || {}) } };
logEvent(state, 'Menu / footer / social links updated', 'storefront', 'Links updated');
break;
}
case 'coupon-save': {
ensureStorefront(state);
let c = body.id ? byId(state.coupons, body.id) : null;
if (!c) { c = { id: `CPN-${Date.now()}`, used: 0 }; state.coupons.unshift(c); }
['code','audience','status','expiry'].forEach((k) => { if (body[k] !== undefined) c[k] = body[k]; });
if (body.discountType) c.type = body.discountType;
if (body.code) c.code = String(body.code).toUpperCase().replace(/\s+/g, '');
['value','minOrder','usageLimit'].forEach((k) => { if (body[k] !== undefined) c[k] = Math.max(0, Number(body[k]) || 0); });
if (!c.status) c.status = 'Active';
logEvent(state, `Coupon ${c.code} saved (${c.type} ${c.value}, ${c.audience})`, 'offers', 'Coupon saved');
break;
}
case 'coupon-toggle': {
const c = byId(state.coupons, id);
if (c) { c.status = c.status === 'Active' ? 'Paused' : 'Active'; logEvent(state, `Coupon ${c.code} ${c.status}`, 'offers', 'Coupon updated'); }
break;
}
case 'coupon-delete': {
state.coupons = (state.coupons || []).filter((c) => c.id !== id);
logEvent(state, `Coupon ${id} deleted`, 'offers', 'Coupon deleted');
break;
}
case 'campaign-save': {
ensureStorefront(state);
let c = body.id ? byId(state.campaigns, body.id) : null;
if (!c) { c = { id: `CAM-${Date.now()}` }; state.campaigns.unshift(c); }
['name','targetType','target','start','end','status','freeGift'].forEach((k) => { if (body[k] !== undefined) c[k] = body[k]; });
['percent','freeShippingThreshold'].forEach((k) => { if (body[k] !== undefined) c[k] = Math.max(0, Number(body[k]) || 0); });
if (!c.status) c.status = 'Draft';
logEvent(state, `Sale campaign saved: ${c.name} ${c.percent}% on ${c.target}`, 'offers', 'Campaign saved');
break;
}
case 'campaign-toggle': {
const c = byId(state.campaigns, id);
if (c) { c.status = c.status === 'Active' ? 'Paused' : 'Active'; logEvent(state, `Campaign ${c.name} ${c.status}`, 'offers', 'Campaign updated'); }
break;
}
case 'vip-settings': {
ensureStorefront(state);
state.vipSettings = {
thresholds: { VIP: Math.max(0, Number(body.vipThreshold ?? state.vipSettings.thresholds.VIP) || 0), VVIP: Math.max(0, Number(body.vvipThreshold ?? state.vipSettings.thresholds.VVIP) || 0) },
benefits: { ...state.vipSettings.benefits, ...(body.benefits || {}) },
};
logEvent(state, 'VIP tiers / benefits updated', 'vip', 'VIP settings updated');
break;
}
case 'credit-adjust': {
ensureStorefront(state);
const c = byId(state.customers, body.customerId ?? id);
if (!c) return 'BLOCKED:Customer not found for store credit.';
let amount = Number(body.amount) || 0;
if (body.direction === 'deduct') amount = -Math.abs(amount);
if (!amount) return 'BLOCKED:Enter a credit amount.';
if (amount < 0 && creditBalance(state, c.id) + amount < 0) return 'BLOCKED:Store credit balance cannot go below £0.';
const entry = { id: `CRD-${Date.now()}`, customerId: c.id, customerName: c.name, amount: money(amount), balanceAfter: creditBalance(state, c.id) + money(amount), reason: body.reason || 'Manual adjustment', expiry: body.expiry || dateOffset(365), orderId: body.orderId || null, date: dateOffset(0), type: amount > 0 ? 'Credit Added' : 'Credit Deducted' };
state.creditLedger.unshift(entry);
logEvent(state, `Store credit ${amount > 0 ? 'added' : 'deducted'} £${Math.abs(money(amount))} for ${c.name} (${entry.reason})`, 'credit', 'Store credit updated');
break;
}
case 'credit-apply': {
ensureStorefront(state);
const order = byId(state.orders, body.orderId ?? id);
if (!order) return 'BLOCKED:Order not found.';
refreshOrderStatus(order);
const bal = creditBalance(state, order.customerId);
const amount = Math.max(0, Math.min(money(body.amount || bal), bal, order.balance));
if (!amount) return 'BLOCKED:No store credit available or order already paid.';
order.paid = money(order.paid) + amount;
state.creditLedger.unshift({ id: `CRD-${Date.now()}`, customerId: order.customerId, customerName: order.customerName, amount: -amount, balanceAfter: bal - amount, reason: `Applied to order ${order.id}`, expiry: null, orderId: order.id, date: dateOffset(0), type: 'Credit Applied' });
state.payments.unshift({ id: `PAY-${Date.now()}`, orderId: order.id, customerId: order.customerId, amount, currency: 'GBP', method: 'Store Credit', status: 'Completed', reference: `CRD-***${String(Date.now()).slice(-4)}`, date: dateOffset(0), at: new Date().toISOString(), note: 'Store credit applied (sample)' });
refreshOrderStatus(order);
logEvent(state, `Store credit £${amount} applied to ${order.id}`, 'credit', 'Store credit applied');
break;
}
case 'customer-message': {
ensureStorefront(state);
const c = byId(state.customers, body.customerId ?? id);
if (!c) return 'BLOCKED:Customer not found.';
state.customerMessages.unshift({ id: `MSG-${Date.now()}`, customerId: c.id, customerName: c.name, channel: body.channel || 'WhatsApp', offer: body.offer || '', text: body.text || `Offer ${body.offer || ''} sent (sample log)`, date: dateOffset(0), status: 'Sent' });
logEvent(state, `Offer sent to ${c.name} via ${body.channel || 'WhatsApp'} (${body.offer || 'no code'})`, 'customer', 'Offer sent');
break;
}
case 'review-visibility': {
const r = byId(state.reviews, id);
if (r) { r.visibility = body.visibility === 'Hidden' ? 'Hidden' : 'Approved'; logEvent(state, `Review ${r.id} ${r.visibility === 'Hidden' ? 'hidden from website' : 'approved for website'}`, 'review', 'Review visibility updated'); }
break;
}
default:
return applyActionPart2({state,body,ctx,type,id,deps,ensureCad,cadToken,syncRouteDone});
}
return true;
}

}
