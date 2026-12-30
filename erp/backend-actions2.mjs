import { ensureAuthCertificate } from './certificate.mjs';
import { applyDeleteAction } from './delete-records.mjs';
import { SHIPPING_COURIERS, TRACKING_STATUSES, ensureShipping, ensureShipmentTracking, isRealTrackingNumber, normaliseCourier, recordTrackingStatus, updateShipmentTrackingDetails } from './shipping.mjs';

export function applyActionPart2(env) {
const {state,body,ctx,type,id,deps,ensureCad,cadToken,syncRouteDone}=env;
const { dispatchGuard, PO_FLOW, INVOICE_FLOW, advanceOrder, applyPartnerAction, applyRouteModelVendors, bulkImport, byId, byIdOrOrder, dateOffset, detailedRoute, ensureCosting, ensureFeatures, ensureJewellery, ensureStorefront, formatAddress, goldAlertInfo, jobToken, logEvent, money, nextInFlow, orderCosting, referralCodeFor, refreshOrderStatus, resolveAddresses, round3, seedState, buildNilState, syncStage, warrantyInfo, creditBalance, productFields, listField } = deps;
switch (type) {
case 'costing-settings': {
ensureCosting(state);
const cs = state.costingSettings;
if (body.inHouseManufacturing !== undefined) cs.inHouseManufacturing = !!body.inHouseManufacturing;
if (body.profitVisibility) cs.profitVisibility = body.profitVisibility;
['gatewayPct','shippingInsurance','packaging','cadFee','hallmarkFee','freight','duty'].forEach((k) => {
if (body[k] !== undefined) cs[k] = Math.max(0, Number(body[k]) || 0);
});
if (body.provisions) cs.provisions = { ...cs.provisions, ...body.provisions };
logEvent(state, `Costing settings updated (in-house manufacturing ${cs.inHouseManufacturing ? 'ON' : 'OFF'}, profit: ${cs.profitVisibility})`, 'costing', 'Costing settings updated');
break;
}
case 'order-costing': {
ensureCosting(state);
const o = byId(state.orders, body.orderId ?? id);
if (!o) return 'BLOCKED:Order not found.';
if (body.routeModel) { o.routeModel = body.routeModel === 'B' ? 'B' : 'A'; applyRouteModelVendors(o); }
if(body.modelAQuoteCurrency)o.modelAQuoteCurrency=body.modelAQuoteCurrency; if(body.modelAQuote!==undefined)o.quoteCurrencyMigrated=true;
['cac','discount','couponValue','vipDiscount','storeCreditUsed','commission','modelAQuote'].forEach((k) => {
if (body[k] !== undefined) o[k] = Math.max(0, money(body[k]));
});
if (body.affiliatePct !== undefined) o.affiliatePct = Math.max(0, Number(body.affiliatePct) || 0);
if (body.actualWastagePct !== undefined && body.actualWastagePct !== '') o.actualWastagePct = Math.max(0, Number(body.actualWastagePct) || 0);
if (body.expectedWastagePct !== undefined) o.expectedWastagePct = Math.max(0, Number(body.expectedWastagePct) || 0);
if (body.detaraSuppliesMetal !== undefined) o.detaraSuppliesMetal = !!body.detaraSuppliesMetal;
const c = orderCosting(state, o);
if(body.modelAQuote!==undefined){o.modelAQuoteSource=Number(body.modelAQuote)>0?'Manual vendor quote':undefined;if(!Number(body.modelAQuote))o.modelAQuote=undefined;}
logEvent(state, c.quotePending?`Order ${o.id} costing updated — Model A quote pending, profit not calculated`:`Order ${o.id} costing updated — Model ${c.routeModel}, net profit £${c.netProfit} (${c.marginPct}%)`, 'costing', 'Order costing updated');
break;
}
case 'melt-add': {
ensureCosting(state);
const input = Math.max(0, Number(body.inputGrams) || 0);
const output = Math.max(0, Number(body.outputGrams) || 0);
const batch = {
id: `MELT-${Date.now()}`, date: dateOffset(0), metal: body.metal || '18K Gold',
inputGrams: input, outputGrams: output,
lossPct: input > 0 ? Math.round(((input - output) / input) * 1000) / 10 : 0,
refiner: body.refiner || 'Meridian Metals', status: body.status || 'At Refiner',
valueGbp: Math.max(0, money(body.valueGbp)),
};
state.meltingBatches.unshift(batch);
logEvent(state, `Melting batch ${batch.id}: ${input}g → ${output}g ${batch.metal} (${batch.lossPct}% loss)`, 'metal', 'Melting batch recorded');
break;
}
case 'rate-lock': {
ensureCosting(state);
const entry = {
id: `RATE-${Date.now()}`, metal: body.metal || '18K Gold',
rateGbp: Math.max(0, Number(body.rateGbp) || 0),
lockedFor: body.lockedFor || 'Order date lock', date: dateOffset(0),
note: 'Locked — history is never overwritten',
};
state.rateHistory.unshift(entry);
logEvent(state, `Rate locked: ${entry.metal} £${entry.rateGbp}/g (${entry.lockedFor})`, 'costing', 'Rate locked');
break;
}
case 'bulk-import': { const r=bulkImport(state,body); if(r.error) return 'BLOCKED:'+r.error; state._lastImport=r; break; }
case 'route-step': {
const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
order.routeDone=order.routeDone||detailedRoute(state,order).filter(x=>x.status==='Completed').map(x=>x.name);
order.routeSkipped=order.routeSkipped||[];order.routeVendors=order.routeVendors||{};
const step=body.step;
if(body.vendor){
 if(order.routeModel!=='B')return 'BLOCKED:Model A has ONE manufacturer for all stages — per-stage vendor assignment is Model B only. Change the single manufacturer at the top of the route.';
 order.routeVendors[step]=body.vendor;logEvent(state,`Route ${step} for ${order.id} assigned to ${body.vendor}`,'production','Vendor assigned');break;}
const det=detailedRoute(state,order).find(x=>x.name===step);
if(!det)return 'BLOCKED:Unknown route step.';
if(body.action==='skip'){
 if(det.status!=='In Progress')return `BLOCKED:${step} is ${det.status}${det.blockedBy.length?' — waiting for '+det.blockedBy.join(', '):''}. Only the current ready stage can be skipped.`;
 order.routeDone=order.routeDone.filter(x=>x!==step);if(!order.routeSkipped.includes(step))order.routeSkipped.push(step);order.routeEnteredAt=order.routeEnteredAt||{};delete order.routeEnteredAt[step];detailedRoute(state,order).forEach(r=>{if(r.status==='In Progress'&&!order.routeEnteredAt[r.name])order.routeEnteredAt[r.name]=new Date().toISOString()});logEvent(state,`Route step ${step} skipped for ${order.id}`,'production','Stage skipped');break;}
if(body.action==='rework'){
 if(det.status!=='Completed'&&det.status!=='Skipped')return `BLOCKED:${step} is ${det.status} — only a completed or skipped stage can be reopened for rework.`;
 order.routeDone=order.routeDone.filter(x=>x!==step&&x!=='Final QC');order.routeSkipped=order.routeSkipped.filter(x=>x!==step);order.routeEnteredAt=order.routeEnteredAt||{};order.routeEnteredAt[step]=new Date().toISOString();syncStage(state,order.id,4,true);logEvent(state,`Rework: ${step} reopened for ${order.id}`,'production','Rework loop');break;}
if(det.status!=='In Progress')return `BLOCKED:${step} is ${det.status}${det.blockedBy.length?' — complete '+det.blockedBy.join(', ')+' first':''}. Only the current ready stage can be completed.`;
if(step==='Dispatch'){const hm=(state.hallmarks||[]).find(h=>h.orderId===order.id&&h.required&&h.status!=='Hallmarked');if(hm)return `BLOCKED:Dispatch blocked — hallmark ${hm.id} ${hm.status}.`;
 const guard=dispatchGuard(state,order,{override:!!body.adminOverride,role:ctx.role});if(guard)return guard;}
if(!order.routeDone.includes(step))order.routeDone.push(step);
order.routeEnteredAt=order.routeEnteredAt||{};delete order.routeEnteredAt[step];
if(step==='Final QC')(state.qc||[]).filter(q=>q.orderId===order.id).forEach(q=>{q.result='Approved';q.status='Approved';Object.keys(q.checks||{}).forEach(k=>q.checks[k]=true)});
detailedRoute(state,order).forEach(r=>{if(r.status==='In Progress'&&!order.routeEnteredAt[r.name])order.routeEnteredAt[r.name]=new Date().toISOString()});
const stageMap={'CAD':1,'Casting':2,'Setting':3,'Polishing':4,'Final QC':5,'Dispatch':6};
if(stageMap[step])syncStage(state,order.id,stageMap[step]);
logEvent(state,`Route step ${step} completed for ${order.id} — customer tracking updated`,'production','Production stage completed');
state.notifications.unshift({id:'NOT-'+Date.now(),at:new Date().toISOString(),title:'Customer tracking update',message:`Order ${order.id}: ${step} completed. Customer milestone tracking has been updated (email/WhatsApp sending is logged).`,text:`${order.id} ${step} completed`,type:'tracking',read:false});
break;
}
case 'route-model': {const order=byId(state.orders,body.orderId||id);if(order){order.routeModel=body.model==='B'?'B':'A';
 if(body.vendor)order.modelAVendor=String(body.vendor).slice(0,120);
 if(Number(body.modelAQuote)>0){order.modelAQuote=money(body.modelAQuote);order.modelAQuoteSource='Manual vendor quote';}else if(body.modelAQuote!==undefined){order.modelAQuote=undefined;order.modelAQuoteSource=undefined;}
 applyRouteModelVendors(order);
 if(order.routeModel==='B')order.detaraSuppliesMetal=true;
 logEvent(state,`Order ${order.id} route model ${order.routeModel} — ${order.routeModel==='A'?'ONE manufacturer for all stages: '+(order.modelAVendor||'Full-Service Manufacturer')+' (all-in quote)':'split specialist vendors, per-stage assignment'}, vendor assignment + costing recalculated`,'production','Route template changed');}break;}
case 'route-model-vendor': {const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
 if(order.routeModel==='B')return 'BLOCKED:Model B uses per-stage vendor dropdowns — there is no single manufacturer. Switch to Model A first.';
 if(body.vendor)order.modelAVendor=String(body.vendor).slice(0,120);
 if(Number(body.modelAQuote)>0){order.modelAQuote=money(body.modelAQuote);order.modelAQuoteSource='Manual vendor quote';order.quoteCurrencyMigrated=true;}else if(body.modelAQuote!==undefined){order.modelAQuote=undefined;order.modelAQuoteSource=undefined;}
 if(body.modelAQuoteCurrency)order.modelAQuoteCurrency=body.modelAQuoteCurrency;
 applyRouteModelVendors(order);
 logEvent(state,`Order ${order.id} single manufacturer set to ${order.modelAVendor} for ALL stages (${order.modelAQuote?`manual all-in quote ${order.modelAQuoteCurrency||'INR'} ${money(order.modelAQuote)}`:'all-in quote pending — manual entry required'})`,'production','Single manufacturer updated');break;}
case 'personalisation-update': {
const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
const p={...(order.personalisation||{}),
 text:String(body.text??order.personalisation?.text??'').slice(0,60),
 font:['Serif','Script','Sans','Typewriter'].includes(body.font)?body.font:(order.personalisation?.font||'Serif'),
 name:String(body.name??order.personalisation?.name??'').slice(0,60),
 date:String(body.date??order.personalisation?.date??'').slice(0,20),
 photoName:String(body.photoName??order.personalisation?.photoName??'').slice(0,120),
 giftWrap:body.giftWrap!==undefined?!!body.giftWrap:!!order.personalisation?.giftWrap,
 giftMessage:String(body.giftMessage??order.personalisation?.giftMessage??'').slice(0,200),
 sizeLength:String(body.sizeLength??order.personalisation?.sizeLength??'').slice(0,40),
 required:true};
p.status=body.sendPreview?'Preview Sent':'Draft';
if(body.sendPreview&&!p.text&&!p.name&&!p.photoName)return 'BLOCKED:Add engraving text, name or photo before sending the preview.';
order.personalisation=p;if(p.text)order.engraving=p.text;
logEvent(state,`BENAVI personalisation ${p.status} for ${order.id}: "${p.text||p.name}" (${p.font})${p.giftWrap?' + gift wrap':''}`,'personalisation','Personalisation preview');
break;
}
case 'personalisation-approve': {
const order=byId(state.orders,body.orderId||id);if(!order||!order.personalisation)return 'BLOCKED:No personalisation on this order.';
if(order.personalisation.status!=='Preview Sent')return `BLOCKED:Preview is ${order.personalisation.status} — send the preview to the customer first.`;
order.personalisation.status=body.decision==='change'?'Change Requested':'Approved';
order.personalisation.approvedAt=body.decision==='change'?null:new Date().toISOString();
logEvent(state,`Personalisation preview ${order.personalisation.status} for ${order.id}`,'personalisation','Personalisation approval');
break;
}
case 'stone-pair': {
const a=byId(state.diamondInventory,body.stoneId||id);const b=byId(state.diamondInventory,body.pairStoneId);
if(!a||!b||a.id===b.id)return 'BLOCKED:Select two different stones to match as a pair.';
if(a.shape!==b.shape)return `BLOCKED:Pair mismatch — shape ${a.shape} vs ${b.shape}.`;
if(Math.abs(Number(a.carat)-Number(b.carat))>0.02)return `BLOCKED:Pair mismatch — carat ${a.carat} vs ${b.carat} (max 0.02ct difference).`;
if(a.colour!==b.colour||a.clarity!==b.clarity)return `BLOCKED:Pair mismatch — ${a.colour}/${a.clarity} vs ${b.colour}/${b.clarity}.`;
const pairId='PAIR-'+Date.now();a.pairId=pairId;b.pairId=pairId;a.pairSerial=b.serial;b.pairSerial=a.serial;
logEvent(state,`Stone pair matched: ${a.serial} + ${b.serial} (${a.carat}ct ${a.shape} ${a.colour}/${a.clarity})`,'inventory','Stone pair matched');
break;
}
case 'resize-record': {
const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
const from=Number(body.fromSize)||Number(order.size)||0;const to=Number(body.toSize)||0;
if(!to)return 'BLOCKED:Enter the new ring size.';
order.resizeHistory=order.resizeHistory||[];
order.resizeHistory.unshift({fromSize:from,toSize:to,date:dateOffset(0),note:body.note||'Resizing recorded',free:order.resizeHistory.length===0});
order.size=to;order.ringSize=to;
logEvent(state,`Resizing recorded for ${order.id}: US ${from} → US ${to} (${order.resizeHistory.length===1?'first resize free within 60 days':'chargeable'})`,'aftersales','Resizing history');
break;
}
case 'plating-record': {
const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
order.plating={type:body.platingType||'Rhodium',date:dateOffset(0),vendor:body.vendor||'Lustre Polish Works',note:body.note||'Plating done — re-plate advised every 12-18 months for white gold.'};
logEvent(state,`Plating recorded for ${order.id}: ${order.plating.type} by ${order.plating.vendor}`,'production','Plating / rhodium');
break;
}
case 'insurance-valuation': {
const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
const value=money(Number(body.value)||money(order.price)*1.1);
order.insurance={value,certNo:'VAL-'+order.id,date:dateOffset(0),basis:'Replacement value (selling price +10%) for insurance',validYears:2};
logEvent(state,`Insurance valuation ${order.insurance.certNo} for ${order.id}: £${value.toLocaleString('en-GB')}`,'certificate','Insurance valuation');
break;
}
case 'route-photo': {
const order=byId(state.orders,body.orderId||id);if(!order)return 'BLOCKED:Order not found.';
const step=String(body.step||'').slice(0,60);if(!step)return 'BLOCKED:Select the stage for this photo proof.';
if(!body.photo||!String(body.photo).startsWith('data:image'))return 'BLOCKED:Choose a photo first.';
if(String(body.photo).length>900000)return 'BLOCKED:Photo is too large — please upload a smaller/compressed image.';
order.routePhotos=order.routePhotos||[];
order.routePhotos.unshift({src:String(body.photo),name:String(body.photoName||(order.id+'-'+step+'.jpg')).slice(0,120),step,uploadedAt:new Date().toISOString(),via:'ERP stage photo proof'});
order.routePhotos=order.routePhotos.slice(0,30);
logEvent(state,`Photo proof added for ${order.id} — ${step} stage`,'production','Stage photo proof');
break;
}
case 'loose-stone': {
state.meleeParcels=state.meleeParcels||[];
if(body.parcelId){const p=byId(state.meleeParcels,body.parcelId);if(!p)return 'BLOCKED:Loose stone parcel not found.';
 const delta=Number(body.deltaCt)||0;p.weightCt=Math.max(0,Math.round((Number(p.weightCt)+delta)*100)/100);
 p.lowStock=p.weightCt<Number(p.reorderCt||0);
 logEvent(state,`Loose stone parcel ${p.id}: ${delta>0?'+':''}${delta}ct → ${p.weightCt}ct left`,'inventory','Loose stone stock updated');break;}
const parcel={id:'PARCEL-'+Date.now(),origin:body.origin||'Lab-Grown',shape:body.shape||'Round',sizeMm:Number(body.sizeMm)||1.3,
 weightCt:Math.max(0,Number(body.weightCt)||0),stones:Math.max(0,Math.round(Number(body.stones)||0)),
 reorderCt:Math.max(0,Number(body.reorderCt)||1),location:body.location||'DETARA vault',lowStock:false};
parcel.lowStock=parcel.weightCt<parcel.reorderCt;
state.meleeParcels.unshift(parcel);
logEvent(state,`Loose stone parcel added: ${parcel.origin} ${parcel.shape} ${parcel.sizeMm}mm — ${parcel.weightCt}ct`,'inventory','Loose stone stock added');
break;
}
case 'anniversary-remind': {
const c=byId(state.customers,body.customerId||id);if(!c)return 'BLOCKED:Customer not found.';
state.customerMessages=state.customerMessages||[];
state.customerMessages.unshift({id:`MSG-${Date.now()}-anniv`,customerId:c.id,customerName:c.name,channel:'Email + WhatsApp',
 offer:'Anniversary Reminder',text:`Happy anniversary from DETARA, ${c.name} — a matching piece suggestion is ready for you. (Reminder log; live sending in Phase 4.)`,
 date:dateOffset(0),status:'Reminder sent (log)'});
c.anniversaryReminderAt=new Date().toISOString();
logEvent(state,`Anniversary reminder logged for ${c.name} (anniversary ${c.anniversary||'—'})`,'growth','Anniversary reminder');
break;
}
case 'buyback-settings': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:Buyback margin settings are Super Admin only.';
const s=body.settings||{};
state.buybackSettings={...(state.buybackSettings||{}),
 metalPctByKarat:{...((state.buybackSettings||{}).metalPctByKarat||{}),...(s.metalPctByKarat||{})},
 diamondPct:{...((state.buybackSettings||{}).diamondPct||{}),...(s.diamondPct||{})},
 ageDeductionPctPerYear:Math.max(0,Number(s.ageDeductionPctPerYear??state.buybackSettings?.ageDeductionPctPerYear??2)),
 maxAgeDeductionPct:Math.max(0,Math.min(90,Number(s.maxAgeDeductionPct??state.buybackSettings?.maxAgeDeductionPct??20))),
 deductionPct:Math.max(0,Math.min(90,Number(s.deductionPct??state.buybackSettings?.deductionPct??5))),
 makingValue:0};
logEvent(state,'Buyback margin settings updated (making value stays zero)','buyback','Buyback settings');
break;
}
case 'buyback-record': {
ensureStorefront(state);ensureJewellery(state);
const c=byId(state.customers,body.customerId);if(!c)return 'BLOCKED:Select the customer for old gold exchange / buyback.';
const metal=body.metal||'18K Gold';const weight=Math.max(0,Number(body.weight)||0);
if(!weight)return 'BLOCKED:Enter old gold weight in grams.';
const bs=state.buybackSettings||{metalPctByKarat:{},diamondPct:{},ageDeductionPctPerYear:2,maxAgeDeductionPct:20,deductionPct:5};
const rate=Number((state.metalLiveRates||{})[metal])||0;
const karat=body.karat||metal;
const metalPct=body.metalPct!==undefined&&body.metalPct!==''?Math.max(0,Math.min(100,Number(body.metalPct))):Number((bs.metalPctByKarat||{})[karat]??(bs.metalPctByKarat||{})[metal]??80);
const origin=body.diamondOrigin==='Natural'?'Natural':'Lab-Grown';
const certified=!!body.certified;
const diamondKey=origin==='Natural'?(certified?'naturalCertified':'naturalNoCertificate'):(certified?'labCertified':'labNoCertificate');
const baseDiamondPct=body.diamondPct!==undefined&&body.diamondPct!==''?Number(body.diamondPct):Number((bs.diamondPct||{})[diamondKey]??35);
const ageYears=Math.max(0,Number(body.ageYears)||0);
const ageDeduction=Math.min(Number(bs.maxAgeDeductionPct)||20,ageYears*(Number(bs.ageDeductionPctPerYear)||0));
const diamondPct=Math.max(0,Math.min(100,baseDiamondPct-ageDeduction));
const diamondValue=Math.max(0,Number(body.diamondValue)||0);
const metalPart=money(weight*rate*metalPct/100);
const diamondPart=money(diamondValue*diamondPct/100);
const subtotal=metalPart+diamondPart;
const deductionPct=Number(bs.deductionPct)||0;
const deduction=money(subtotal*deductionPct/100);
const total=subtotal-deduction;const kind=body.kind==='Buyback'?'Buyback':'Old Gold Exchange';
const rec={id:`BB-${Date.now()}`,kind,customerId:c.id,customerName:c.name,orderId:body.orderId||null,metal,karat,weight,rateGbp:rate,metalPct,metalPart,
 diamondOrigin:origin,certified,ageYears,baseDiamondPct,ageDeductionPct:ageDeduction,diamondPct,diamondValue,diamondPart,
 makingValue:0,subtotal,deductionPct,deduction,total,status:'Pending Admin Approval',date:dateOffset(0),
 stockStatus:'With Customer',resaleValue:null,profitLoss:null,history:[{at:new Date().toISOString(),event:'Record created — valuation',amount:total,party:c.name}],note:body.note||'Assay + certificate/hallmark checked before payment. Making charges value: zero.'};
state.buybacks=state.buybacks||[];state.buybacks.unshift(rec);
logEvent(state,`${kind} ${rec.id} for ${c.name}: customer gets £${total.toLocaleString('en-GB')} — pending admin approval`,'buyback','Old gold exchange / buyback');
break;
}
case 'buyback-approve': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:Only the Super Admin can approve buyback / exchange.';
const rec=byId(state.buybacks||[],body.id||id);if(!rec)return 'BLOCKED:Buyback record not found.';
if(rec.status!=='Pending Admin Approval')return `BLOCKED:Buyback is ${rec.status}.`;
if(body.decision==='reject'){rec.status='Rejected';(rec.history=rec.history||[]).push({at:new Date().toISOString(),event:'Rejected by Super Admin',amount:0,party:rec.customerName});logEvent(state,`Buyback ${rec.id} rejected by admin`,'buyback','Buyback rejected');break;}
rec.status=rec.kind==='Buyback'?'Paid to Customer':'Store Credit Issued';
rec.stockStatus='In Buyback Stock';rec.approvedAt=new Date().toISOString();rec.paymentMethod=body.paymentMethod||(rec.kind==='Buyback'?'Bank Transfer':'Store Credit');rec.receiptStatus='Not Started';
state.metalLedger.unshift({id:`MET-${Date.now()}`,date:dateOffset(0),metal:rec.metal,type:rec.kind,party:rec.customerName,karigar:'',gramsIn:rec.weight,gramsOut:0,wastageGrams:0,orderId:rec.orderId,note:`${rec.kind} ${rec.id} — old gold into metal account`,rateGbp:rec.rateGbp});
if(rec.kind!=='Buyback')state.creditLedger.unshift({id:`CRD-${Date.now()}`,customerId:rec.customerId,customerName:rec.customerName,amount:rec.total,balanceAfter:creditBalance(state,rec.customerId)+rec.total,reason:`Old gold exchange ${rec.id}`,expiry:dateOffset(365),orderId:rec.orderId,date:dateOffset(0),type:'Credit Added'});
state.payments.unshift({id:`PAY-${Date.now()}`,orderId:rec.orderId||null,customerId:rec.customerId,customer:rec.customerName,party:rec.customerName,amount:rec.total,currency:'GBP',method:rec.paymentMethod,status:'Completed',direction:'Out',type:rec.kind==='Buyback'?'Buyback Payout':'Store Credit Issued',buybackId:rec.id,reference:rec.id,date:dateOffset(0),at:new Date().toISOString(),note:`${rec.kind} ${rec.id} — paid to customer`});
(rec.history=rec.history||[]).push({at:new Date().toISOString(),event:'Approved — '+(rec.kind==='Buyback'?'paid to customer':'store credit issued')+' + gold in Buyback Stock + Metal Account IN',amount:rec.total,party:rec.customerName});
logEvent(state,`Buyback ${rec.id} approved — £${rec.total.toLocaleString('en-GB')} (${rec.status}), gold in buyback stock`,'buyback','Buyback approved');
break;
}
case 'buyback-resale': {
const rec=byId(state.buybacks||[],body.id||id);if(!rec)return 'BLOCKED:Buyback record not found.';
if(rec.stockStatus!=='In Buyback Stock')return `BLOCKED:Stock is ${rec.stockStatus} — approve the buyback first.`;
rec.resaleMode=body.mode==='Melt'?'Melt':'Resale';
// Vendor: pick from Vendors list, or add a new buyer/refiner/manufacturer inline.
let vendor=null;
if(body.newVendor&&String(body.newVendor.name||'').trim()){
 const vname=String(body.newVendor.name).trim();
 const vcat=['Buyer','Refiner','Manufacturer'].includes(body.newVendor.category)?body.newVendor.category:(rec.resaleMode==='Melt'?'Refiner':'Buyer');
 vendor=(state.vendors||[]).find(v=>String(v.name).trim().toLowerCase()===vname.toLowerCase());
 if(!vendor){vendor={id:`VEND-${Date.now()}`,name:vname,category:vcat,country:body.newVendor.country||(vcat==='Manufacturer'?'India':'UK'),currency:vcat==='Manufacturer'?'INR':'GBP',score:90,jobs:0,rejections:0,terms:'Net 30',turnaround:'7 days',turnaroundDays:7,status:'Active'};state.vendors.unshift(vendor);}
}else if(body.vendorId){vendor=(state.vendors||[]).find(v=>v.id===body.vendorId||v.name===body.vendorId)||null;
 if(!vendor)return 'BLOCKED:Selected vendor not found — pick from the Vendors list or add a new vendor.';}
// Value auto-suggested from metal weight x current rate when not typed.
const liveRate=Number((state.metalLiveRates||{})[rec.metal])||Number(rec.rateGbp)||0;
const suggestedValue=money((Number(rec.weight)||0)*liveRate);
const resaleValue=money(Number(body.resaleValue)||suggestedValue);if(!resaleValue)return 'BLOCKED:Enter resale / melt value.';
rec.resaleValue=resaleValue;rec.suggestedValue=suggestedValue;rec.suggestedRateGbp=liveRate;
rec.profitLoss=money(resaleValue-rec.total);
rec.stockStatus=rec.resaleMode==='Melt'?'Sent for Melt — Awaiting Refiner Payment':'Resold — Awaiting Buyer Payment';
rec.resaleVendorId=vendor?vendor.id:null;rec.resaleVendorCategory=vendor?(vendor.category||''):null;
rec.resaleParty=vendor?vendor.name:(body.party||(rec.resaleMode==='Melt'?'Refiner':'Buyer'));rec.resaleAt=new Date().toISOString();rec.receiptStatus='Awaiting Payment';
state.metalLedger.unshift({id:`MET-${Date.now()}`,date:dateOffset(0),metal:rec.metal,type:rec.resaleMode==='Melt'?'Buyback Melt':'Buyback Resale',party:rec.resaleParty,karigar:'',gramsIn:0,gramsOut:rec.weight,wastageGrams:0,orderId:rec.orderId,note:`Buyback ${rec.id} ${rec.resaleMode.toLowerCase()} — value £${resaleValue}, payment awaited from ${rec.resaleParty}`,rateGbp:rec.rateGbp});
state.payments.unshift({id:`PAY-${Date.now()}`,orderId:rec.orderId||null,customerId:rec.customerId,customer:rec.resaleParty,party:rec.resaleParty,vendorId:rec.resaleVendorId,amount:resaleValue,currency:'GBP',method:rec.resaleMode,status:'Awaiting Payment',direction:'In',type:'Buyback Receivable',buybackId:rec.id,reference:rec.id,date:dateOffset(0),at:new Date().toISOString(),note:`${rec.resaleMode} receivable — ${rec.resaleParty} payment due`});
(rec.history=rec.history||[]).push({at:new Date().toISOString(),event:rec.resaleMode+' agreed — stock OUT, Metal Ledger OUT, receivable created',amount:resaleValue,party:rec.resaleParty});
logEvent(state,`Buyback ${rec.id} ${rec.resaleMode.toLowerCase()} agreed £${resaleValue.toLocaleString('en-GB')} with ${rec.resaleParty} — stock out, metal ledger out, payment awaited. Expected profit/loss £${rec.profitLoss.toLocaleString('en-GB')}`,'buyback','Buyback resale / melt');
break;
}
case 'buyback-receive': {
const rec=byId(state.buybacks||[],body.id||id);if(!rec)return 'BLOCKED:Buyback record not found.';
if(rec.receiptStatus!=='Awaiting Payment')return `BLOCKED:Receipt is ${rec.receiptStatus||'not started'} — record resale/melt first.`;
const received=money(Number(body.receivedAmount)||rec.resaleValue||0);
rec.receivedAmount=received;rec.receivedAt=new Date().toISOString();rec.receiptStatus='Payment Received';
rec.profitLoss=money(received-rec.total);rec.stockStatus=rec.resaleMode==='Melt'?'Melted — Closed':'Resold — Closed';rec.status='Closed';
const _rcv=(state.payments||[]).find(x=>x.buybackId===rec.id&&x.type==='Buyback Receivable'&&x.status==='Awaiting Payment');
if(_rcv){_rcv.status='Completed';_rcv.amount=received;_rcv.receivedAt=rec.receivedAt;_rcv.note=`Payment received from ${rec.resaleParty||'buyer/refiner'} — buyback ${rec.id} closed, P/L £${rec.profitLoss}`;}
else state.payments.unshift({id:`PAY-${Date.now()}`,orderId:rec.orderId||null,customer:rec.resaleParty,party:rec.resaleParty,amount:received,currency:'GBP',method:rec.resaleMode||'Resale',status:'Completed',direction:'In',type:'Buyback Receivable',buybackId:rec.id,reference:rec.id,date:dateOffset(0),at:new Date().toISOString(),note:'Payment received — buyback closed'});
(rec.history=rec.history||[]).push({at:new Date().toISOString(),event:'Payment received — Closed, final profit/loss',amount:received,party:rec.resaleParty||'Buyer/Refiner',profitLoss:rec.profitLoss});
logEvent(state,`Buyback ${rec.id} closed — £${received.toLocaleString('en-GB')} received from ${rec.resaleParty||'buyer/refiner'}, final profit/loss £${rec.profitLoss.toLocaleString('en-GB')}`,'buyback','Buyback closed');
break;
}
case 'salesperson-save': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:Salespeople are managed by the Super Admin in Settings / Users.';
ensureFeatures(state);
const name=String(body.name||'').trim().slice(0,80);
const email=String(body.email||'').trim().toLowerCase().slice(0,120);
const phone=String(body.phone||'').trim().slice(0,40);
const commissionPct=Math.max(0,Math.min(50,Number(body.commissionPct)||0));
const monthlyTarget=Math.max(0,Math.min(10000000,Number(body.monthlyTarget)||0));
if(!name) return 'BLOCKED:Salesperson name is required.';
if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'BLOCKED:Enter a valid salesperson email.';
const existing=body.id ? state.salespeople.find(x=>x.id===body.id) : null;
if(body.id&&!existing) return 'BLOCKED:Salesperson not found. Refresh Settings and try again.';
const duplicate=state.salespeople.find(x=>x!==existing&&(x.name.toLowerCase()===name.toLowerCase()||(email&&String(x.email||'').toLowerCase()===email)));
if(duplicate) return 'BLOCKED:This salesperson name or email already exists.';
if(existing){
  const oldName=existing.name;
  existing.name=name;existing.email=email;existing.phone=phone;existing.commissionPct=commissionPct;existing.monthlyTarget=monthlyTarget;existing.active=body.active!==false;existing.updatedAt=new Date().toISOString();
  if(oldName!==name){
    (state.orders||[]).forEach(o=>{if(o.salesperson===oldName)o.salesperson=name});
    (state.customers||[]).forEach(c=>{if(c.salesperson===oldName)c.salesperson=name});
    (state.leads||[]).forEach(l=>{if(l.owner===oldName)l.owner=name});
    (state.consultations||[]).forEach(c=>{if(c.owner===oldName)c.owner=name});
  }
  logEvent(state,`Salesperson updated: ${name} (${existing.active?'Active':'Inactive'})`,'settings','Salesperson updated');
}else{
  const next=state.salespeople.reduce((m,x)=>Math.max(m,Number(String(x.id||'').replace(/\D/g,''))||0),0)+1;
  state.salespeople.push({id:'SP-'+String(next).padStart(3,'0'),name,email,phone,commissionPct,monthlyTarget,active:body.active!==false,createdAt:new Date().toISOString()});
  logEvent(state,`Salesperson added: ${name}`,'settings','Salesperson added');
}
break;
}
case 'salesperson-payout': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:Salesperson commission payout is Super Admin only.';
ensureFeatures(state);
const sp=(state.salespeople||[]).find(x=>x.id===body.salespersonId);
if(!sp) return 'BLOCKED:Salesperson not found.';
const amount=money(Number(body.amount)||0);
if(amount<=0) return 'BLOCKED:Enter a payout amount.';
const earned=(state.orders||[]).filter(o=>o.salespersonId===sp.id||o.salesperson===sp.name)
  .reduce((a,o)=>a+money(orderCosting(state,o).salespersonCommission),0);
