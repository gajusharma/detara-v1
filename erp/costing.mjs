export function createCosting(deps) {
const { money, dateOffset, priceProduct } = deps;
// ---------------------------------------------------------------------------
// Profit & vendor costing — third-party manufacturing only (in-house OFF).
// Model A: full-service single party all-in quote (metal+diamond+making+
// wastage inside quote — never double counted).
// Model B: split vendors; karigar metal ledger only when DETARA supplies.
// ---------------------------------------------------------------------------
function seedCosting(state) {
  state.costingSettings = {
    inHouseManufacturing: false,
    profitVisibility: 'Admin only',
    gatewayPct: 2.9, shippingInsurance: 35, packaging: 12, cadFee: 25, hallmarkFee: 15,
    freight: 25, duty: 0,
    provisions: { return: 1, remake: 0.8, resize: 0.5, warranty: 0.7 },
  };
  state.meltingBatches = [
    { id:'MELT-001', date:dateOffset(-18), metal:'18K Gold', inputGrams:42.5, outputGrams:41.6, lossPct:2.1, refiner:'Meridian Metals', status:'Refined / Credited', valueGbp:2430 },
    { id:'MELT-002', date:dateOffset(-9), metal:'14K Gold', inputGrams:28.0, outputGrams:27.3, lossPct:2.5, refiner:'Meridian Metals', status:'At Refiner', valueGbp:1231 },
    { id:'MELT-003', date:dateOffset(-3), metal:'925 Sterling Silver', inputGrams:240, outputGrams:236, lossPct:1.7, refiner:'Meridian Metals', status:'Collected — BENAVI offcuts', valueGbp:217 },
  ];
  state.rateHistory = [
    { id:'RATE-001', metal:'18K Gold', rateGbp:56.90, lockedFor:'Order date lock (sample)', date:dateOffset(-21), note:'Locked at order confirmation — never overwritten' },
    { id:'RATE-002', metal:'18K Gold', rateGbp:58.40, lockedFor:'Purchase date (sample)', date:dateOffset(-14), note:'Actual metal purchase rate' },
    { id:'RATE-003', metal:'14K Gold', rateGbp:44.20, lockedFor:'Order date lock (sample)', date:dateOffset(-12), note:'Locked at order confirmation — never overwritten' },
    { id:'RATE-004', metal:'14K Gold', rateGbp:45.10, lockedFor:'Purchase date (sample)', date:dateOffset(-7), note:'Actual metal purchase rate' },
  ];
}
const VENDOR_FX_DEFAULT={INR:105,USD:1.35,EUR:1.17,NOK:13.5,GBP:1};
function vendorFx(state){const r=(state.rate&&state.rate.vendorFx)||{};return {...VENDOR_FX_DEFAULT,...r}}
function toGbp(state,amount,currency,lockedFx){const fx=Number(lockedFx)||vendorFx(state)[currency||'GBP']||1;return money((Number(amount)||0)/fx)}
function ensureVendorCurrency(state){
 let changed=false;
 if(!state.rate)state.rate={};
 if(!state.rate.vendorFx){state.rate.vendorFx={...VENDOR_FX_DEFAULT};changed=true}
 (state.vendors||[]).forEach(v=>{
  if(!v.currency){const india=/cad|casting|setting|polishing|qc|diamond|metal|manufacturer|stone/i.test(v.category||'');v.country=india?'India':'UK';v.currency=india?'INR':'GBP';changed=true}
  if(!v.country){v.country=v.currency==='INR'?'India':'UK';changed=true}});
 const fx=vendorFx(state);
 (state.orders||[]).forEach(o=>{
  if(!o.modelAQuoteCurrency){o.modelAQuoteCurrency='INR';changed=true}
  if(!state.liveMode&&o.modelAQuoteCurrency==='INR'&&o.modelAQuote&&!o.quoteCurrencyMigrated){
   if(o.modelAQuote<5000)o.modelAQuote=money(o.modelAQuote*(fx.INR||105));
   o.quoteCurrencyMigrated=true;changed=true}});
 (state.invoices||[]).forEach(inv=>{
  const v=(state.vendors||[]).find(x=>x.name===inv.vendor||x.id===inv.vendorId);
  if(!inv.currencyMigrated){
   inv.currency=(v&&v.currency)||inv.currency||'GBP';
   if(!state.liveMode&&inv.currency!=='GBP'&&inv.amount<5000)inv.amount=money(inv.amount*(fx[inv.currency]||1));
   inv.currencyMigrated=true;changed=true}
  if(/paid/i.test(inv.status||'')&&!inv.fxLocked){inv.fxLocked=fx[inv.currency||'GBP']||1;inv.amountGbp=toGbp(state,inv.amount,inv.currency,inv.fxLocked);inv.paidDate=inv.paidDate||dateOffset(-2);changed=true}});
 return changed;
}
function ensureCosting(state) {
  let changed = false;
  if (state.liveMode) {
    // Live mode: defaults only — never re-add sample melting batches / rate history.
    if (!state.costingSettings) { state.costingSettings = { inHouseManufacturing:false, profitVisibility:'Admin only', gatewayPct:2.9, shippingInsurance:35, packaging:12, cadFee:25, hallmarkFee:15, freight:25, duty:0, provisions:{return:1,remake:0.8,resize:0.5,warranty:0.7} }; changed = true; }
    if (!Array.isArray(state.meltingBatches)) { state.meltingBatches = []; changed = true; }
    if (!Array.isArray(state.rateHistory)) { state.rateHistory = []; changed = true; }
    if (ensureVendorCurrency(state)) changed = true;
    (state.orders || []).forEach((o) => { if (!o.routeModel) { o.routeModel = 'A'; changed = true; } });
    return changed;
  }
  if (!state.costingSettings || !Array.isArray(state.meltingBatches) || !Array.isArray(state.rateHistory)) {
    seedCosting(state); changed = true;
  }
  if(ensureVendorCurrency(state))changed=true;
  (state.orders || []).forEach((o, i) => {
    if (!o.routeModel || !o.splitCosts) {
      o.routeModel = o.routeModel || (i % 2 === 0 ? 'A' : 'B');
      o.modelAQuoteCurrency=o.modelAQuoteCurrency||'INR';o.quoteCurrencyMigrated=true;if(!o.modelAQuote){o.modelAQuote = money((o.estCost || o.price * 0.58) * 0.72 * (vendorFx(state).INR||105));o.modelAQuoteSource='Sample quote — replace with manual vendor quote';}
      o.modelAVendor = o.modelAVendor || (i % 4 === 0 ? 'Aurum Casting Co (full-service)' : 'Precision Setters Ltd (full-service)');
      const br = o.priceBreak || {};
      o.splitCosts = {
        stone: money((br.diamondGbp || o.price * 0.4) * 0.42),
        metal: money((br.metalGbp || o.price * 0.25) * 0.32),
        casting: 65 + (i % 4) * 15,
        setting: 45 + (br.meleeCount || 0) * 2,
        polishing: 35,
        melee: money((br.meleeGbp || 0) * 0.5),
      };
      o.detaraSuppliesMetal = o.routeModel === 'B' && i % 3 !== 0;
      o.cac = [80, 50, 0, 100, 40][i % 5];
      o.discount = i % 6 === 0 ? money(o.price * 0.05) : 0;
      o.couponValue = i % 7 === 0 ? money(o.price * 0.10) : 0;
      o.storeCreditUsed = 0;
      o.vipDiscount = i % 8 === 0 ? money(o.price * 0.10) : 0;
      o.affiliatePct = i % 5 === 0 ? 5 : 0;
      o.commission = i % 4 === 0 ? money(o.price * 0.03) : 0;
      o.expectedWastagePct = 4;
      o.actualWastagePct = o.stage >= 3 ? [3.6, 4.8, 4.0, 5.6, 3.2][i % 5] : null;
      o.rateLock = {
        orderDateRate: /18K/.test(o.metal) ? 56.90 : /14K/.test(o.metal) ? 44.20 : /Platinum/.test(o.metal) ? 24.10 : 0.88,
        purchaseDateRate: /18K/.test(o.metal) ? 58.40 : /14K/.test(o.metal) ? 45.10 : /Platinum/.test(o.metal) ? 24.80 : 0.92,
        lockedAt: o.orderDate || dateOffset(-10),
        purchaseAt: dateOffset(-(5 + (i % 6))),
      };
      o.advanceDate = o.orderDate || dateOffset(-10);
      changed = true;
    }
  });
  return changed;
}
function orderCosting(state, o) {
  const cs = state.costingSettings || {};
  const prov = cs.provisions || { return: 2, remake: 1.5, resize: 1, warranty: 1 };
  const price = money(o.price);
  const vatRate = o.country === 'Norway' ? 0.25 : 0.20;
  const vatInside = money(price * vatRate / (1 + vatRate));
  const discounts = money(o.discount) + money(o.couponValue) + money(o.vipDiscount);
  const netRevenue = price - vatInside - discounts;
  const split = o.splitCosts || {};
  const splitFactory = money(split.stone) + money(split.metal) + money(split.casting) + money(split.setting) + money(split.polishing) + money(split.melee);
  const quoteCurrency=o.modelAQuoteCurrency||'INR';
  const quoteFx=vendorFx(state)[quoteCurrency]||1;
  const modelAQuoteVendor=money(o.modelAQuote||0);
  const vendorInvoicesAll=(state.invoices||[]).filter((inv)=>inv.orderId===o.id);
  const paidLockedGbp=vendorInvoicesAll.filter(inv=>/paid/i.test(inv.status||'')).reduce((a,inv)=>a+toGbp(state,inv.amount,inv.currency,inv.fxLocked),0);
  const paidVendorAmt=vendorInvoicesAll.filter(inv=>/paid/i.test(inv.status||'')&&(inv.currency||'GBP')===quoteCurrency).reduce((a,inv)=>a+money(inv.amount),0);
  const unpaidQuoteVendor=Math.max(0,modelAQuoteVendor-paidVendorAmt);
  const suggestedModelAFactory = money((o.estCost || price * 0.58) * 0.72);
  const suggestedModelAQuoteVendor = money(suggestedModelAFactory * quoteFx);
  const quotePending = (o.routeModel || 'A') === 'A' && !modelAQuoteVendor;
  const modelAFactory = modelAQuoteVendor? money(paidLockedGbp + unpaidQuoteVendor/quoteFx) : null;
  const factoryCost = o.routeModel === 'A' ? modelAFactory : splitFactory;
  const wastageActual = o.actualWastagePct == null ? (o.expectedWastagePct || 4) : o.actualWastagePct;
  const scrapRecovery = o.routeModel === 'B' ? money((split.metal || 0) * (wastageActual / 100) * 0.7) : 0;
  const landedExtra = money(cs.freight ?? 25) + money(cs.duty ?? 0) + money(cs.shippingInsurance ?? 35);
  const gatewayFee = money(price * (Number(cs.gatewayPct ?? 2.9) / 100));
  const provisionsPct = (Number(prov.return) || 0) + (Number(prov.remake) || 0) + (Number(prov.resize) || 0) + (Number(prov.warranty) || 0);
  const provisions = money(Math.max(0, netRevenue) * provisionsPct / 100);
  const affiliate = money(price * (Number(o.affiliatePct) || 0) / 100);
  const paidExVat = money(Math.min(price, money(o.paid)) * (1 - vatRate / (1 + vatRate)));
  const partnerCommission = (o.partnerId && !o.returned && !o.partnerSelfOrder)
    ? money(paidExVat * (Number(o.partnerCommissionPct) || 0) / 100) : 0;
  const salespersonCommissionPct = Math.max(0, Math.min(50, Number(o.salespersonCommissionPct) || 0));
  const salespersonCommission = (!o.returned && salespersonCommissionPct > 0)
    ? money(paidExVat * salespersonCommissionPct / 100) : 0;
  const otherCosts = money(cs.cadFee ?? 25) + money(cs.hallmarkFee ?? 15) + money(cs.packaging ?? 12)
    + gatewayFee + provisions + money(o.cac) + affiliate + money(o.commission) + partnerCommission + salespersonCommission;
  const totalCost = quotePending ? null : factoryCost - scrapRecovery + landedExtra + otherCosts;
  const netProfit = quotePending ? null : netRevenue - totalCost;
  const marginPct = quotePending ? null : (netRevenue > 0 ? Math.round((netProfit / netRevenue) * 1000) / 10 : 0);
  const estFactory = money(o.estCost || price * 0.58);
  const advance = o.advanceDate || o.orderDate;
  const delivery = o.deliveryDate || o.dueDate;
  const cashLockedDays = advance && delivery
    ? Math.max(0, Math.round((new Date(delivery) - new Date(advance)) / 86400000)) : null;
  const vendorInvoices = vendorInvoicesAll;
  return {
    routeModel: o.routeModel || 'A',
    modelAVendor: o.modelAVendor || 'Full-service party',
    modelAFactory, splitFactory, splitCosts: split,
    detaraSuppliesMetal: !!o.detaraSuppliesMetal,
    factoryCost, landedExtra, landedCost: quotePending ? null : factoryCost - scrapRecovery + landedExtra, quotePending, profitPending: quotePending, quoteStatus: quotePending ? 'Pending vendor quote' : 'Manual vendor quote entered', modelAQuoteSource: o.modelAQuoteSource || (modelAQuoteVendor ? 'Manual vendor quote' : null), suggestedModelAFactory, suggestedModelAQuoteVendor, suggestedQuoteLabel: 'Suggested only — not final, not used in profit',
    freight: money(cs.freight ?? 25), duty: money(cs.duty ?? 0), shippingInsurance: money(cs.shippingInsurance ?? 35),
    cadFee: money(cs.cadFee ?? 25), hallmarkFee: money(cs.hallmarkFee ?? 15), packaging: money(cs.packaging ?? 12),
    gatewayFee, gatewayPct: Number(cs.gatewayPct ?? 2.9),
    provisions, provisionsPct, provisionBreakdown: prov,
    cac: money(o.cac), affiliate, partnerCommission, partnerId:o.partnerId||null, partnerCode:o.partnerCode||null, partnerCommissionPct:Number(o.partnerCommissionPct)||0, salespersonCommission, salespersonCommissionPct, salesperson:o.salesperson||'', salespersonId:o.salespersonId||null, paidExVat, affiliatePct: Number(o.affiliatePct) || 0, commission: money(o.commission),
    discount: money(o.discount), couponValue: money(o.couponValue), vipDiscount: money(o.vipDiscount),
    storeCreditUsed: money(o.storeCreditUsed), discounts,
    vatInside, vatRatePct: vatRate * 100, netRevenue,
    expectedWastagePct: o.expectedWastagePct ?? 4, actualWastagePct: o.actualWastagePct ?? null,
    scrapRecovery, totalCost, netProfit, marginPct,
    lowMargin: !quotePending && marginPct < 30, loss: !quotePending && netProfit < 0,
    estCost: estFactory, actualCost: money(o.actCost) || null,
    estVsActual: o.actCost ? money(o.actCost) - estFactory : null,
    rateLock: o.rateLock || null, cashLockedDays, advanceDate: advance || null,
    vendorPaid: paidLockedGbp,
    vendorBalance: vendorInvoices.filter((inv) => !/paid/i.test(inv.status)).reduce((a, inv) => a + toGbp(state,inv.amount,inv.currency), 0),
    vendorPaidByCurrency: vendorInvoices.filter(inv=>/paid/i.test(inv.status||'')).reduce((m,inv)=>{m[inv.currency||'GBP']=(m[inv.currency||'GBP']||0)+money(inv.amount);return m},{}),
    vendorBalanceByCurrency: vendorInvoices.filter(inv=>!/paid/i.test(inv.status||'')).reduce((m,inv)=>{m[inv.currency||'GBP']=(m[inv.currency||'GBP']||0)+money(inv.amount);return m},{}),
    modelAQuoteVendor, modelAQuoteCurrency:quoteCurrency, modelAQuoteFx:quoteFx, vendorFx:vendorFx(state),
    cheaperModel: modelAFactory == null ? null : (modelAFactory <= splitFactory ? 'A' : 'B'),
    modelSaving: modelAFactory == null ? null : Math.abs(modelAFactory - splitFactory),
  };
}
function productBom(state, prod) {
  const from = priceProduct(prod, {}, state.rate);
  const purity = /silver/i.test((prod.metals || [])[0] || '') ? 0.925 : /platinum/i.test((prod.metals || [])[0] || '') ? 0.95 : 0.75;
  const netWeight = Number(prod.baseWeight) || 0;
  const grossWeight = Math.round(netWeight * 1.08 * 100) / 100;
  const diamondCost = money(from.diamondGbp * 0.55);
  const metalCost = money(from.metalGbp * 0.42);
  const meleeCost = money(from.meleeGbp * 0.5);
  const making = prod.pricingMode === 'Personalised' ? 22 : 85;
  const packaging = 18;
  const totalCost = diamondCost + metalCost + meleeCost + making + packaging;
  const grossProfit = from.total - totalCost;
  const marginPct = from.total > 0 ? Math.round((grossProfit / from.total) * 1000) / 10 : 0;
  return {
    grossWeight, netWeight, fineWeight: Math.round(netWeight * purity * 100) / 100, purity,
    findings: prod.pricingMode === 'Personalised' ? 'Chain + clasp' : 'Head / prongs / shank',
    consumables: 'Solder, polishing compound, plating solution',
    settingPerStone: prod.melee ? 2 : 0, settingTotal: (prod.melee || 0) * 2,
    rhodium: /white gold/i.test((prod.metals || []).join(' ')) ? 18 : 0,
    engraving: prod.pricingMode === 'Personalised' ? 12 : 8,
    cadRevision: 35,
    diamondCost, metalCost, meleeCost, making, packaging, totalCost,
    sellingPrice: from.total, grossProfit, marginPct, lowMargin: marginPct < 30,
    sellingMetal: from.metalGbp, sellingDiamond: from.diamondGbp, sellingMelee: from.meleeGbp,
    sellingCraftsmanship: Math.max(0, from.total - from.metalGbp - from.diamondGbp - from.meleeGbp),
  };
}


return { seedCosting, ensureCosting, orderCosting, productBom, vendorFx, toGbp, ensureVendorCurrency };
}