const paidOut=(state.salespersonPayouts||[]).filter(x=>x.salespersonId===sp.id&&/Paid/.test(String(x.status||'')))
  .reduce((a,x)=>a+money(x.amount),0);
const balance=Math.max(0,money(earned-paidOut));
if(amount>balance) return `BLOCKED:Payout £${amount} is more than commission balance £${balance}.`;
const payout={id:'SPPAY-'+String((state.salespersonPayouts||[]).length+1).padStart(3,'0'),salespersonId:sp.id,salespersonName:sp.name,amount,method:String(body.method||'Bank Transfer').slice(0,40),reference:String(body.reference||'').slice(0,80),status:'Paid',date:dateOffset(0),at:new Date().toISOString()};
state.salespersonPayouts.unshift(payout);
state.payments.unshift({id:`PAY-${Date.now()}`,orderId:null,customer:sp.name,party:sp.name,salespersonId:sp.id,amount,currency:'GBP',method:payout.method,status:'Completed',direction:'Out',type:'Salesperson Commission Payout',reference:payout.reference||payout.id,date:dateOffset(0),at:new Date().toISOString(),note:`Employee commission payout to ${sp.name}`});
logEvent(state,`Salesperson commission payout paid: ${sp.name} £${amount} via ${payout.method}`,'settings','Salesperson payout');
break;
}
case 'live-mode': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:Only the Super Admin can switch Live Mode.';
if (!body.enabled && state.dataNilVersion) return 'BLOCKED:Live Mode cannot be turned OFF after the live data start — sample data must never return.';
state.liveMode = !!body.enabled;
state.liveModeAt = state.liveMode ? new Date().toISOString() : null;
logEvent(state, state.liveMode ? 'LIVE MODE ON — sample data will never re-add; Reset is protected.' : 'Live Mode off — sample-data behaviour restored.', 'settings', 'Live Mode ' + (state.liveMode ? 'ON' : 'OFF'));
break;
}
case 'reset': {
if (ctx.role !== 'Super Admin') return 'BLOCKED:Reset is Super Admin only.';
if (state.liveMode && body.confirm !== 'RESET') return 'BLOCKED:Live Mode is ON — Reset is protected. Type RESET to confirm clearing all live records (settings and rate card are kept; sample data never returns).';
const fresh = state.liveMode ? buildNilState(state) : seedState();
fresh._rev = (state._rev || 0) + 1;
Object.keys(state).forEach((key) => delete state[key]);
Object.assign(state, fresh);
logEvent(state, state.liveMode ? 'Live records cleared — settings and rate card kept.' : 'Sample data reset', 'reset', 'Data reset');
break;
}

case 'shipment-checklist': {
const sh = byIdOrOrder(state.shipments, id);
if (sh && body.item) {
sh.checklist = sh.checklist || {};
sh.checklist[body.item] = !sh.checklist[body.item];
logEvent(state, `Packaging checklist ${sh.orderId}: ${body.item} ${sh.checklist[body.item] ? 'done' : 'pending'}`, 'dispatch', 'Packaging updated');
if (body.item === 'warrantyCard' && sh.checklist.warrantyCard) { const o = byId(state.orders, sh.orderId); if (o && !(o.warrantyCard && o.warrantyCard.number)) o.warrantyCard = { number: `DET-WAR-${sh.orderId}`, issuedAt: new Date().toISOString() }; }
}
break;
}
case 'notification-read': {
(state.notifications || []).forEach((n) => { if (!id || n.id === id) n.read = true; });
break;
}
case 'create-record': {
const kind = body.kind; const f = body.fields || {};
const nid = (pre) => `${pre}-${Date.now()}`;
const order = byId(state.orders, f.orderId) || state.orders[0];
const cust = order ? byId(state.customers, order.customerId) : state.customers[0];
const need = (v, label) => { if (!String(v || '').trim()) return `BLOCKED:${label} is required.`; return null; };
let err = null;
switch (kind) {
case 'category': err = need(f.name,'Category name'); if (err) return err;
if ((state.categories||[]).some(c=>c.name.toLowerCase()===String(f.name).trim().toLowerCase())) return 'BLOCKED:Category already exists.';
state.categories.push({name:String(f.name).trim(),pricingMode:f.pricingMode||'Centre Diamond',note:f.note||'',status:f.status||'Live'}); break;
case 'vendor': err = need(f.name,'Vendor name'); if (err) return err;
state.vendors.unshift({id:nid('VEND'),name:f.name,category:f.category||'Manufacturer',country:f.country||'India',currency:f.currency||((f.country&&f.country!=='India')?'GBP':'INR'),score:90,jobs:0,rejections:0,terms:f.terms||'Net 30',turnaround:f.turnaround||'7 days',turnaroundDays:7,status:'Active'}); break;
case 'cad': state.cadJobs.unshift({id:nid('CAD'),orderId:order.id,customerId:order.customerId,designer:f.designer||'',revision:1,status:f.designer?'Assigned':'Created',due:dateOffset(5),dueDate:dateOffset(5),files:[],renders:[],cadFiles:[],specs:{},revisions:[{revision:1,status:f.designer?'Assigned':'Created',files:[],renders:0,at:new Date().toISOString(),note:''}],approval:{status:'Not Sent',token:'',sentAt:'',decidedAt:'',comment:''},setting:order.setting,shape:order.shape,carat:order.carat}); break;
case 'requirement': err = need(f.item,'Stone / item'); if (err) return err;
state.requirements.unshift({id:nid('REQ'),orderId:order.id,customerId:order.customerId,item:f.item,shape:f.shape||order.shape,carat:Number(f.carat)||order.carat,origin:f.origin||order.origin,colour:'E',clarity:'VVS2',cut:'Excellent',quantity:1,qty:1,status:'Open',due:dateOffset(7),dueDate:dateOffset(7),budget:Number(f.budget)||0}); break;
case 'material': err = need(f.item,'Material item'); if (err) return err;
state.materials.unshift({id:nid('MAT'),item:f.item,name:f.item,orderId:order.id,ownership:f.ownership||'DETARA-Owned',custody:f.custody||'DETARA vault',vendor:f.vendor||'',vendorId:'',issued:Number(f.issued)||0,consumed:0,returned:0,loss:Number(f.issued)||0,unit:f.unit||'g',note:'Material issue note created in DETARA ERP.'}); break;
case 'qc': state.qc.unshift({id:nid('QC'),orderId:order.id,inspector:f.inspector||'Verify QC Labs',date:dateOffset(0),checks:{dimensions:false,stoneSecurity:false,polish:false,hallmark:false,certificateMatch:false,finalInspection:false},result:'Pending',status:'Pending',notes:f.notes||'New inspection.'}); break;
case 'shipment': {
if ((state.shipments||[]).some(sh=>sh.orderId===order.id)) return 'BLOCKED:A shipment checklist already exists for this order.';
const shipment={id:nid('SHP'),orderId:order.id,customerId:order.customerId,customer:order.customer||order.customerName||'',country:order.country||(cust?cust.country:'UK'),city:order.city||(cust?cust.city:''),shippingAddress:order.shippingAddress?{...order.shippingAddress}:undefined,address:order.shippingAddress?formatAddress(order.shippingAddress):'',destination:order.shippingAddress?formatAddress(order.shippingAddress):'',courier:'DHL',carrier:'DHL',trackingNumber:'',tracking:'Tracking pending',trackingMasked:'Tracking pending',trackingLink:'',aftershipLink:'',aftershipSlug:'dhl',aftershipTrackingId:'',trackingStatus:'Packed',previousTrackingStatus:'',delayed:false,delayReason:'',trackingSource:'Manual',trackingHistory:[{status:'Packed',at:new Date().toISOString(),source:'Manual',note:'Checklist progress — courier and tracking appear after dispatch.'}],trackingUpdatedAt:new Date().toISOString(),status:'Ready',dispatchedAt:null,deliveredAt:null,eta:dateOffset(4),checklist:{qcPassed:false,certificateIncluded:false,invoiceIncluded:false,packagingSealed:false,addressVerified:false,hallmarkChecked:false,giftPack:false,warrantyCard:false}};
state.shipments.unshift(shipment); break; }
case 'certificate': if (!String(f.certNo||'').trim()) { order.certificateRequested=false; order.cert='No Certificate'; order.certificate='No Certificate'; order.certNo=''; logEvent(state, `GIA/IGI certificate not requested for ${order.id} — production and dispatch continue; DETARA Assurance Certificate softcopy will still be issued`, 'certificate', 'Certificate optional'); break; }
if ((state.certificates||[]).some(c=>String(c.certNo).toLowerCase()===String(f.certNo).trim().toLowerCase())) return `BLOCKED:Certificate ${f.certNo} is already in the vault.`;
{ const stone=(state.diamondInventory||[]).find(x=>x.serial===String(f.stoneSerial||'').trim()||x.certNo===f.certNo);
  if (f.stoneSerial && !stone) return `BLOCKED:Stone serial ${f.stoneSerial} not found in Diamond Inventory.`;
  if (stone && stone.allocatedOrderId && stone.allocatedOrderId!==order.id) return `BLOCKED:Stone ${stone.serial} is already allocated to ${stone.allocatedOrderId}.`;
  const cert={id:nid('CERT'),orderId:order.id,customerId:order.customerId,customerName:order.customerName,lab:f.lab||'IGI',certNo:String(f.certNo).trim(),shape:f.shape||order.shape,carat:Number(f.carat)||order.carat,origin:order.origin,colour:f.colour||'E',clarity:f.clarity||'VVS2',cut:f.cut||'Excellent',verifyStatus:'Pending',verifyLink:'#verify-certificate',sentToCustomer:false,status:'Ready to Issue',mismatch:false,stoneSerial:stone?stone.serial:(f.stoneSerial||''),stoneId:stone?stone.id:null};
  if (stone){stone.allocatedOrderId=order.id;stone.status='Allocated';stone.certNo=cert.certNo;stone.lab=cert.lab;}
  state.certificates.unshift(cert); }
break;
case 'hallmark': state.hallmarks.unshift({id:nid('HM'),orderId:order.id,item:f.item||order.setting+' ring',metal:f.metal||order.metal,purity:'750',weight:Number(f.weight)||order.weight||4,assayOffice:f.assayOffice||'London Assay Office',sponsorMark:'DTR',required:true,status:'Sent to Assay',sentDate:dateOffset(0),dueDate:dateOffset(5),note:'Hallmark required before sale/dispatch.'}); break;
case 'stone': state.diamondInventory.unshift({id:nid('DIA'),serial:'STN-***'+String(Date.now()).slice(-4),shape:f.shape||'Round',carat:Number(f.carat)||1,origin:f.origin||'Lab-Grown',colour:f.colour||'E',clarity:f.clarity||'VVS2',cut:'Excellent',lab:f.lab||'IGI',certNo:f.certNo||'',cost:Number(f.cost)||0,status:'Available',allocatedOrderId:null,location:'DETARA vault'}); break;
case 'aftersales': err = need(f.issue,'Issue detail'); if (err) return err;
state.afterSales.unshift({id:nid('AS'),orderId:order.id,customerName:order.customerName,type:f.type||'Repair',issue:f.issue,cost:Number(f.cost)||0,status:'Received',freeResizeEligible:f.type==='Resizing',warrantyYears:2,opened:dateOffset(0),due:dateOffset(7),commsNote:'Ticket created in DETARA ERP.'}); break;
case 'return': err = need(f.reason,'Return reason'); if (err) return err;
{ const pers = f.personalised==='Yes';
state.returns.unshift({id:nid('RET'),orderId:order.id,customerName:order.customerName,reason:f.reason,detail:f.detail||'',personalised:pers,rule:pers?'Personalised item: return only for manufacturing defect.':'Standard item: 30-day return if unworn, certificate + hallmark intact.',status:'Under Review',refundAmount:0,opened:dateOffset(0)}); } break;
case 'customs': { const dest=f.destination||(cust?cust.country:'Norway'); const declared=money(order.price/1.25);
state.customs.unshift({id:nid('CUS'),orderId:order.id,destination:dest,scheme:dest==='Norway'?'Norway VOEC (VAT at checkout, DDP)':'UK import VAT (DDP)',hsCode:/silver/i.test(order.metal||'')?'7113.11':'7113.19',incoterm:'DDP',currency:'GBP',declaredValue:declared,exVatValue:declared,vatBackend:money(order.price-declared),dutyBackend:0,voecNumber:dest==='Norway'?'VOEC-***'+String(Date.now()).slice(-4):'',documents:{commercialInvoice:false,certificate:false,packingList:false,hallmarkNote:false},status:'Preparing Documents'}); } break;
case 'lead': err = need(f.name,'Lead name'); if (err) return err;
state.leads.unshift({id:nid('LEAD'),name:f.name,country:f.country||'Norway',source:f.source||'Ring Builder',interest:f.interest||'',followUp:'New Lead',temperature:f.temperature||'Warm',nextFollowUp:dateOffset(2),owner:f.owner||'Amara'}); break;
case 'invoice': err = need(f.vendor,'Vendor'); if (err) return err;
state.invoices.unshift({id:nid('INV'),vendor:f.vendor,vendorId:'',orderId:order.id,milestone:f.milestone||'30% Advance',milestonePct:Number(String(f.milestone||'30').replace(/[^0-9]/g,''))||30,amount:Number(f.amount)||0,currency:f.currency||((state.vendors.find(v=>v.name===f.vendor)||{}).currency)||'INR',currencyMigrated:true,status:'Submitted',submittedDate:dateOffset(0),dueDate:dateOffset(14),reference:'INV-***'+String(Date.now()).slice(-4)}); break;
default: return 'BLOCKED:Unknown record type.';
}
logEvent(state, `New ${kind} record created in ERP`, kind, 'Record created');
break;
}

case 'consultation-create': {
 ensureFeatures(state);
 const cust=byId(state.customers,body.customerId);
 const name=String(body.customerName||body.name||(cust&&cust.name)||'').trim();
 if(!name)return 'BLOCKED:Customer name is required for a consultation.';
 const cons={id:'CONS-'+Date.now(),customerId:cust?cust.id:'',customerName:name.slice(0,80),
  email:String(body.email||(cust&&cust.email)||'').slice(0,120),phone:String(body.phone||(cust&&cust.phone)||'').slice(0,40),
  country:String(body.country||(cust&&cust.country)||'UK').slice(0,40),
  channel:['Video','Phone','In Store'].includes(body.channel)?body.channel:'Video',
  topic:String(body.topic||'Engagement Ring').slice(0,80),status:'Requested',
  date:/^\d{4}-\d{2}-\d{2}$/.test(String(body.date||''))?body.date:dateOffset(2),
  time:String(body.time||'11:00').slice(0,10),timezone:String(body.timezone||'Europe/London').slice(0,40),
  owner:String(body.owner||'Amara').slice(0,40),notes:String(body.notes||'').slice(0,300),reminderLog:[],createdAt:dateOffset(0)};
 state.consultations.unshift(cons);
 logEvent(state,`Consultation requested: ${cons.customerName} (${cons.channel}, ${cons.topic}) on ${cons.date} ${cons.time}`,'consultation','Consultation requested');
 return {consultation:cons};
}
case 'consultation-status': {
 ensureFeatures(state);
 const cons=byId(state.consultations,id); if(!cons)return 'BLOCKED:Consultation not found.';
 const flow=['Requested','Confirmed','Completed','No Show','Cancelled'];
 const target=body.status&&flow.includes(body.status)?body.status:flow[Math.min(flow.indexOf(cons.status)+1,flow.length-1)];
 cons.status=target;
 logEvent(state,`Consultation ${cons.id} (${cons.customerName}) → ${target}`,'consultation','Consultation updated');
 break;
}
case 'consultation-remind': {
 ensureFeatures(state);
 const cons=byId(state.consultations,id); if(!cons)return 'BLOCKED:Consultation not found.';
 cons.reminderLog=cons.reminderLog||[];
 cons.reminderLog.unshift({at:new Date().toISOString(),channel:'Email + WhatsApp',status:'Reminder sent (log)'});
 state.notifications.unshift({id:'NOT-'+Date.now(),at:new Date().toISOString(),title:'Consultation reminder',message:`Reminder logged for ${cons.customerName}: ${cons.channel} consultation on ${cons.date} ${cons.time} (${cons.timezone}).`,text:`Consultation reminder — ${cons.customerName}`,type:'consultation',read:false});
 logEvent(state,`Consultation reminder logged for ${cons.customerName} (${cons.date} ${cons.time})`,'consultation','Consultation reminder');
 break;
}
case 'gold-rate-save': {
 ensureFeatures(state);
 const rate=Number(body.rate); if(!(rate>0))return 'BLOCKED:Enter a valid gold rate (£/g).';
 if(body.thresholdPct!==undefined&&Number(body.thresholdPct)>0)state.goldRates.thresholdPct=Math.min(20,Number(body.thresholdPct));
 state.goldRates.current=Math.round(rate*100)/100;
 state.goldRates.history.push({date:dateOffset(0),rate:state.goldRates.current,note:String(body.note||'Updated in Settings').slice(0,100)});
 state.goldRates.history=state.goldRates.history.slice(-30);
 const info=goldAlertInfo(state);
 logEvent(state,`Gold rate updated to £${state.goldRates.current}/g — ${info.message}`,'gold',info.alert?'Gold rate alert':'Gold rate updated');
 return {goldAlert:info};
}
case 'referral-create': {
 ensureFeatures(state);
 const cust=byId(state.customers,body.referrerCustomerId||body.customerId);
 const referredName=String(body.referredName||body.name||'').trim();
 if(!referredName)return 'BLOCKED:Referred customer name is required.';
 const ref={id:'REF-'+Date.now(),referrerCustomerId:cust?cust.id:'',referrerName:cust?cust.name:String(body.referrerName||'Customer').slice(0,80),
  code:cust?(cust.referralCode||referralCodeFor(cust,0)):String(body.code||'DET-REF').slice(0,40),
  referredName:referredName.slice(0,80),referredEmail:String(body.referredEmail||body.email||'').slice(0,120),
  benefit:String(body.benefit||'£50 store credit each on first order').slice(0,120),
  benefitAmount:Math.max(0,Number(body.benefitAmount)||50),status:'Pending',date:dateOffset(0)};
 state.referrals.unshift(ref);
 logEvent(state,`Referral recorded: ${ref.referrerName} → ${ref.referredName} (${ref.code})`,'referral','Referral recorded');
 return {referral:ref};
}
case 'referral-status': {
 ensureFeatures(state);
 const ref=byId(state.referrals,id); if(!ref)return 'BLOCKED:Referral not found.';
 const flow=['Pending','Ordered','Credit Issued','Expired'];
 ref.status=body.status&&flow.includes(body.status)?body.status:flow[Math.min(flow.indexOf(ref.status)+1,flow.length-1)];
 logEvent(state,`Referral ${ref.id} (${ref.referredName}) → ${ref.status}`,'referral','Referral updated');
 break;
}
case 'job-qr-complete': {
 ensureFeatures(state);
 const order=(state.orders||[]).find(o=>o.jobToken&&o.jobToken===String(body.token||''));
 if(!order)return 'BLOCKED:Job link invalid or expired. Please ask the DETARA team for a new job sheet.';
 order.routeDone=order.routeDone||detailedRoute(state,order).filter(x=>x.status==='Completed').map(x=>x.name);
 order.routeSkipped=order.routeSkipped||[];
 const detList=detailedRoute(state,order);
 const step=body.step||(detList.find(x=>x.status==='In Progress')||{}).name;
 const det=detList.find(x=>x.name===step);
 if(!det)return 'BLOCKED:No stage is ready to complete on this job.';
 if(det.status!=='In Progress')return `BLOCKED:${step} is ${det.status}${det.blockedBy.length?' — waiting for '+det.blockedBy.join(', '):''}. Only the current ready stage can be completed.`;
 if(step==='Dispatch'){const hm=(state.hallmarks||[]).find(h=>h.orderId===order.id&&h.required&&h.status!=='Hallmarked');if(hm)return `BLOCKED:Dispatch blocked — hallmark ${hm.id} ${hm.status}.`;
  const guard=dispatchGuard(state,order,{});if(guard)return guard;}
 if(body.photo&&String(body.photo).startsWith('data:image')){
   if(String(body.photo).length>1200000)return 'BLOCKED:Photo is too large — please upload a smaller/compressed photo.';
   order.routePhotos=order.routePhotos||[];
   order.routePhotos.unshift({src:String(body.photo),name:String(body.photoName||(order.id+'-'+step+'.jpg')).slice(0,120),step,uploadedAt:new Date().toISOString(),via:'QR job sheet'});
   order.routePhotos=order.routePhotos.slice(0,20);
 }
 if(!order.routeDone.includes(step))order.routeDone.push(step);
 const stageMap={'CAD':1,'Casting':2,'Setting':3,'Polishing':4,'Final QC':5,'Dispatch':6};
 if(stageMap[step])syncStage(state,order.id,stageMap[step]);
 logEvent(state,`QR job sheet: ${step} completed for ${order.id}${body.photo?' with stage photo':''} — customer tracking updated`,'production','Stage completed via QR');
 state.notifications.unshift({id:'NOT-'+Date.now(),at:new Date().toISOString(),title:'Customer tracking update',message:`Order ${order.id}: ${step} completed. Customer milestone tracking has been updated (email/WhatsApp sending is logged).`,text:`${order.id} ${step} completed`,type:'tracking',read:false});
 return {orderId:order.id,step,stageName:order.stageName};
}

default:
return false;
}
return true;
}
