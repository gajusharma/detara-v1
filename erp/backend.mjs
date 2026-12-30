import { PRODUCT_SEED, CATEGORY_SEED, CATALOGUE_VERSION } from './catalogue.mjs';
import { metalGroups, stripMetalTitle, autoSeoFor, applyAutoSeo, findDuplicateProduct, suggestUniqueProductName } from './product-seo.mjs';
import { createCosting } from './costing.mjs';
import { makeSeedExtra, makePartners } from './seed-extra.mjs';
import { login, logout, sessionUser, changePassword, manageUsers, publicUser } from './auth.mjs';
import { ensureShipping, ensureShipmentTracking, recordTrackingStatus } from './shipping.mjs';
import { handleCertificateApi } from './certificate.mjs';
import { withLock, putFile, getFile, loadDoc, saveDoc } from './store.mjs';
import { makeApplyAction, ensureCad } from './backend-actions.mjs';
import { designCode, decodeDesignCode, ensureRingDesigns, usToUk, makeRingDesignAction } from './ringbuilder.mjs';
import { makeImportExport } from './import-export.mjs';

import { pullShared, pushShared } from './shared.mjs';
const BLOB_PATH = 'detara-erp-demo/state-v2.json';
const STATE_VERSION = 2;
export const DATA_NIL_VERSION = '2026-12-30-full-nil-v1';
const DATA_NIL_BACKUP_PATH = 'detara-erp-demo/backups/pre-nil-2026-12-30-state.json';

export const SETTINGS = [
{ id: 'classic-solitaire', name: 'Classic Solitaire', weight: 3.2, melee: 0, meleeMm: 0 },
{ id: 'six-prong', name: 'Six-Prong', weight: 3.4, melee: 0, meleeMm: 0 },
{ id: 'cathedral', name: 'Cathedral', weight: 3.8, melee: 0, meleeMm: 0 },
{ id: 'bezel', name: 'Bezel', weight: 4.2, melee: 0, meleeMm: 0 },
{ id: 'hidden-halo', name: 'Hidden Halo', weight: 3.6, melee: 20, meleeMm: 1.3 },
{ id: 'halo', name: 'Halo', weight: 4.0, melee: 24, meleeMm: 1.3 },
{ id: 'double-halo', name: 'Double Halo', weight: 4.6, melee: 40, meleeMm: 1.2 },
{ id: 'trilogy', name: 'Trilogy', weight: 4.0, melee: 0, meleeMm: 0 },
{ id: 'tapered-baguette', name: 'Tapered Baguette', weight: 4.1, melee: 0, meleeMm: 0 },
{ id: 'pave-band', name: 'Pave Band', weight: 3.7, melee: 18, meleeMm: 1.4 },
{ id: 'pave-halo', name: 'Pave Halo', weight: 4.3, melee: 36, meleeMm: 1.3 },
{ id: 'vintage-milgrain', name: 'Vintage Milgrain', weight: 4.0, melee: 16, meleeMm: 1.2 },
];

export const SHAPES = [
'Round', 'Oval', 'Cushion', 'Emerald', 'Pear',
'Princess', 'Radiant', 'Asscher', 'Marquise', 'Heart',
];

export const STAGES = ['CAD', 'Casting', 'Setting', 'Polishing', 'QC', 'Dispatch'];
const DIAMOND_BRACKET_CAPS = [0.49, 0.69, 0.99, 1.49, 1.99, 99];

export const ALL_METALS=['14K Yellow Gold','14K White Gold','14K Rose Gold','18K Yellow Gold','18K White Gold','18K Rose Gold','Platinum 950','925 Sterling Silver'];
export const DEFAULT_RATE = {
fx: 1.35,
vendorFx: { INR: 105, USD: 1.35, EUR: 1.17, NOK: 13.5, GBP: 1 },
sizeIncrement: 0.12,
metals: {
'14K Yellow Gold': 150,
'14K White Gold': 150,
'14K Rose Gold': 150,
'18K Yellow Gold': 193,
'18K White Gold': 193,
'18K Rose Gold': 193,
'Platinum 950': 160,
'925 Sterling Silver': 18,
},
lab: [603, 648, 900, 1170, 1800, 2070],
natural: [4500, 5500, 7000, 9000, 11000, 14000],
meleeLab: 324,
meleeNatural: 3300,
};

const PO_FLOW = ['Issued', 'Acknowledged', 'In Production', 'Shipped', 'Received', 'Allocated'];
const INVOICE_FLOW = ['Submitted', 'Under Review', 'Approved', 'Scheduled', 'Paid'];
const STAGE_STATUS = [
'In CAD', 'Casting', 'Setting', 'Polishing', 'In QC', 'Ready for Dispatch', 'Delivered',
];

const clone = (value) => JSON.parse(JSON.stringify(value));
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const round3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;
const money = (n) => Math.round(Number(n) || 0);

function dateOffset(days) {
const d = new Date();
d.setDate(d.getDate() + days);
return d.toISOString().slice(0, 10);
}

function dateTimeOffset(hours) {
return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function findSetting(setting) {
if (!setting) return SETTINGS[0];
if (typeof setting === 'object') {
if (typeof setting.weight === 'number') return setting;
return findSetting(setting.name || setting.id);
}
const key = String(setting).trim().toLowerCase();
return (
SETTINGS.find((s) => s.name.toLowerCase() === key || s.id === key) || SETTINGS[0]
);
}

function normaliseOrigin(origin) {
const o = String(origin || 'Lab').trim().toLowerCase();
if (o.startsWith('nat')) return 'Natural';
return 'Lab'; // Lab, Lab-Grown, LGD, ...
}

function metalRate(metal, rate) {
const metals = (rate && rate.metals) || {};
if (typeof metals[metal] === 'number') return metals[metal];
const m = String(metal || '');
if (/silver/i.test(m)) return metals['925 Sterling Silver'] ?? 18;
if (/platinum/i.test(m)) return metals['Platinum 950'] ?? 160;
if (/18\s*k/i.test(m)) return metals['18K White Gold'] ?? 193;
return metals['14K White Gold'] ?? 150;
}

export function priceOrder(input = {}, rate = DEFAULT_RATE) {
const r = { ...DEFAULT_RATE, ...(rate || {}) };
const fx = Number(r.fx) || DEFAULT_RATE.fx;
const sizeIncrement = Number(r.sizeIncrement ?? DEFAULT_RATE.sizeIncrement);

const setting = findSetting(input.setting ?? input.settingName ?? input.design);
const shape = input.shape || 'Round';
const origin = normaliseOrigin(input.origin ?? input.diamondOrigin ?? input.type);
const carat = Number(input.carat ?? input.ct ?? 1) || 1;
const metal = input.metal ?? input.metalType ?? '18K White Gold';
const size = Number(input.size ?? input.ringSize ?? 7) || 7;

const baseWeight = Number(setting.weight) || 0;
const extraWeight = size > 5 ? (size - 5) * 2 * sizeIncrement : 0;
const weight = baseWeight + extraWeight;

const metalGbpRaw = (weight * metalRate(metal, r)) / fx;

const bracket = DIAMOND_BRACKET_CAPS.findIndex((cap) => carat <= cap);
const bracketIndex = bracket === -1 ? DIAMOND_BRACKET_CAPS.length - 1 : bracket;
const table = origin === 'Natural' ? r.natural : r.lab;
let perCarat = Number(table?.[bracketIndex] ?? DEFAULT_RATE.lab[bracketIndex]) || 0;
const isFancy = String(shape).trim().toLowerCase() !== 'round';
if (isFancy) {
if (origin === 'Lab' && carat >= 1 && carat <= 1.49) perCarat = 1350;
else perCarat *= 0.9;
}
const diamondGbpRaw = (carat * perCarat) / fx;

const meleeCount = Number(setting.melee) || 0;
const meleeRate = origin === 'Natural' ? Number(r.meleeNatural) : Number(r.meleeLab);
const meleeGbpRaw = (meleeCount * 0.01 * (meleeRate || 0)) / fx;

const metalGbp = money(metalGbpRaw);
const diamondGbp = money(diamondGbpRaw);
const meleeGbp = money(meleeGbpRaw);

return {
setting: setting.name,
shape,
origin,
carat,
metal,
size,
baseWeight: round2(baseWeight),
extraWeight: round2(extraWeight),
weight: round2(weight),
meleeCount,
meleeMm: Number(setting.meleeMm) || 0,
diamondRatePerCarat: round2(perCarat),
metalGbp,
diamondGbp,
meleeGbp,
total: metalGbp + diamondGbp + meleeGbp,
};
}

const SALESPEOPLE = ['Amara', 'Jonas', 'Priya', 'Erik'];
const DESIGNERS = ['Designer — Sara', 'Designer — Milan', 'Designer — Ingrid', 'Designer — Dev'];
const SOURCES = ['Website', 'Manual', 'WhatsApp', 'Email', 'B2B', 'Instagram', 'Referral'];

/* ---------- Customer addresses (shipping + billing) ---------- */
const ADDR_KEYS = ['line1', 'line2', 'city', 'state', 'postalCode', 'country'];
function cleanAddress(input, fallback = {}) {
const a = input && typeof input === 'object' ? input : {};
const pick = (...keys) => {
for (const k of keys) { if (a[k] !== undefined && a[k] !== null && String(a[k]).trim() !== '') return String(a[k]).trim().slice(0, 120); }
return '';
};
return {
line1: pick('line1', 'addressLine1', 'address1', 'street') || fallback.line1 || '',
line2: pick('line2', 'addressLine2', 'address2') || fallback.line2 || '',
city: pick('city') || fallback.city || '',
state: pick('state', 'region', 'stateRegion', 'county') || fallback.state || '',
postalCode: pick('postalCode', 'postcode', 'postCode', 'zip', 'zipCode') || fallback.postalCode || '',
country: pick('country') || fallback.country || '',
};
}
function hasAddressInput(body, key) {
if (!body || typeof body !== 'object') return false;
if (body[key] && typeof body[key] === 'object') return true;
return false;
}
function flatAddress(body, prefix) {
if (!body || typeof body !== 'object') return null;
const out = {};
let any = false;
for (const k of ADDR_KEYS) {
const v = body[prefix + k[0].toUpperCase() + k.slice(1)];
if (v !== undefined) { out[k] = v; any = true; }
}
return any ? out : null;
}
// Resolve shipping + billing from a request body, merging over an existing
// record when updating. Billing defaults to "same as shipping".
function resolveAddresses(body = {}, existing = {}) {
const exShip = cleanAddress(existing.shippingAddress || existing.address, { city: existing.city || '', country: existing.country || '' });
const exBill = cleanAddress(existing.billingAddress, exShip);
const shipIn = body.shippingAddress || body.address || flatAddress(body, 'shipping') || flatAddress(body, 'address')
|| (body.line1 || body.postalCode || body.postcode ? body : null);
const billIn = body.billingAddress || flatAddress(body, 'billing') || null;
const shippingAddress = shipIn ? cleanAddress({ ...exShip, ...shipIn }) : exShip;
if (!shipIn && body.city) shippingAddress.city = String(body.city).slice(0, 120);
if (!shipIn && body.country) shippingAddress.country = String(body.country).slice(0, 120);
if (!shippingAddress.country) shippingAddress.country = body.country || existing.country || 'UK';
if (!shippingAddress.city) shippingAddress.city = body.city || existing.city || (shippingAddress.country === 'Norway' ? 'Oslo' : shippingAddress.country === 'UK' ? 'London' : '');
let same;
if (body.billingSameAsShipping !== undefined) same = !!body.billingSameAsShipping;
else if (billIn) same = false;
else if (existing.billingSameAsShipping !== undefined) same = !!existing.billingSameAsShipping;
else same = true;
const billingAddress = same ? { ...shippingAddress } : cleanAddress({ ...exBill, ...(billIn || {}) });
if (!billingAddress.country) billingAddress.country = shippingAddress.country;
return { shippingAddress, billingAddress, billingSameAsShipping: same, address: { ...shippingAddress } };
}
function formatAddress(a) {
const x = cleanAddress(a);
return [x.line1, x.line2, x.city, x.state, x.postalCode, x.country].filter(Boolean).join(', ');
}
function sampleAddress(country,city){return cleanAddress({country,city},{});}

function ensureCustomerAddress(c, i = 0) {
let changed = false;
if (!c.shippingAddress || !c.shippingAddress.line1) {
const base = (c.shippingAddress && (c.shippingAddress.city || c.shippingAddress.country))
? cleanAddress(c.shippingAddress, { city: c.city || '', country: c.country || 'UK' })
: sampleAddress(c.country || 'UK', c.city || '', i);
if (!base.line1) Object.assign(base, sampleAddress(base.country || c.country || 'UK', base.city || c.city || '', i));
c.shippingAddress = base; changed = true;
}
if (c.billingSameAsShipping === undefined) { c.billingSameAsShipping = true; changed = true; }
if (!c.billingAddress || !c.billingAddress.line1) {
c.billingAddress = c.billingSameAsShipping ? { ...c.shippingAddress } : cleanAddress(c.billingAddress, c.shippingAddress);
changed = true;
}
if (!c.address || !c.address.line1) { c.address = { ...c.shippingAddress }; changed = true; }
if (!c.city && c.shippingAddress.city) { c.city = c.shippingAddress.city; changed = true; }
if (!c.country && c.shippingAddress.country) { c.country = c.shippingAddress.country; changed = true; }
return changed;
}


export const ROUTE_STEPS=['CAD','Stone Procurement','Metal Procurement','Casting','Pre-Setting Inspection','Setting','Finishing','Polishing','Plating','Final QC','Certification','Photography','Packaging','Dispatch'];
const ROUTE_DEPS={'Stone Procurement':['CAD'],'Metal Procurement':['CAD'],'Casting':['CAD','Metal Procurement'],'Pre-Setting Inspection':['Casting'],'Setting':['Casting','Stone Procurement','Pre-Setting Inspection'],'Finishing':['Setting'],'Polishing':['Finishing'],'Plating':['Polishing'],'Final QC':['Polishing'],'Certification':['Final QC'],'Photography':['Final QC'],'Packaging':['Final QC','Certification'],'Dispatch':['Packaging','Final QC']};
const SPECIALIST_VENDORS={'CAD':'Nord CAD Studio','Stone Procurement':'Polar Diamond Supply','Metal Procurement':'Meridian Metals','Casting':'Aurum Casting Co','Pre-Setting Inspection':'Verify QC Labs','Setting':'Precision Setters Ltd','Finishing':'Lustre Polish Works','Polishing':'Lustre Polish Works','Plating':'Lustre Polish Works','Final QC':'Verify QC Labs','Certification':'Verify QC Labs','Photography':'DETARA Studio','Packaging':'DETARA Ops','Dispatch':'Swift Insured Logistics'};
function applyRouteModelVendors(order){
 order.routeVendors={};
 if(order.routeModel==='B'){ROUTE_STEPS.forEach(st=>order.routeVendors[st]=SPECIALIST_VENDORS[st]||'Specialist Vendor');}
 else{const single=order.modelAVendor||'Full-Service Manufacturer';ROUTE_STEPS.forEach(st=>order.routeVendors[st]=single);}
 return order;
}
function detailedRoute(state,order){
 const done=new Set(order.routeDone||[]),skipped=new Set(order.routeSkipped||[]);
 if(!order.routeDone){const upto=[0,4,6,8,10,12,14][Math.min(6,order.stage||0)]||0;ROUTE_STEPS.slice(0,upto).forEach(x=>done.add(x));}
 const model=order.routeModel==='B'?'B':'A';
 return ROUTE_STEPS.map((name,i)=>{
  // Model A = ONE manufacturer for every stage. Per-stage vendors are Model B only.
  const vendor=model==='A'?(order.modelAVendor||'Full-Service Manufacturer')
   :((order.routeVendors||{})[name]||SPECIALIST_VENDORS[name]||'Specialist Vendor');
  const deps=ROUTE_DEPS[name]||[];const blocked=deps.filter(d=>!done.has(d)&&!skipped.has(d));
  const status=done.has(name)?'Completed':skipped.has(name)?'Skipped':blocked.length?'Blocked':'In Progress';
  const enteredAt=status==='In Progress'?((order.routeEnteredAt||{})[name]||order.stageEnteredAt||null):((order.routeEnteredAt||{})[name]||null);
  return{name,step:i+1,vendor,model,dependsOn:deps,blockedBy:blocked,status,enteredAt,
   daysInStage:enteredAt?Math.max(0,Math.floor((Date.now()-new Date(enteredAt).getTime())/86400000)):null,
   parallel:['Stone Procurement','Metal Procurement'].includes(name)};
 });
}

function materializeRoute(order, uptoStage){
 const upto=[0,4,6,8,10,12,14][Math.max(0,Math.min(6,uptoStage||0))]||0;
 const done=new Set(order.routeDone||[]);
 if(!order.routeDone){/* seed derivation */}
 ROUTE_STEPS.slice(0,upto).forEach(x=>done.add(x));
 order.routeDone=[...done];
 order.routeSkipped=(order.routeSkipped||[]).filter(x=>!done.has(x));
 return order;
}
function buildRoute(stage, deliveryDate, estCost, vendors) {
const costShare = [0.08, 0.22, 0.3, 0.12, 0.08, 0.05];
return STAGES.map((name, i) => {
const vendor = vendors.find((v) => v.category === name);
const due = new Date(`${deliveryDate}T00:00:00Z`);
due.setUTCDate(due.getUTCDate() - (STAGES.length - 1 - i) * 3);
return {
name,
stage: name,
vendor: vendor ? vendor.name : 'In-house',
vendorId: vendor ? vendor.id : null,
status: stage >= 6 || i < stage ? 'Completed' : i === stage ? 'In Progress' : 'Pending',
due: due.toISOString().slice(0, 10),
cost: money(estCost * costShare[i]),
};
});
}

function refreshOrderStatus(order) {
const stage = Math.max(0, Math.min(6, Number(order.stage) || 0));
order.stage = stage;
order.stageName = stage >= 6 ? 'Delivered' : STAGES[stage];
order.status = STAGE_STATUS[stage];
order.balance = Math.max(0, money(order.price) - money(order.paid));
order.payment =
order.paid >= order.price && order.price > 0
? 'Paid'
: order.paid > 0
? 'Partially Paid'
: 'Unpaid';
order.paymentStatus = order.payment;
order.overdue = stage < 6 && order.deliveryDate < dateOffset(0);
if (Array.isArray(order.route)) {
order.route.forEach((step, i) => {
step.status =
stage >= 6 || i < stage ? 'Completed' : i === stage ? 'In Progress' : 'Pending';
});
}
return order;
}


export const CATEGORIES = CATEGORY_SEED;

export function priceProduct(product, opts = {}, rate = DEFAULT_RATE) {
const r = { ...DEFAULT_RATE, ...(rate || {}) };
const fx = Number(r.fx) || DEFAULT_RATE.fx;
const size = Number(opts.size ?? 5) || 5;
const extraWeight = size > 5 ? (size - 5) * 2 * Number(r.sizeIncrement ?? 0.12) : 0;
const weight = (Number(product.baseWeight) || 0) + extraWeight;
const metal = opts.metal || (product.metals && product.metals[0]) || '18K White Gold';
const metalGbp = money((weight * metalRate(metal, r)) / fx);
const origin = normaliseOrigin(opts.origin || (product.origins && product.origins.includes('Lab-Grown') ? 'Lab' : (product.origins || [])[0]));
const carat = Number(opts.carat ?? (product.caratSteps && product.caratSteps[0]) ?? 0) || 0;
let diamondGbp = 0, perCarat = 0;
if (carat > 0 && product.pricingMode !== 'Plain Metal' && product.pricingMode !== 'Personalised') {
const bracket = DIAMOND_BRACKET_CAPS.findIndex((cap) => carat <= cap);
const bi = bracket === -1 ? DIAMOND_BRACKET_CAPS.length - 1 : bracket;
const table = origin === 'Natural' ? r.natural : r.lab;
perCarat = Number(table?.[bi] ?? DEFAULT_RATE.lab[bi]) || 0;
const isFancy = product.shape && String(product.shape).toLowerCase() !== 'round' && product.shape !== '—';
if (isFancy) { if (origin === 'Lab' && carat >= 1 && carat <= 1.49) perCarat = 1350; else perCarat *= 0.9; }
diamondGbp = money((carat * perCarat) / fx);
}
const meleeRate = origin === 'Natural' ? Number(r.meleeNatural) : Number(r.meleeLab);
const meleeGbp = money(((Number(product.melee) || 0) * 0.01 * (meleeRate || 0)) / fx);
const personalisationGbp = product.pricingMode === 'Personalised' ? 35 : 0;
return { weight: round2(weight), extraWeight: round2(extraWeight), metal, origin, carat, metalGbp, diamondGbp, meleeGbp, personalisationGbp, total: metalGbp + diamondGbp + meleeGbp + personalisationGbp };
}
function enrichProducts(state) {
return (state.products || []).map((prod) => { const bom = productBom(state, prod); return { ...prod, fromPrice: prod.manualPrice||bom.sellingPrice, bom, marginPct: bom.marginPct, grossProfit: bom.grossProfit, lowMargin: bom.lowMargin }; });
}
function ensureJewellery(state) {
let changed = false;
(state.orders || []).forEach((o, i) => {
if (o.proposalDate === undefined) {
const base = o.deliveryDate || o.dueDate || dateOffset(7);
const d = new Date(`${base}T00:00:00Z`);
d.setUTCDate(d.getUTCDate() + [6,3,-1,9,2][i % 5]);
o.proposalDate = i % 4 === 3 ? null : d.toISOString().slice(0, 10);
changed = true;
}
});
const keys = ['certificates','hallmarks','diamondInventory','meleeParcels','metalLedger','afterSales','returns','customs','leads','reviews','rewards'];
if (state.liveMode) {
  keys.forEach((k) => { if (!Array.isArray(state[k])) { state[k] = []; changed = true; } });
  if (!state.metalLiveRates) { state.metalLiveRates = {}; changed = true; }
  return changed;
}
if (keys.some((k) => !Array.isArray(state[k]) || !state[k].length) || !state.metalLiveRates) {
Object.assign(state, seedJewellery(state.orders || [], state.customers || [], state.vendors || [], state.shipments || []));
changed = true;
}
return changed;
}
function customerSpend(state, customerId) {
return (state.orders || []).filter((o) => o.customerId === customerId)
.reduce((a, o) => a + money(o.price), 0);
}
function autoTier(state, customer) {
const t = (state.vipSettings && state.vipSettings.thresholds) || { VIP: 3000, VVIP: 8000 };
const spend = customerSpend(state, customer.id);
if (spend >= (Number(t.VVIP) || 8000)) return 'VVIP';
if (spend >= (Number(t.VIP) || 3000)) return 'VIP';
return 'Regular';
}
const { seedJewellery, seedStorefront } = makeSeedExtra({ dateOffset, money, round2, customerSpend, autoTier });
function ensureStorefront(state) {
let changed = false;
if (state.liveMode) {
  ['banners','pages','coupons','campaigns','creditLedger','customerMessages'].forEach((k) => { if (!Array.isArray(state[k])) { state[k] = []; changed = true; } });
  if (!state.announcement) { state.announcement = { enabled:false, text:'' }; changed = true; }
  return changed;
}
if (!Array.isArray(state.banners) || !state.banners.length || !state.announcement || !Array.isArray(state.coupons)) {
seedStorefront(state); changed = true;
}
(state.customers || []).forEach((c, i) => {
if (c.tier === undefined) { c.tier = null; changed = true; }
if (c.notes === undefined) { c.notes = i % 3 === 0 ? 'Prefers WhatsApp updates (sample note).' : ''; changed = true; }
if (!c.birthday) { c.birthday = dateOffset(12 + i * 17); changed = true; }
if (!c.anniversary) { c.anniversary = dateOffset(25 + i * 23); changed = true; }
if (!c.city) { c.city = c.country === 'Norway' ? 'Oslo' : 'London'; changed = true; }
if (ensureCustomerAddress(c, i)) changed = true;
});
(state.orders || []).forEach((o) => {
if (!o.shippingAddress || !o.shippingAddress.line1) {
const cust = (state.customers || []).find((c) => c.id === o.customerId);
const addrs = resolveAddresses({}, cust || { country: o.country, city: o.city });
o.shippingAddress = addrs.shippingAddress;
o.billingAddress = addrs.billingAddress;
o.billingSameAsShipping = addrs.billingSameAsShipping;
changed = true;
}
});
(state.reviews || []).forEach((r) => {
if (!r.visibility) { r.visibility = r.status === 'Review Received' ? 'Approved' : 'Pending'; changed = true; }
if (!r.customerId) {
const o = (state.orders || []).find((x) => x.id === r.orderId);
if (o) { r.customerId = o.customerId; changed = true; }
}
});
return changed;
}

/* ---------- Approved ideas: QR job sheet, consultations, gold alert, referrals ---------- */
function jobToken(){return 'job-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
function referralCodeFor(c,i){const base=String(c.name||'DETARA').replace(/[^A-Za-z]/g,'').slice(0,6).toUpperCase()||'DETARA';return 'DET-'+base+'-'+String((i||0)+101)}

/* Catalogue v2 import (2026-12-30): one-time replacement of the product
   catalogue with the 132-product SEO list. Orders/customers/partners/users
   and all other state are preserved. Variations stay formula-generated. */
function ensureCatalogue(state){
if(state.liveMode) return false; // live catalogue is never overwritten by a seed
if(state.catalogueVersion===CATALOGUE_VERSION) return false;
state.products=clone(PRODUCT_SEED);
state.categories=clone(CATEGORIES);
state.catalogueVersion=CATALOGUE_VERSION;
state.catalogueImportedAt=new Date().toISOString();
return true;
}
function ensureFeatures(state){
let changed=false;
if(state.liveMode===undefined){state.liveMode=false;changed=true}
if(!Array.isArray(state.salespeople)){
 const names=[];const seen=new Set();
 [...(state.orders||[]).map(o=>o.salesperson),...(state.customers||[]).map(c=>c.salesperson)].forEach(n=>{const name=String(n||'').trim();const key=name.toLowerCase();if(name&&!seen.has(key)){seen.add(key);names.push(name)}});
 if(!names.length)names.push('Suryakiran Kalla');
 state.salespeople=names.map((name,i)=>({id:'SP-'+String(i+1).padStart(3,'0'),name,email:'',phone:'',active:true,commissionPct:0,monthlyTarget:0,createdAt:dateOffset(0)}));
 changed=true;
}
(state.salespeople||[]).forEach(sp=>{if(sp.commissionPct===undefined){sp.commissionPct=0;changed=true}if(sp.monthlyTarget===undefined){sp.monthlyTarget=0;changed=true}if(sp.active===undefined){sp.active=true;changed=true}});
if(!Array.isArray(state.salespersonPayouts)){state.salespersonPayouts=[];changed=true}
(state.orders||[]).forEach(o=>{if(o.salespersonCommissionPct===undefined){const sp=(state.salespeople||[]).find(x=>x.name===o.salesperson);o.salespersonId=sp?sp.id:(o.salespersonId||null);o.salespersonCommissionPct=sp?Number(sp.commissionPct)||0:0;changed=true}});
if(!Array.isArray(state.buybacks)){state.buybacks=[];changed=true}
if(!state.buybackSettings){state.buybackSettings={metalPctByKarat:{'22K Gold':90,'18K Gold':85,'14K Gold':80,'Platinum 950':75,'925 Sterling Silver':70},diamondPct:{naturalCertified:60,naturalNoCertificate:40,labCertified:35,labNoCertificate:20},ageDeductionPctPerYear:2,maxAgeDeductionPct:20,deductionPct:5,makingValue:0};changed=true}
(state.orders||[]).forEach(o=>{if(!o.jobToken){o.jobToken=jobToken();changed=true}if(!Array.isArray(o.routePhotos)){o.routePhotos=[];changed=true}
 if(!o.stageEnteredAt){const base=new Date(String(o.orderDate||o.createdAt||dateOffset(0)).slice(0,10)+'T00:00:00Z');base.setUTCDate(base.getUTCDate()+(Number(o.stage)||0)*3);o.stageEnteredAt=(base.getTime()>Date.now()?new Date():base).toISOString();changed=true}
 if(!o.routeEnteredAt||typeof o.routeEnteredAt!=='object'){o.routeEnteredAt={};changed=true}});
(state.customers||[]).forEach((c,i)=>{if(!c.referralCode){c.referralCode=referralCodeFor(c,i);changed=true}});
if(state.liveMode&&!Array.isArray(state.consultations)){state.consultations=[];changed=true}
else if(!state.liveMode&&(!Array.isArray(state.consultations)||!state.consultations.length)){
 const cust=state.customers||[];
 state.consultations=[
  ['Video','Ring Builder','Requested',1,'Amara'],['Video','Bespoke Design','Confirmed',2,'Jonas'],
  ['Phone','Diamond Guidance','Requested',3,'Priya'],['Video','Proposal Planning','Completed',-2,'Amara'],
  ['Video','BENAVI Personalisation','Confirmed',5,'Erik'],['In Store','Engagement Ring','Requested',7,'Jonas'],
 ].map((r,i)=>{const c=cust[i%Math.max(1,cust.length)]||{};
  return {id:'CONS-'+String(i+1).padStart(3,'0'),customerId:c.id||'',customerName:c.name||'Guest',email:c.email||'',phone:c.phone||'',country:c.country||'UK',channel:r[0],topic:r[1],status:r[2],date:dateOffset(r[3]),time:['11:00','12:30','15:00','16:30','10:00','14:00'][i],timezone:(c.country==='Norway'?'Europe/Oslo':'Europe/London'),owner:r[4],notes:'Sample consultation request.',reminderLog:r[2]==='Confirmed'?[{at:dateOffset(0),channel:'Email + WhatsApp',status:'Reminder sent (log)'}]:[],createdAt:dateOffset(-2)};});
 changed=true;
}
if(state.liveMode&&!state.goldRates){state.goldRates={current:0,thresholdPct:2,history:[]};changed=true}
else if(!state.liveMode&&(!state.goldRates||!Array.isArray(state.goldRates.history)||!state.goldRates.history.length)){
 state.goldRates={current:68.40,thresholdPct:2,history:[
  {date:dateOffset(-14),rate:65.90,note:'Sample history'}, {date:dateOffset(-7),rate:66.75,note:'Sample history'},
  {date:dateOffset(-2),rate:67.60,note:'Sample history'}, {date:dateOffset(0),rate:68.40,note:'Current rate'}]};
 changed=true;
}
if(state.liveMode&&!Array.isArray(state.referrals)){state.referrals=[];changed=true}
else if(!state.liveMode&&(!Array.isArray(state.referrals)||!state.referrals.length)){
 const cust=state.customers||[];
 state.referrals=[0,1,2].map(i=>{const c=cust[i]||{};return {id:'REF-'+String(i+1).padStart(3,'0'),referrerCustomerId:c.id||'',referrerName:c.name||'Customer',code:c.referralCode||referralCodeFor(c,i),referredName:'Referred Guest '+(i+1),referredEmail:'guest'+(i+1)+'@example.com',benefit:'£50 store credit each on first order',benefitAmount:50,status:['Pending','Ordered','Credit Issued'][i],date:dateOffset(-(3+i*6))};});
 changed=true;
}
return changed;
}

function warrantyInfo(order){
  const delivered = order?.deliveredAt || order?.deliveryDate || order?.delivery || order?.created || dateOffset(0);
  const d = new Date(String(delivered).slice(0,10)+'T00:00:00Z');
  const warrantyEnd = new Date(d); warrantyEnd.setUTCFullYear(warrantyEnd.getUTCFullYear()+2);
  const resizeEnd = new Date(d); resizeEnd.setUTCDate(resizeEnd.getUTCDate()+60);
  const today = dateOffset(0);
  return { deliveredDate:String(delivered).slice(0,10), warrantyEnd:warrantyEnd.toISOString().slice(0,10),
    inWarranty: warrantyEnd.toISOString().slice(0,10) >= today,
    freeResizeUntil: resizeEnd.toISOString().slice(0,10), freeResize: resizeEnd.toISOString().slice(0,10) >= today };
}
function enrichCases(state){
  (state.returns||[]).forEach(r=>{
    const o=(state.orders||[]).find(x=>x.id===r.orderId);
    r.type=r.type||'Refund'; r.pickupStatus=r.pickupStatus||'Not Booked';
    r.qcStatus=r.qcStatus||'Pending'; r.refundStatus=r.refundStatus||(r.refundAmount?'Approved':'Not Started');
    r.refundMethod=r.refundMethod||'Original payment method';
    r.stockStatus=r.stockStatus||'Not Returned'; r.commissionReversed=!!r.commissionReversed;
    r.customerStatus=r.customerStatus||r.status; r.warranty=r.warranty||(o?warrantyInfo(o):null);
  });
  (state.afterSales||[]).forEach(t=>{
    const o=(state.orders||[]).find(x=>x.id===t.orderId);
    t.customerStatus=t.customerStatus||t.status; t.warranty=t.warranty||(o?warrantyInfo(o):null);
  });
}

function goldAlertInfo(state){
 const g=state.goldRates||{};const hist=g.history||[];
 const current=Number(g.current)||(hist.length?Number(hist[hist.length-1].rate):0);
 const prev=hist.length>1?Number(hist[hist.length-2].rate):current;
 const pct=prev?Math.round(((current-prev)/prev)*1000)/10:0;
 const threshold=Number(g.thresholdPct)||2;
 return {current,previous:prev,pctChange:pct,thresholdPct:threshold,alert:Math.abs(pct)>=threshold,
  message:Math.abs(pct)>=threshold?('Gold rate moved '+pct+'% (threshold '+threshold+'%) — review metal prices before quoting.'):('Gold rate move '+pct+'% is within the '+threshold+'% threshold.')};
}
function vendorScore(v){
 const jobs=Math.max(0,Number(v.jobs)||0),rej=Math.max(0,Number(v.rejections)||0),score=Number(v.score)||90;
 const qcPassPct=jobs?Math.round((1-rej/Math.max(jobs,1))*1000)/10:100;
 const onTimePct=v.onTimePct!=null?Number(v.onTimePct):Math.max(70,Math.min(99,Math.round(score-(rej%5))));
 return {...v,onTimePct,qcPassPct:Math.min(100,qcPassPct),rating:Math.round((score/20)*10)/10,jobsCompleted:jobs};
}

function creditBalance(state, customerId) {
return (state.creditLedger || []).filter((e) => e.customerId === customerId)
.reduce((a, e) => a + (Number(e.amount) || 0), 0);
}
export function offerCheck(state, body = {}) {
const price = Math.max(0, Number(body.price) || 0);
const cost = Math.max(0, Number(body.cost) || price * 0.58);
const salePct = Math.max(0, Math.min(90, Number(body.salePct) || 0));
let couponPct = Math.max(0, Math.min(90, Number(body.couponPct) || 0));
let couponFixed = Math.max(0, Number(body.couponFixed) || 0);
let coupon = null;
if (body.couponCode) {
coupon = (state.coupons || []).find((c) => c.code === String(body.couponCode).toUpperCase());
if (coupon) {
if (coupon.type === 'Percent') couponPct = Number(coupon.value) || 0;
else couponFixed = Number(coupon.value) || 0;
}
}
const afterSale = price * (1 - salePct / 100);
const revenue = Math.max(0, afterSale * (1 - couponPct / 100) - couponFixed);
const marginPct = revenue > 0 ? ((revenue - cost) / revenue) * 100 : -100;
const floor = 25;
return {
price: money(price), cost: money(cost), salePct, couponPct, couponFixed,
couponCode: coupon ? coupon.code : (body.couponCode || null),
revenue: money(revenue), profit: money(revenue - cost),
marginPct: Math.round(marginPct * 10) / 10, marginFloor: floor,
allowed: marginPct >= floor,
message: marginPct >= floor
? `Margin ${Math.round(marginPct * 10) / 10}% is at or above the ${floor}% floor — stacking allowed.`
: `BLOCKED: margin ${Math.round(marginPct * 10) / 10}% is below the ${floor}% floor. Sale + coupon stacking is not allowed at this discount.`,
};
}
function enrichCustomers(state) {
return (state.customers || []).map((c) => ({
...c,
spend: customerSpend(state, c.id),
autoTier: autoTier(state, c),
tier: c.tier || autoTier(state, c),
creditBalance: creditBalance(state, c.id),
}));
}
function createCustomer(state, body) {
const email = String(body.email || '').trim().toLowerCase();
const phoneDigits = String(body.phone || '').replace(/\D/g, '');
const duplicate = (state.customers || []).find((c) =>
(email && String(c.email || '').toLowerCase() === email) ||
(phoneDigits.length >= 7 && String(c.phone || '').replace(/\D/g, '') === phoneDigits));
if (duplicate && !body.force) return { duplicate };
const maxN = (state.customers || []).reduce((m, c) => {
const n = Number(String(c.id).split('-').pop()); return Number.isFinite(n) ? Math.max(m, n) : m;
}, 0);
const addrs = resolveAddresses(body, {});
const country = addrs.shippingAddress.country || body.country || 'UK';
const customer = {
id: `CUST-${String(maxN + 1).padStart(3, '0')}`,
name: String(body.name || 'New Customer').slice(0, 80),
email: body.email || '', phone: body.phone || '',
country, city: addrs.shippingAddress.city || body.city || (country === 'Norway' ? 'Oslo' : 'London'),
shippingAddress: addrs.shippingAddress,
billingAddress: addrs.billingAddress,
billingSameAsShipping: addrs.billingSameAsShipping,
address: addrs.address,
source: body.source || 'Manual', salesperson: body.salesperson || 'Amara',
tier: body.tier && body.tier !== 'Auto' ? body.tier : null,
notes: body.notes || '', birthday: body.birthday || null, anniversary: body.anniversary || null,
since: dateOffset(0), currency: country === 'Norway' ? 'NOK' : 'GBP', referralCode: referralCodeFor({name:body.name}, maxN),
};
state.customers.unshift(customer);
logEvent(state, `Customer ${customer.id} added (${customer.name}, ${country})`, 'customer', 'Customer added');
return { customer };
}

const { seedCosting, ensureCosting, orderCosting, productBom } = createCosting({ money, dateOffset, priceProduct });
const { ensurePartners, applyPartnerAction } = makePartners({ money, dateOffset, logEvent, priceProduct, createCustomer, createOrder, formatAddress, resolveAddresses });
function seedState(){return buildNilState({}, {firstProduct:false});}
let persistence='postgres';

export async function loadState() {
 const doc=await loadDoc(BLOB_PATH);
 const state=doc || buildNilState({}, {firstProduct:false});
 if(state.v!==STATE_VERSION) throw new Error('Unsupported ERP database version');
 state.liveMode=true;
 const changed=await pullShared(state,{createCustomer,createOrder,refreshOrderStatus});
 ensureCatalogue(state); ensureJewellery(state); ensureStorefront(state); ensureCosting(state); ensurePartners(state); ensureFeatures(state); ensureRingDesigns(state); ensureShipping(state);
 persistence='postgres';
 if(!doc||changed) await saveDoc(BLOB_PATH,state);
 return state;
}

let fileSeq=0;
let cachedUsers=[];
async function offloadMedia(state){
  const put=async(dataUrl,name)=>{
    const m=/^data:([^;]+);base64,(.*)$/s.exec(String(dataUrl||''));
    if(!m) return dataUrl;
    const id='FILE-'+Date.now().toString(36)+'-'+(++fileSeq);
    const path='detara-erp-demo/files/'+id+'-'+String(name||'file').replace(/[^A-Za-z0-9._-]/g,'_').slice(0,60);
    await putFile(path,Buffer.from(m[2],'base64'),m[1]);
    state.files=state.files||[];state.files.unshift({id,path,name:name||id,contentType:m[1],url:'/api/files/'+id,uploadedAt:new Date().toISOString()});
    return '/api/files/'+id;
  };
  for(const prod of state.products||[]){
    if(Array.isArray(prod.images)) for(let i=0;i<prod.images.length;i++) if(String(prod.images[i]).startsWith('data:')) prod.images[i]=await put(prod.images[i],prod.sku+'-image-'+i+'.jpg');
    if(Array.isArray(prod.videos)) for(const v of prod.videos) if(v&&String(v.src||'').startsWith('data:')) v.src=await put(v.src,prod.sku+'-video.mp4');
  }
  for(const ord of state.orders||[]){
    if(Array.isArray(ord.routePhotos)) for(const ph of ord.routePhotos) if(ph&&String(ph.src||'').startsWith('data:')) ph.src=await put(ph.src,ph.name||(ord.id+'-stage-photo.jpg'));
  }
  for(const job of state.cadJobs||[]){
    if(Array.isArray(job.renders)) for(const r of job.renders) if(r&&String(r.src||'').startsWith('data:')) r.src=await put(r.src,r.name||(job.id+'-render.jpg'));
  }
}
export async function saveState(state) {
 await offloadMedia(state);
 state._rev=(state._rev||0)+1;
 await pushShared(state,{priceProduct});
 await saveDoc(BLOB_PATH,state);
 persistence='postgres';
 return state;
}

let currentActor = { name: 'System', role: '' };
function timelineCategory(text, type) {
  const t = `${type || ''} ${text || ''}`.toLowerCase();
  if (/payment|paid|balance|invoice|refund/.test(t)) return 'Payment';
  if (/cad|design approval|render/.test(t)) return 'CAD';
  if (/qc|quality|non-conformance|rework/.test(t)) return 'QC';
  if (/dispatch|packed|packaging|checklist/.test(t)) return 'Dispatch';
  if (/ship|tracking|courier|delivered|delay|customs/.test(t)) return 'Shipping';
  if (/customer|whatsapp|email|notification|approval link|tracking link/.test(t)) return 'Customer Update';
  if (/stage|production|casting|setting|polishing|plating|route/.test(t)) return 'Stage';
  if (/order/.test(t)) return 'Order';
  return 'Update';
}
function logEvent(state, text, type = 'update', title = 'DETARA ERP update') {
const stamp = Date.now();
const orderMatch = String(text || '').match(/DET-\d{4}-\d{4,}/);
const orderId = orderMatch ? orderMatch[0] : (currentActor.orderId || null);
const category = timelineCategory(text, type);
const entry = {
id: `ACT-${stamp}-${state.activity.length + 1}`,
at: new Date().toISOString(),
time: new Date().toISOString(),
text,
message: text,
type,
category,
orderId,
user: currentActor.name || 'System',
userRole: currentActor.role || '',
};
state.activity.unshift(entry);
state.notifications.unshift({
id: `NOT-${stamp}-${state.notifications.length + 1}`,
at: entry.at,
title,
message: text,
text,
type,
category,
orderId,
user: entry.user,
userRole: entry.userRole,
read: false,
});
state.activity = state.activity.slice(0, 300);
state.notifications = state.notifications.slice(0, 300);
}

const listField=(v,fb)=>Array.isArray(v)&&v.length?v:(typeof v==='string'&&v.trim()?v.split(/[,;|]/).map(x=>x.trim()).filter(Boolean):fb);
const byId = (list, id) => (list || []).find((item) => item.id === id);
const byIdOrOrder = (list, id) =>
byId(list, id) || (list || []).find((item) => item.orderId === id);

function daysInStage(order){
 if(!order||!order.stageEnteredAt||Number(order.stage)>=6)return null;
 return Math.max(0,Math.floor((Date.now()-new Date(order.stageEnteredAt).getTime())/86400000));
}
/* Dispatch gate: production + QC + dispatch checklist must be complete
   before Dispatch. Courier, tracking number and tracking status options
   are available only after dispatch. The DETARA Assurance Certificate
   tick is optional and never blocks dispatch. Only the Super Admin may
   override a pending customer balance. */
function dispatchChecklistMissing(state, order, shipment) {
 const sh = shipment || (state.shipments || []).find((s) => s.orderId === order.id);
 const cl = (sh && sh.checklist) || {};
 const route = detailedRoute(state, order);
 const routeDone = (name) => {
  const step = route.find((r) => r.name === name);
  return step ? step.status === 'Completed' || step.status === 'Skipped' : Number(order.stage) >= 5;
 };
 const missing = [];
 const production = ['CAD','Stone Procurement','Metal Procurement','Casting','Pre-Setting Inspection','Setting','Finishing','Polishing','Plating'];
 production.forEach((name) => { if (!routeDone(name)) missing.push(`Production: ${name}`); });
 if (!routeDone('Final QC')) missing.push('QC: Final QC');
 const qc = (state.qc || []).find((q) => q.orderId === order.id);
 if (!cl.qcPassed && !(qc && /Approved|Passed/.test(qc.result || qc.status || ''))) missing.push('QC: QC Approved');
 const certOption = String(order.certificateOption || order.cert || '');
 if (!routeDone('Certification') && !cl.certificationDone && !cl.certificateIncluded && !/No Certificate/i.test(certOption)) missing.push('Dispatch Checklist: Certification');
 if (!routeDone('Photography') && !cl.photographyDone) missing.push('Dispatch Checklist: Photography');
 if (!routeDone('Packaging') && !cl.packagingSealed) missing.push('Dispatch Checklist: Packaging');
 const required = [
  ['addressVerified', 'Address confirmed'],
  ['invoiceIncluded', 'Invoice included'],
  ['packagingSealed', 'Packaging sealed'],
  ['hallmarkChecked', 'Hallmark checked'],
  ['warrantyCard', 'Warranty card'],
 ];
 required.forEach(([key, label]) => { if (!cl[key]) missing.push(`Dispatch Checklist: ${label}`); });
 const giftNeeded = (order.gift && order.gift !== 'No Gift') || (order.personalisation && order.personalisation.giftWrap);
 if (giftNeeded && !cl.giftPack) missing.push('Dispatch Checklist: Gift pack + message');
 const hallmarkBlocked = (state.hallmarks || []).find((h) => h.orderId === order.id && h.required && h.status !== 'Hallmarked');
 if (hallmarkBlocked) missing.push(`Dispatch Checklist: Required hallmark complete (${hallmarkBlocked.id} is ${hallmarkBlocked.status})`);
 return missing;
}
function dispatchGuard(state, order, opts = {}, shipment = null) {
 const missing = dispatchChecklistMissing(state, order, shipment);
 if (missing.length) return `BLOCKED:Dispatch blocked — complete the checklist first: ${missing.join(', ')}. Courier and tracking options appear after dispatch. Certificate tick is optional.`;
 refreshOrderStatus(order);
 if (order.balance > 0) {
   if (opts.override && opts.role === 'Super Admin') return null;
   return `BLOCKED:Dispatch blocked — customer balance £${order.balance.toLocaleString('en-GB')} is pending. Collect payment first, or the Super Admin can use Admin Override Dispatch.`;
 }
 return null;
}
function ensureQcAndShipment(state, order) {
if (order.stage >= 4 && !state.qc.some((q) => q.orderId === order.id)) {
state.qc.unshift({
id: `QC-${Date.now()}`,
orderId: order.id,
inspector: 'Verify QC Labs',
date: dateOffset(0),
checks: {
dimensions: false, stoneSecurity: false, polish: false,
hallmark: false, certificateMatch: false, finalInspection: false,
},
result: 'Pending',
status: 'Pending',
notes: 'QC record created when the order reached QC.',
});
}
if (order.stage >= 5 && !state.shipments.some((s) => s.orderId === order.id)) {
state.shipments.unshift({
id: `SHP-${Date.now()}`,
orderId: order.id,
customerId: order.customerId,
country: order.country,
city: order.city,
courier: 'DHL', carrier: 'DHL',
trackingNumber: '', tracking: 'Tracking pending', trackingMasked: 'Tracking pending', trackingLink: '', aftershipLink: '', aftershipSlug: 'dhl', aftershipTrackingId: '',
trackingStatus: 'Packed', previousTrackingStatus: '', delayed: false, delayReason: '', trackingSource: 'Manual', trackingHistory: [{status:'Packed',at:new Date().toISOString(),source:'Manual',note:'Packed — tracking number pending.'}], trackingUpdatedAt: new Date().toISOString(),
status: 'Ready',
dispatchedAt: null,
deliveredAt: null,
eta: dateOffset(3),
checklist: {
qcPassed: false, certificateIncluded: false, invoiceIncluded: false,
packagingSealed: false, addressVerified: false,
},
});
}
}

function advanceOrder(state, orderId, opts = {}) {
const order = byId(state.orders, orderId);
if (!order) return null;
if (order.stage === 0 && order.personalisation && order.personalisation.required && order.personalisation.status !== 'Approved') {
return `BLOCKED:Personalisation preview is ${order.personalisation.status || 'Draft'} — customer must approve engraving text/font preview before production (personalised items cannot be returned).`;
}
if (order.stage === 0) {
const cad=(state.cadJobs||[]).find(j=>j.orderId===order.id);
if(cad&&cad.status!=='Locked for Production'&&cad.status!=='Approved / Locked')
 return `BLOCKED:CAD is ${cad.status} — complete design approval and lock the CAD before Casting.`;
}
if (order.stage === 4) {
const qc=(state.qc||[]).find(q=>q.orderId===order.id);
if(!qc||qc.result!=='Approved')return 'BLOCKED:QC is not approved — complete QC before Dispatch.';
}
if (order.stage === 5) {
const guard = dispatchGuard(state, order, opts);
if (guard) return guard;
ensureJewellery(state);
const blocked = (state.hallmarks || []).find((h) => h.orderId === order.id && h.required && h.status !== 'Hallmarked');
if (blocked) {
logEvent(state, `Dispatch blocked for ${order.id}: hallmark ${blocked.id} is ${blocked.status}`, 'hallmark', 'Dispatch blocked — hallmark pending');
return `BLOCKED:Dispatch blocked — required hallmark ${blocked.id} is ${blocked.status}. Complete hallmarking first.`;
}
}
if (order.stage < 6) { order.stage += 1; order.stageEnteredAt = new Date().toISOString(); }
refreshOrderStatus(order);
ensureQcAndShipment(state, order); syncStage(state,order.id,order.stage,true); materializeRoute(order,order.stage);
if (order.stage >= 6) {
const shipment = state.shipments.find((s) => s.orderId === order.id);
if (shipment && shipment.status !== 'Delivered') recordTrackingStatus(shipment, 'Delivered', { note: 'Delivered — order stage completed.' });
}
logEvent(
state,
`Order ${order.id} advanced to ${order.stageName}`,
'stage',
'Order stage updated',
);
return order;
}

function nextInFlow(flow, current) {
const idx = flow.indexOf(current);
if (idx === -1) return flow[0];
return flow[Math.min(idx + 1, flow.length - 1)];
}

export const ROLES=['Super Admin','Operations Manager','Sales Manager','Sales Executive','CAD Manager','Procurement Manager','Inventory Manager','Production Manager','Finance Manager','QC Manager','Dispatch Manager','Customer Support','Auditor','Vendor','Customer','Sales Partner'];
const EDIT={
 'Super Admin':['*'],'Admin':['*'],
 'Operations Manager':['orders','production','cad','qc','shipping','customers'],
 'Sales Manager':['customers','orders','leads','storefront','offers','vip','credit'],
 'Sales Executive':['customers','orders','leads'],
 'CAD Manager':['cad'],'Procurement Manager':['procurement','materials','vendors'],
 'Inventory Manager':['inventory','materials','products'],
 'Production Manager':['production','vendors','orders','materials'],
 'Finance Manager':['finance','credit'],
 'QC Manager':['qc','certificates','hallmarking'],
 'Dispatch Manager':['shipping','customs'],
 'Customer Support':['support','customers','leads'],
 'Auditor':[],'Vendor':['vendor'],'Customer':[],'Sales Partner':['partner']};
EDIT['Sales Manager'].push('partner');EDIT['Finance Manager'].push('partner');
const ACTION_MODULE=(type,body)=>{
 if(/^partner/.test(type))return'partner'; if(/consultation|referral|anniversary/.test(type))return'leads'; if(/buyback/.test(type))return'support'; if(/loose-stone/.test(type))return'inventory'; if(/gold/.test(type))return'settings';
 if(/cad/.test(type))return'cad'; if(/qc/.test(type))return'qc';
 if(/quote|poNext/.test(type))return'procurement'; if(/material|metal/.test(type))return'materials';
 if(/invoice|payment|costing/.test(type))return'finance'; if(/aftership|salesperson/.test(type))return'settings'; if(/dispatch|shipment/.test(type))return'shipping';
 if(/cert/.test(type))return'certificates'; if(/hallmark/.test(type))return'hallmarking';
 if(/stone/.test(type))return'inventory'; if(/product|category/.test(type))return'products';
 if(/customer|review-visibility/.test(type))return'customers'; if(/banner|announcement|popup|page|links/.test(type))return'storefront';
 if(/coupon|campaign/.test(type))return'offers'; if(/vip/.test(type))return'vip'; if(/credit/.test(type))return'credit';
 if(/lead/.test(type))return'leads'; if(/customs/.test(type))return'customs';
 if(/rate|reset|live-mode/.test(type))return'settings'; if(/advance/.test(type))return'production';
 if(type==='create-record')return ({category:'products',vendor:'vendors',cad:'cad',requirement:'procurement',material:'materials',qc:'qc',shipment:'shipping',certificate:'certificates',hallmark:'hallmarking',stone:'inventory',aftersales:'support',return:'support',customs:'customs',lead:'leads',invoice:'finance'})[body.kind]||'orders';
 return'orders';};
function roleAllowed(role,module){const list=EDIT[role];if(!list)return false;return list.includes('*')||list.includes(module)}


const ringDesignAction = makeRingDesignAction({ byId, findSetting, SHAPES, normaliseOrigin, priceOrder, money, logEvent, createOrder });
const { bulkImport, exportData } = makeImportExport({ ensureCosting, productBom, formatAddress, createCustomer, createOrder, createProduct, logEvent });
const applyAction = makeApplyAction({ dispatchGuard, PO_FLOW, INVOICE_FLOW, advanceOrder, applyPartnerAction, applyRouteModelVendors, bulkImport, byId, byIdOrOrder, dateOffset, detailedRoute, ensureCosting, ensureFeatures, ensureJewellery, ensureStorefront, formatAddress, goldAlertInfo, jobToken, logEvent, money, nextInFlow, orderCosting, referralCodeFor, refreshOrderStatus, resolveAddresses, round3, seedState, buildNilState, syncStage, warrantyInfo, creditBalance, productFields, listField, applyAutoSeo, findDuplicateProduct, suggestUniqueProductName, ALL_METALS });
function createOrder(state, body) {
const customer =
byId(state.customers, body.customerId) || (body.customerId ? null : state.customers[0]);
if (!customer) throw new Error('Add a customer first — select an existing customer or create a new customer in the order form.');
const setting = findSetting(body.setting).name;
const shape = SHAPES.includes(body.shape) ? body.shape : 'Round';
const origin = normaliseOrigin(body.origin);
const carat = Number(body.carat) || 1;
const metal = body.metal || '18K White Gold';
const size = Number(body.size ?? body.ringSize) || 7;
const priceBreak = priceOrder({ setting, shape, origin, carat, metal, size }, state.rate);
const price = priceBreak.total;
const estCost = money(price * 0.58);
const deliveryDate = body.deliveryDate || body.dueDate || dateOffset(21);
const certRaw = body.certificateOption || body.certificate;
const cert = ['No Certificate','DETARA Assurance Certificate (Softcopy)','GIA','IGI','Both'].includes(certRaw) ? certRaw : (certRaw === 'IGI / GIA' ? 'Both' : 'DETARA Assurance Certificate (Softcopy)');
const labCertificateRequested = ['GIA','IGI','Both'].includes(cert);
const certificatePriceNote = labCertificateRequested
  ? 'DETARA Assurance Certificate (Softcopy) included at no extra charge. GIA/IGI lab certificate fee is extra — confirm with client before final quote; not auto-added in ERP price yet.'
  : 'DETARA Assurance Certificate (Softcopy) included at no extra charge. No GIA/IGI lab fee.';
const orderAddrs = resolveAddresses(body, customer);

const maxNumber = state.orders.reduce((max, o) => {
const n = Number(String(o.id).split('-').pop());
return Number.isFinite(n) ? Math.max(max, n) : max;
}, 100);
const orderId = `DET-2026-${String(maxNumber + 1).padStart(6, '0')}`;

const order = refreshOrderStatus({
id: orderId,
customerId: customer.id,
customerName: customer.name,
productId: body.productId || null,
productTitle: body.productTitle ? String(body.productTitle).slice(0,200) : null,
colour: body.colour ? String(body.colour).slice(0,40) : 'D–G (curated)',
clarity: body.clarity ? String(body.clarity).slice(0,40) : 'VVS (curated)',
cut: ['Excellent','Very Good','Good','Ideal','Hearts & Arrows'].includes(body.cut) ? body.cut : 'Excellent',
paymentMethod: body.paymentMethod ? String(body.paymentMethod).slice(0,60) : 'Not Paid Yet',
paymentTerms: body.paymentTerms ? String(body.paymentTerms).slice(0,60) : 'Full Payment',
referralCode: body.referralCode ? String(body.referralCode).slice(0,60) : null,
setting,
shape,
origin,
carat,
metal,
size,
ringSize: size,
stage: 0,
stageEnteredAt: new Date().toISOString(),
routeEnteredAt: {},
stageName: STAGES[0],
status: STAGE_STATUS[0],
payment: 'Unpaid',
paymentStatus: 'Unpaid',
source: body.source || customer.source || 'Website', designCode: body.designCode || designCode({setting,shape,origin,carat,metal,size}), ukSize: usToUk(size),
country: (body.shippingAddress && body.shippingAddress.country) || body.country || customer.country,
city: (body.shippingAddress && body.shippingAddress.city) || customer.city,
shippingAddress: orderAddrs.shippingAddress,
billingAddress: orderAddrs.billingAddress,
billingSameAsShipping: orderAddrs.billingSameAsShipping,
currency: 'GBP',
price,
total: price,
priceBreak,
paid: Math.max(0, Math.min(body.paidPct!==undefined&&body.paidPct!==null&&body.paidPct!=='' ? money(price * Math.max(0, Math.min(100, Number(body.paidPct)||0)) / 100) : money(body.paid), price)),
balance: price,
orderDate: dateOffset(0),
createdAt: new Date().toISOString(),
deliveryDate,
dueDate: deliveryDate,
overdue: false,
proposalDate: /^\d{4}-\d{2}-\d{2}$/.test(String(body.proposalDate||'')) ? body.proposalDate : null,
route: buildRoute(0, deliveryDate, estCost, state.vendors),
priority: body.priority || 'Normal',
salesperson: body.salesperson || customer.salesperson,
engraving: (body.personalisation && body.personalisation.type==='None') ? '' : (body.engraving || ''),
personalisation: body.personalisation && typeof body.personalisation==='object' && body.personalisation.type && body.personalisation.type!=='None' ? { text:'',font:'Serif',name:'',date:'',photoName:'',giftWrap:false,giftMessage:'',sizeLength:'',status:'Draft',required:true,...body.personalisation } : null,
resizeHistory: [], plating: null, insurance: null, giftPack: body.giftPack || { wrap: 'Signature Gift Pack', message: '', card: 'Handwritten Card' }, warrantyCard: { number: '', issuedAt: null },
cert,
certificate: cert,
certificateOption: cert,
certificateRequested: labCertificateRequested,
assuranceCertificateSoftcopy: true,
certificatePriceNote,
certNo: cert === 'No Certificate' ? '' : '',
estCost,
actCost: 0,
actualCost: 0,
notes: body.notes || 'Made-to-order DETARA order.',
jobToken: jobToken(), routePhotos: [], routeDone: [], routeSkipped: [], routeModel: body.routeModel === 'B' ? 'B' : 'A', modelAVendor: body.modelAVendor || undefined, modelAQuote: Number(body.modelAQuote) > 0 ? Number(body.modelAQuote) : undefined, modelAQuoteSource: Number(body.modelAQuote) > 0 ? 'Manual vendor quote' : undefined, modelAQuoteCurrency: body.modelAQuoteCurrency||'INR', quoteCurrencyMigrated: true, cac: Math.max(0, Number(body.cac) || 0), clientRequestId: body.clientRequestId || null,
});
ensureFeatures(state);
const _salesperson=(state.salespeople||[]).find(x=>x.name===order.salesperson);
if(_salesperson){order.salespersonId=_salesperson.id;order.salespersonCommissionPct=Number(_salesperson.commissionPct)||0}
else{order.salespersonId=null;order.salespersonCommissionPct=0}
ensurePartners(state);
const _lead=body.partnerLeadId?(state.partnerLeads||[]).find(l=>l.id===body.partnerLeadId):null;
const _partner=(state.partners||[]).find(p=>p.id===(body.partnerId||(_lead&&_lead.partnerId))||p.code===String(body.partnerCode||body.refCode||'').toUpperCase());
if(_partner){
 if(_partner.email&&customer.email&&_partner.email.toLowerCase()===String(customer.email).toLowerCase())order.partnerSelfOrder=true;
 order.partnerId=_partner.id;order.partnerCode=_partner.code;order.partnerCommissionPct=_partner.commissionPct;
 if(_lead){_lead.status='Converted';_lead.orderId=order.id}
}

applyRouteModelVendors(order);
state.orders.unshift(order);
state.cadJobs.unshift({
id: `CAD-${Date.now()}`,
orderId: order.id,
customerId: customer.id,
designer: body.designer || '',
revision: 1,
status: body.designer ? 'Assigned' : 'Created',
renders: [], cadFiles: [], specs: {},
revisions: [{revision:1,status:body.designer?'Assigned':'Created',files:[],renders:0,at:new Date().toISOString(),note:''}],
approval: {status:'Not Sent',token:'',sentAt:'',decidedAt:'',comment:''},
due: dateOffset(3),
dueDate: dateOffset(3),
files: [`${order.id.toLowerCase()}-cad-v1.stl`],
setting,
shape,
carat,
});
logEvent(state, `Order ${order.id} created for ${customer.name}`, 'order', 'New order');
return order;
}

const slugify=(v)=>String(v||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function productFields(body, existing={}) {
 const images=listField(body.images ?? body.imageUrls ?? body.imageUrl ?? existing.images, existing.images||[]).slice(0,12).map(x=>String(x).slice(0,400000));
 const videos=(Array.isArray(body.videos)?body.videos:(existing.videos||[])).slice(0,6).map(v=>{
  const src=String((v&&v.src)||v||'').slice(0,3000000);
  const type=/youtube|youtu\.be/.test(src)?'youtube':/vimeo/.test(src)?'vimeo':'file';
  return {type,src,name:String((v&&v.name)||'Product video').slice(0,80)};}).filter(v=>v.src);
 return {
  title:String(body.title||body.name||existing.title||existing.name||'').slice(0,160),
  slug:slugify(body.slug||existing.slug||body.name||existing.name),
  shortDescription:String(body.shortDescription||existing.shortDescription||'').slice(0,300),
  collection:String(body.collection||existing.collection||'Core').slice(0,80),
  tags:listField(body.tags, existing.tags||[]),
  seoTitle:String(body.seoTitle||existing.seoTitle||'').slice(0,160),
  seoDescription:String(body.seoDescription||existing.seoDescription||'').slice(0,320),
  images, videos, imageUrl:images[0]||'', primaryImage:images[0]||'',
  purity:String(body.purity||existing.purity||'18K'), colour:String(body.colour||body.color||existing.colour||'White'),
  qualityColour:String(body.qualityColour||existing.qualityColour||'D-G'), clarity:String(body.clarity||existing.clarity||'VVS'),
  cut:String(body.cut||existing.cut||'Excellent'), certificate:String(body.certificate||existing.certificate||'DETARA Assurance Certificate (Softcopy)'),
  engravingOption:body.engravingOption!==undefined?!!body.engravingOption:(existing.engravingOption!==false),
  ringSizes:listField(body.ringSizes, existing.ringSizes||['US 4 / UK H','US 5 / UK J','US 6 / UK L','US 7 / UK N','US 8 / UK P','US 9 / UK R','US 10 / UK T']),
  comparePrice:Math.max(0,Number(body.comparePrice ?? existing.comparePrice)||0),
  manualPrice:Math.max(0,Number(body.manualPrice ?? body.price ?? existing.manualPrice)||0),
  stock:Math.max(0,Math.round(Number(body.stock ?? existing.stock)||0)),
  featured:body.featured!==undefined?!!body.featured:!!existing.featured,
  countries:listField(body.countries, existing.countries||['UK','Norway']),
  deliveryDays:Math.max(1,Math.round(Number(body.deliveryDays ?? existing.deliveryDays)||28)),
  warranty:String(body.warranty||existing.warranty||'2 years'), returnsNote:String(body.returnsNote||existing.returnsNote||'Personalised items are final sale unless faulty.'),
  personalisation:String(body.personalisation||existing.personalisation||''), personalisationFields:listField(body.personalisationFields, existing.personalisationFields||[]),
  view360Url:String(body.view360Url??existing.view360Url??'').slice(0,500),
  onHandImageUrl:String(body.onHandImageUrl??existing.onHandImageUrl??'').slice(0,500),
  sizeGuide:body.sizeGuide!==undefined?!!body.sizeGuide:(existing.sizeGuide!==false),
  giftPackAvailable:body.giftPackAvailable!==undefined?!!body.giftPackAvailable:(existing.giftPackAvailable!==false),
  certificateIncluded:body.certificateIncluded!==undefined?!!body.certificateIncluded:(existing.certificateIncluded!==false),
  hallmarkIncluded:body.hallmarkIncluded!==undefined?!!body.hallmarkIncluded:(existing.hallmarkIncluded!==false),
  warrantyCardIncluded:body.warrantyCardIncluded!==undefined?!!body.warrantyCardIncluded:(existing.warrantyCardIncluded!==false),
  priceBreakupVisible:body.priceBreakupVisible!==undefined?!!body.priceBreakupVisible:(existing.priceBreakupVisible!==false),
 };
}
function syncStage(state,orderId,stage,exact=false){
 const o=byId(state.orders,orderId);if(!o)return;
 const prevStage=Number(o.stage)||0;
 o.stage=exact?stage:Math.max(Number(o.stage)||0,stage);
 if(o.stage!==prevStage)o.stageEnteredAt=new Date().toISOString();
 refreshOrderStatus(o);ensureQcAndShipment(state,o);
 o.routeEnteredAt=o.routeEnteredAt||{};
 detailedRoute(state,o).forEach(r=>{if(r.status==='In Progress'&&!o.routeEnteredAt[r.name])o.routeEnteredAt[r.name]=o.stageEnteredAt||new Date().toISOString()});
 if(o.stage>=1)(state.cadJobs||[]).filter(j=>j.orderId===o.id&&j.status!=='Locked for Production').forEach(j=>{j.status='Locked for Production';ensureCad(j)});
 const sh=(state.shipments||[]).find(x=>x.orderId===o.id);
 if(sh){ensureShipmentTracking(sh); if(o.stage===5&&sh.status!=='Delivered'&&sh.status!=='Dispatched'){sh.status='Ready'; if(!sh.dispatchedAt&&sh.trackingStatus!=='Delay')sh.trackingStatus='Packed';} if(o.stage>=6&&sh.status!=='Delivered')recordTrackingStatus(sh,'Delivered',{note:'Delivered — order stage completed.'});}
}

function createProduct(state, body) {
if (!Array.isArray(state.products)) state.products = clone(PRODUCT_SEED);
const category = (state.categories||CATEGORIES).some((c) => c.name === body.category) ? body.category : 'Engagement Rings';
const prefix = category === 'BENAVI by DETARA' ? 'BNV-SLV' : category === 'Custom / Bespoke' ? 'DTR-CUS' : 'DTR-NEW';
const maxN = state.products.reduce((m, x) => { const n = Number(String(x.sku).split('-').pop()); return Number.isFinite(n) ? Math.max(m, n) : m; }, 0);
let sku = String(body.sku||'').trim() || `${prefix}-${String(maxN + 1).padStart(3, '0')}`; if(state.products.some(x=>x.sku===sku)) sku = `${sku}-${maxN+1}`;
const list = (v, fb) => Array.isArray(v) && v.length ? v : (typeof v === 'string' && v.trim() ? v.split(',').map((x) => x.trim()).filter(Boolean) : fb);
const prod = {
id: sku, sku,
name: String(body.name || 'Untitled Product').slice(0, 120),
category,
jewelleryType: String(body.jewelleryType || body.setting || 'Ring'),
pricingMode: body.pricingMode || ((state.categories||CATEGORIES).find((c) => c.name === category) || {}).pricingMode || 'Centre Diamond',
setting: String(body.setting || 'Classic Solitaire'),
shape: String(body.shape || 'Round'),
metals: list(body.metals, category==='BENAVI by DETARA'?['925 Sterling Silver']:ALL_METALS.slice(0,7)).filter(m=>ALL_METALS.includes(m)),
origins: list(body.origins, ['Natural', 'Lab-Grown']),
caratSteps: list(body.caratSteps, [0.25, 0.5, 0.7, 1, 1.5, 2]).map(Number).filter((n) => n > 0),
baseWeight: Math.max(0, Number(body.baseWeight) || 3.2),
melee: Math.max(0, Math.round(Number(body.melee) || 0)),
meleeMm: Math.max(0, Number(body.meleeMm) || 0),
description: String(body.description || 'Made to order.'),
status: body.status === 'Live' ? 'Live' : 'Draft',
...productFields(body),
};
if(!prod.metals.length)prod.metals=category==='BENAVI by DETARA'?['925 Sterling Silver']:ALL_METALS.slice(0,7);
 applyAutoSeo(state,prod,body);
 const dup=findDuplicateProduct(state,prod);
 if(dup&&!body.allowDuplicateTitle){
  const sug=suggestUniqueProductName(state,prod);
  const err=new Error('Duplicate '+dup.fields.join(' / ')+': "'+prod.name+'" already exists ('+(dup.product.sku||dup.product.id)+' — '+dup.product.name+'). Change the collection/name'+(sug?'. Suggested: "'+sug.name+'" (collection '+sug.collection+', slug '+sug.slug+').':'.'));
  err.duplicateProduct={sku:dup.product.sku||dup.product.id,name:dup.product.name,fields:dup.fields};
  err.suggestion=sug;
  throw err;
 }
 state.products.unshift(prod);
logEvent(state, `Product ${sku} created (${prod.name})`, 'product', 'Product created');
return prod;
}

// Empty Live Mode state: every business record cleared (orders, customers,
// products, partners, vendors, salespeople, finance, stock, storefront).
// Only settings survive: rate card, costing, buyback and shipping settings.
// Category definitions stay so new products can be listed straight away.
export function buildNilState(old = {}, opts = {}) {
const now = new Date().toISOString();
const empty = [
'orders','customers','vendors','cadJobs','requirements','quotes','pos','materials','qc','nc',
'payments','invoices','shipments','certificates','hallmarks','diamondInventory','meleeParcels',
'metalLedger','afterSales','returns','customs','leads','reviews','rewards','banners','pages',
'coupons','campaigns','creditLedger','customerMessages','partners','partnerLeads','partnerQuotes',
'commissionPayouts','consultations','referrals','buybacks','salespeople','salespersonPayouts',
'ringDesigns','files','meltingBatches','rateHistory','products','activity','notifications',
];
const state = {
v: STATE_VERSION,
liveMode: true,
liveModeAt: now,
dataNilVersion: DATA_NIL_VERSION,
dataNilAt: now,
seededAt: null,
_rev: Number(old._rev) || 0,
rate: old.rate ? clone(old.rate) : clone(DEFAULT_RATE),
categories: clone(CATEGORIES),
catalogueVersion: CATALOGUE_VERSION,
announcement: { enabled: false, text: '' },
vipSettings: old.vipSettings ? clone(old.vipSettings) : { thresholds: { VIP: 3000, VVIP: 8000 } },
metalLiveRates: {},
goldRates: { current: Number(old.goldRates?.current) || 0, thresholdPct: Number(old.goldRates?.thresholdPct) || 2, history: [] },
};
empty.forEach((k) => { state[k] = []; });
if (old.costingSettings) state.costingSettings = clone(old.costingSettings);
if (old.buybackSettings) state.buybackSettings = clone(old.buybackSettings);
if (old.shippingSettings) state.shippingSettings = clone(old.shippingSettings);
ensureJewellery(state); ensureStorefront(state); ensureCosting(state);
ensurePartners(state); ensureFeatures(state); ensureRingDesigns(state); ensureShipping(state);
if (opts.firstProduct) {
const prod = createProduct(state, {
name: 'Classic Solitaire Diamond Engagement Ring',
category: 'Engagement Rings',
jewelleryType: 'Ring',
setting: 'Classic Solitaire',
shape: 'Round',
metals: ['14K Yellow Gold','14K White Gold','14K Rose Gold','18K Yellow Gold','18K White Gold','18K Rose Gold','Platinum 950'],
origins: ['Natural','Lab-Grown'],
caratSteps: [0.25,0.5,0.75,1,1.5,2],
baseWeight: 3.2,
status: 'Draft',
collection: 'Core',
description: 'Made to order. First product listed after the live data start — edit weight, render and details before making it Live.',
seoTitle: 'Round Classic Solitaire Diamond Engagement Ring | DETARA',
seoDescription: 'Round classic solitaire diamond engagement ring, made to order in 14K, 18K Gold and Platinum. Natural or lab-grown diamond, 0.25-2.00ct, UK sizes H-T.',
shortDescription: 'Classic four-claw solitaire, made to order.',
});
prod.quotable = true;
prod.listedAfterDataNil = true;
}
logEvent(state, 'ERP live data initialized.', 'settings', 'Live Mode ON');
return state;
}

function statePayload(state, user) {
if (!state.liveMode && (!Array.isArray(state.products) || !state.products.length)) { state.products = clone(PRODUCT_SEED); state.categories = clone(CATEGORIES); }
ensureJewellery(state); ensureStorefront(state); ensureCosting(state); ensurePartners(state); ensureFeatures(state); ensureRingDesigns(state); ensureShipping(state);
const orders = (state.orders || []).map((o) => {
const costing = orderCosting(state, o);
const shipment = (state.shipments || []).find((sh) => sh.orderId === o.id);
const deliveredAt = shipment && shipment.deliveredAt ? String(shipment.deliveredAt).slice(0, 10) : null;
const returnPeriodEnd = deliveredAt ? (() => { const d = new Date(deliveredAt + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 30); return d.toISOString().slice(0, 10); })() : null;
let commissionStatus = null;
if (o.partnerId) {
if (o.returned) commissionStatus = 'Reversed — order returned';
else if (o.partnerSelfOrder) commissionStatus = 'Not eligible — self-order';
else if (!(Number(o.paid) > 0)) commissionStatus = 'Pending payment';
else if (!deliveredAt) commissionStatus = 'Earned on paid amount — pending delivery';
else if (returnPeriodEnd > dateOffset(0)) commissionStatus = 'Earned — in return period until ' + returnPeriodEnd;
else commissionStatus = 'Confirmed';
}
return {
...o,
daysInStage: daysInStage(o), stuck: (daysInStage(o) ?? 0) >= 2,
customer: o.customer || o.customerName || '', routeDetailed: detailedRoute(state,o), routeModel: o.routeModel||'A',
delivery: o.delivery || o.deliveryDate || o.dueDate || '',
created: o.created || o.createdAt || o.orderDate || '',
weight: o.weight || o.priceBreak?.weight || 0,
partnerCommissionAmount: costing.partnerCommission,
salespersonCommissionAmount: costing.salespersonCommission,
salespersonCommissionPct: costing.salespersonCommissionPct,
commissionStatus, returnPeriodEnd,
costing,
};
});
const payload = {
...state,
authUser: user ? publicUser(user) : null,
customers: enrichCustomers(state),
 vendors: (state.vendors||[]).map(vendorScore),
 goldAlert: goldAlertInfo(state),
orders,
products: enrichProducts(state),
categories: state.categories && state.categories.length ? state.categories : CATEGORIES,
settings: SETTINGS,
shapes: SHAPES,
stages: [...STAGES, 'Delivered'],
persistence,
};
payload.shippingSettings = user && user.role==='Super Admin'
  ? { aftership: { ...(state.shippingSettings?.aftership || {}), apiKeyConfigured: Boolean(process.env.AFTERSHIP_API_KEY), apiKeyStorage: 'Server environment (AFTERSHIP_API_KEY)' } }
  : { aftership: { enabled: Boolean(state.shippingSettings?.aftership?.enabled), mode: state.shippingSettings?.aftership?.mode || 'Manual' } };
delete payload.sessions; payload.users = user && user.role==='Super Admin' ? cachedUsers : [];
if (user && user.role !== 'Super Admin') {
  if (user.role === 'Vendor') {
    const mine = user.linkedVendor || '__no_vendor__';
    payload.vendors = (payload.vendors||[]).filter(v=>v.name===mine);
    payload.orders = payload.orders.filter(o=>(o.routeDetailed||[]).some(r=>String(r.vendor).includes(mine))||(o.route||[]).some(r=>r.vendor===mine));
    payload.invoices = (payload.invoices||[]).filter(i=>String(i.vendor).includes(mine));
    payload.customers=[];payload.products=[];payload.leads=[];payload.creditLedger=[];payload.cadJobs=[];payload.returns=[];payload.afterSales=[];payload.customerMessages=[];payload.shipments=[];
    const maskName=(n)=>{const parts=String(n||'Customer').trim().split(/\s+/);return parts.map((x,i)=>i===0?x:(x[0]||'')+'***').join(' ')};
    payload.orders=payload.orders.map(o=>{const x={...o};x.customer=maskName(o.customer||o.customerName);x.customerName=x.customer;delete x.authCertificate;delete x.shippingAddress;delete x.billingAddress;delete x.address;delete x.email;delete x.phone;return x});
  } else if (user.role === 'Customer') {
    payload.orders = user.linkedCustomerId ? payload.orders.filter(o=>o.customerId===user.linkedCustomerId) : [];
    payload.customers=[];payload.vendors=[];payload.invoices=[];payload.payments=[];payload.leads=[];payload.creditLedger=[];payload.notifications=[];
    const myOrderIds=new Set(payload.orders.map(o=>o.id)); payload.cadJobs=(payload.cadJobs||[]).filter(j=>myOrderIds.has(j.orderId)); payload.returns=(payload.returns||[]).filter(r=>myOrderIds.has(r.orderId)); payload.afterSales=(payload.afterSales||[]).filter(t=>myOrderIds.has(t.orderId)); payload.shipments=(payload.shipments||[]).filter(sh=>myOrderIds.has(sh.orderId));
  } else if (user.role === 'Sales Partner') {
    const pid = user.linkedPartnerId;
    payload.partners=(payload.partners||[]).filter(x=>x.id===pid);
    payload.partnerLeads=(payload.partnerLeads||[]).filter(l=>l.partnerId===pid);
    payload.partnerQuotes=(payload.partnerQuotes||[]).filter(q=>q.partnerId===pid&&!q.archived);
    payload.commissionPayouts=(payload.commissionPayouts||[]).filter(x=>x.partnerId===pid);
    payload.orders=payload.orders.filter(o=>pid&&o.partnerId===pid).map(o=>{const x={...o};delete x.authCertificate;return x});
    payload.customers=(payload.customers||[]).filter(c=>c.partnerId===pid&&!c.archived);
    payload.products=(payload.products||[]).filter(p=>p.status==='Live'||p.quotable);
    payload.vendors=[];payload.invoices=[];payload.leads=[];payload.creditLedger=[];payload.payments=[];
    payload.cadJobs=[];payload.qc=[];payload.nc=[];payload.materials=[];payload.requirements=[];
    payload.quotes=[];payload.pos=[];payload.shipments=[];payload.certificates=[];payload.hallmarks=[];
    payload.diamondInventory=[];payload.meleeParcels=[];payload.metalLedger=[];payload.afterSales=[];
    payload.returns=[];payload.customs=[];payload.reviews=[];payload.rewards=[];payload.activity=[];
    payload.notifications=[];payload.meltingBatches=[];payload.rateHistory=[];payload.customerMessages=[];
  }
  const ownSalesperson = ['Sales Executive','Sales Manager'].includes(user.role)
    ? (payload.salespeople||[]).find(sp=>sp.id===user.linkedSalespersonId)
      || (payload.salespeople||[]).find(sp=>sp.email && String(sp.email).toLowerCase()===String(user.email||'').toLowerCase())
      || (payload.salespeople||[]).find(sp=>String(sp.name||'').toLowerCase()===String(user.name||'').toLowerCase())
      || null
    : null;
  payload.mySalespersonId = ownSalesperson ? ownSalesperson.id : null;
  if (user.role === 'Sales Executive') {
    payload.salespeople = ownSalesperson ? [ownSalesperson] : [];
    payload.salespersonPayouts = ownSalesperson ? (payload.salespersonPayouts||[]).filter(x=>x.salespersonId===ownSalesperson.id) : [];
    payload.payments = (payload.payments||[]).filter(x=>x.type!=='Salesperson Commission Payout' || (ownSalesperson && x.salespersonId===ownSalesperson.id));
    payload.orders = payload.orders.map(o=>{
      if (ownSalesperson && (o.salespersonId===ownSalesperson.id || o.salesperson===ownSalesperson.name)) return o;
      const x={...o}; delete x.salespersonCommissionAmount; delete x.salespersonCommissionPct; return x;
    });
  } else if (!['Super Admin','Sales Manager','Finance Manager','Auditor'].includes(user.role)) {
    payload.salespersonPayouts = [];
    payload.orders = payload.orders.map(o=>{const x={...o}; delete x.salespersonCommissionAmount; delete x.salespersonCommissionPct; return x;});
  }
  if (['Vendor','Customer','Sales Partner'].includes(user.role)) {
 const allowed=new Set(['v','liveMode','_rev','persistence','authUser','orders','products','categories','rate','settings','shapes','stages','vendors','customers','invoices','cadJobs','returns','afterSales','shipments','partners','partnerLeads','partnerQuotes','commissionPayouts','ringDesigns','users']);
 for(const [k,v] of Object.entries(payload))if(Array.isArray(v)&&!allowed.has(k))payload[k]=[];
 const myOrders=new Set(payload.orders.map(o=>o.id));
 payload.ringDesigns=(payload.ringDesigns||[]).filter(d=>user.role==='Customer'&&!!user.linkedCustomerId&&d.customerId===user.linkedCustomerId || user.role==='Sales Partner'&&!!user.linkedPartnerId&&d.partnerId===user.linkedPartnerId);
 payload.salespeople=[]; payload.salespersonPayouts=[]; payload.consultations=[]; payload.referrals=[]; payload.goldRates=null; payload.goldAlert=null; }
  if (!['Finance Manager','Auditor'].includes(user.role)) {
    payload.orders = payload.orders.map(o=>{const x={...o};delete x.costing;delete x.estCost;delete x.actCost;return x;});
    payload.products = (payload.products||[]).map(p=>{const x={...p};delete x.bom;delete x.grossProfit;delete x.marginPct;delete x.lowMargin;return x;});
  }
}
return payload;
}

function sendJson(res, statusCode, payload) {
const body = JSON.stringify(payload);
if (typeof res.writeHead === 'function') {
res.writeHead(statusCode, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
res.end(body);
} else if (typeof res.status === 'function' && typeof res.json === 'function') {
res.status(statusCode).json(payload);
} else {
res.statusCode = statusCode;
res.setHeader?.('Content-Type', 'application/json');
res.setHeader?.('Cache-Control', 'no-store');
res.end(body);
}
}

async function readBody(req) {
if (req._bodyCache !== undefined) return req._bodyCache;
if (req.body !== undefined && req.body !== null && req.body !== '') {
if (typeof req.body === 'string') {
try { return JSON.parse(req.body); } catch { return {}; }
}
return req.body;
}
if (typeof req[Symbol.asyncIterator] !== 'function') return {};
let text = '';
for await (const chunk of req) {
text += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
}
if (!text.trim()) return {};
try { req._bodyCache = JSON.parse(text); } catch { req._bodyCache = {}; } return req._bodyCache;
}

export async function handleApi(req, res, url) {
  const p0 = (url instanceof URL ? url : new URL(String(url || req.url || '/'), 'http://localhost')).pathname;
  const mutatingPath = ['/api/orders','/api/products','/api/customers','/api/action','/api/advance','/api/import','/api/files'].includes(p0.replace(/\/+$/,''));
  return mutatingPath ? withLock(() => handleApiInner(req, res, url)) : handleApiInner(req, res, url);
}
async function handleApiInner(req, res, url) {
const parsed = url instanceof URL ? url : new URL(String(url || req.url || '/'), 'http://localhost');
const path = parsed.pathname.replace(/\/+$/, '') || '/';
const method = String(req.method || 'GET').toUpperCase();

const known = ['/api/state', '/api/price', '/api/orders', '/api/products', '/api/customers', '/api/offer-check', '/api/action', '/api/advance', '/api/import', '/api/export', '/api/auth/login', '/api/auth/logout', '/api/auth/me', '/api/auth/change-password', '/api/auth/users', '/api/files', '/api/cad-approval', '/api/job-update', '/api/qr', '/api/certificate-view', '/api/certificate-pdf', '/api/certificate-share'];
if (/^\/api\/files\/[A-Za-z0-9-]+$/.test(path)) { /* file download handled below */ }
else if (!known.includes(path)) return false;

try {
// --- Phase 1: real login. Role comes from the session, never the client. ---
if (path === '/api/auth/login') {
  if (method !== 'POST') { sendJson(res, 405, { ok:false, error:'Method not allowed' }); return true; }
  const b = await readBody(req);
  const result = await login(b.email, b.password);
  if (!result) { sendJson(res, 401, { ok:false, error:'Invalid email or password.' }); return true; }
  res.setHeader?.('Set-Cookie', 'detara_session=' + encodeURIComponent(result.token) + '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' + (7*86400));
  sendJson(res, 200, { ok:true, token: result.token, user: result.user });
  return true;
}
const user = await sessionUser(req);
if (path === '/api/job-update') {
  const state = await loadState(); ensureFeatures(state);
  const token = parsed.searchParams.get('token') || '';
  const order = (state.orders||[]).find(o=>o.jobToken && o.jobToken === token);
  if (!order) { sendJson(res, 404, { ok:false, error:'Job link invalid or expired.' }); return true; }
  const route = detailedRoute(state, order).map(r=>({name:r.name,step:r.step,status:r.status,blockedBy:r.blockedBy,vendor:r.vendor}));
  sendJson(res, 200, { ok:true, job:{ orderId:order.id, setting:order.setting, shape:order.shape, carat:order.carat, origin:order.origin, metal:order.metal, size:order.size, stageName:order.stageName, deliveryDate:order.deliveryDate, route, photos:(order.routePhotos||[]).slice(0,6) }, orders:[], customers:[], products:[], vendors:[], rate:state.rate, persistence });
  return true;
}
if (path === '/api/cad-approval') {
  const state = await loadState();
  const token = parsed.searchParams.get('token') || '';
  const job = (state.cadJobs||[]).find(j=>j.approval && j.approval.token === token);
  if (!job) { sendJson(res, 404, { ok:false, error:'Approval link invalid.' }); return true; }
  sendJson(res, 200, { ok:true, cadJobs:[{id:job.id,orderId:job.orderId,status:job.status,renders:job.renders||[],approval:job.approval}], orders:[], customers:[], products:[], vendors:[], rate:state.rate, persistence });
  return true;
}

if (await handleCertificateApi({ req, res, parsed, path, user, loadState, ensureFeatures, saveState, logEvent, sendJson })) return true;
if (!user) {
  // Customer CAD approval decision is the one public action (token-guarded).
  if (path === '/api/action' && method === 'POST') {
    const peek = await readBody(req);
    if (!['cad-customer-decision','job-qr-complete'].includes(peek.type)) { sendJson(res, 401, { ok:false, error:'Please sign in to continue.', authRequired:true }); return true; }
  } else { sendJson(res, 401, { ok:false, error:'Please sign in to continue.', authRequired:true }); return true; }
}
if (path === '/api/auth/me') { sendJson(res, 200, { ok:true, user: publicUser(user) }); return true; }
if (path === '/api/qr') {
  const data = String(parsed.searchParams.get('data') || '').slice(0, 500);
  if (!data) { sendJson(res, 400, { ok:false, error:'data is required' }); return true; }
  const QRCode = (await import('qrcode')).default;
  const svg = await QRCode.toString(data, { type:'svg', width:220, margin:1, errorCorrectionLevel:'M' });
  res.statusCode = 200;
  res.setHeader?.('content-type','image/svg+xml');
  res.setHeader?.('cache-control','private, max-age=3600');
  res.end(svg);
  return true;
}
if (path === '/api/auth/logout') {
  await logout(user._token);
  res.setHeader?.('Set-Cookie', 'detara_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  sendJson(res, 200, { ok:true }); return true;
}
if (path === '/api/auth/change-password') {
  const b = await readBody(req);
  const r = await changePassword(user.id, b.currentPassword, b.newPassword);
  sendJson(res, r.error ? 400 : 200, { ok: !r.error, ...r }); return true;
}
if (path === '/api/auth/users') {
  if (user.role !== 'Super Admin') { sendJson(res, 403, { ok:false, error:'Only the Super Admin can manage users.' }); return true; }
  const b = method === 'POST' ? await readBody(req) : { action:'list' };
  const r = await manageUsers(b);
  sendJson(res, r.error ? 400 : 200, { ok: !r.error, ...r }); return true;
}
if (path === '/api/files' && method === 'POST') {
  const b = await readBody(req);
  const m = /^data:([^;]+);base64,(.*)$/s.exec(String(b.dataUrl||''));
  if (!m) { sendJson(res, 400, { ok:false, error:'File data is required.' }); return true; }
  const state = await loadState();
  const id = 'FILE-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
  const safeName = String(b.name||'file').replace(/[^A-Za-z0-9._-]/g,'_').slice(0,60);
  const filePath = 'detara-erp-demo/files/' + id + '-' + safeName;
  await putFile(filePath, Buffer.from(m[2],'base64'), m[1]);
  state.files = state.files || [];
  state.files.unshift({ id, path:filePath, name:b.name||id, contentType:m[1], kind:b.kind||'file', url:'/api/files/'+id, uploadedBy:user.email, uploadedAt:new Date().toISOString() });
  const rec = state.files[0];
  await saveState(state);
  sendJson(res, 201, { ok:true, file: rec, url:'/api/files/'+id });
  return true;
}
if (/^\/api\/files\/[A-Za-z0-9-]+$/.test(path)) {
  const state = await loadState();
  const rec = (state.files||[]).find(f=>f.id === path.split('/').pop());
  if(user && ['Vendor','Customer','Sales Partner'].includes(user.role)){
    const visible=statePayload(state,user);
    if(!JSON.stringify(visible).includes('/api/files/'+path.split('/').pop())) {sendJson(res,403,{ok:false,error:'File access denied.'});return true;}
  }
  const file = rec ? await getFile(rec.path) : null;
  if (!file) { sendJson(res, 404, { ok:false, error:'File not found.' }); return true; }
  res.statusCode = 200;
  const mime=rec.contentType || file.contentType || 'application/octet-stream';
  const safe=['image/jpeg','image/png','image/webp','image/gif','video/mp4','application/pdf'].includes(mime);
  res.setHeader?.('content-type', safe?mime:'application/octet-stream');
  if(!safe)res.setHeader?.('content-disposition','attachment');
  res.setHeader?.('cache-control','private, max-age=3600');
  res.end(file.buffer);
  return true;
}
if (user && user.role === 'Super Admin') cachedUsers = (await manageUsers({action:'list'})).users || [];
if (path === '/api/state') {
if (method !== 'GET') { sendJson(res, 405, { ok: false, error: 'Method not allowed' }); return true; }
const state = await loadState();
sendJson(res, 200, statePayload(state, user));
return true;
}

if (method !== 'POST') {
sendJson(res, 405, { ok: false, error: 'Method not allowed' });
return true;
}

const body = await readBody(req);
const state = await loadState();
currentActor = { name: user ? user.name : 'Customer / Public Link', role: user ? user.role : '', orderId: body.orderId || (/^DET-\d{4}-\d{4,}$/.test(String(body.id || '')) ? body.id : null) };

const role = !user ? 'Public Token' : user.role === 'Super Admin' ? (body._role || req.headers?.['x-detara-role'] || user.role) : user.role; // switcher = Super Admin preview only
const mutating = ['/api/orders','/api/products','/api/customers','/api/action','/api/advance','/api/import'].includes(path);
if (mutating && role && !['cad-customer-decision','job-qr-complete'].includes(body.type) && !['Super Admin','Admin'].includes(role)) {
  let module = path==='/api/orders'?'orders':path==='/api/products'?'products':path==='/api/customers'?'customers':path==='/api/import'?(body.kind==='customers'?'customers':body.kind==='orders'?'orders':'products'):ACTION_MODULE(body.type||'advance',body);
  if (!roleAllowed(role,module)) { sendJson(res,403,{ok:false,error:`🔒 ${role} has no access to ${module}. Only the Super Admin has full edit access; managers can edit only their own module.`,role,module}); return true; }
}
if (path === '/api/price') {
const _pb = priceOrder(body, state.rate); sendJson(res, 200, { ..._pb, designCode: designCode(_pb), ukSize: usToUk(_pb.size) });
return true;
}

if (path === '/api/orders') {
if (body.clientRequestId) {
const dup = state.orders.find((o) => o.clientRequestId === body.clientRequestId);
if (dup) { sendJson(res, 200, { ok: true, deduped: true, order: dup, state: statePayload(state, user) }); return true; }
}
if (body.newCustomer && String(body.newCustomer.name || '').trim()) {
  const nc = createCustomer(state, { ...body.newCustomer, force: !!body.confirmDuplicate, source: body.source || 'Manual' });
  if (nc.duplicate) { sendJson(res, 409, { ok: false, duplicate: true, error: `Duplicate warning: a customer with this email/phone already exists (${nc.duplicate.id} — ${nc.duplicate.name}). Confirm to create anyway, or select the existing customer.`, duplicateCustomer: nc.duplicate, state: statePayload(state, user) }); return true; }
  body.customerId = nc.customer.id;
}
if (body.customerId && !byId(state.customers, body.customerId)) {
sendJson(res, 400, { ok: false, error: 'Unknown customerId' });
return true;
}
if (body.customerId && byId(state.customers, body.customerId)?.archived) {
sendJson(res, 409, { ok: false, error: 'This customer is archived. Restore the customer first, or select another customer.', state: statePayload(state, user) });
return true;
}
if (body.productId && !(state.products||[]).some(p=>p.id===body.productId||p.sku===body.productId)) {
sendJson(res, 400, { ok: false, error: 'Selected product was not found. Add the product first, or choose Custom Design in the order form.', state: statePayload(state, user) });
return true;
}
if (body.newVendor && String(body.newVendor.name || '').trim()) {
  const vname = String(body.newVendor.name).trim().slice(0,80);
  let vendor = (state.vendors||[]).find(v=>String(v.name||'').toLowerCase()===vname.toLowerCase());
  if (!vendor) {
    vendor = { id:'VEND-'+Date.now(), name:vname, category:String(body.newVendor.category||'Manufacturer').slice(0,40),
      country:String(body.newVendor.country||'India').slice(0,60), currency:'INR', score:90, jobs:0, rejections:0,
      terms:'Net 30', turnaround:'7 days', turnaroundDays:7, status:'Active' };
    state.vendors = state.vendors||[]; state.vendors.unshift(vendor);
    logEvent(state, 'Vendor added from order form: '+vname, 'vendor', 'Vendor');
  }
  body.modelAVendor = vendor.name;
}
if (body.productId && (state.products||[]).some(p=>(p.id===body.productId||p.sku===body.productId)&&p.archived)) {
sendJson(res, 409, { ok: false, error: 'This product is archived. Restore the product first, or select another product.', state: statePayload(state, user) });
return true;
}
let order;
try { order = createOrder(state, body); }
catch(e){ sendJson(res, 400, { ok:false, error:e.message, state:statePayload(state,user) }); return true; }
await saveState(state);
sendJson(res, 201, { ok: true, order, state: statePayload(state, user) });
return true;
}

if (path === '/api/customers') {
ensureStorefront(state);
const result = createCustomer(state, body);
if (result.duplicate) {
sendJson(res, 409, { ok: false, duplicate: true, error: `Duplicate warning: a customer with this email/phone already exists (${result.duplicate.id}). Confirm to create anyway.`, duplicateCustomer: result.duplicate, state: statePayload(state, user) });
return true;
}
await saveState(state);
sendJson(res, 201, { ok: true, customer: result.customer, state: statePayload(state, user) });
return true;
}

if ((path === '/api/export' || path === '/api/offer-check') && ['Sales Partner','Vendor','Customer'].includes(role)) {
sendJson(res, 403, { ok:false, error:'🔒 ' + role + ' has no access to this data.' }); return true;
}
if (path === '/api/offer-check') {
ensureStorefront(state);
sendJson(res, 200, offerCheck(state, body));
return true;
}

if (path === '/api/products') {
let prod;
try{ prod = createProduct(state, body); }
catch(e){ sendJson(res, 409, { ok:false, duplicate:true, error:e.message, duplicateProduct:e.duplicateProduct||null, suggestion:e.suggestion||null, state:statePayload(state,user) }); return true; }
await saveState(state);
sendJson(res, 201, { ok: true, product: { ...prod, fromPrice: prod.manualPrice||priceProduct(prod, {}, state.rate).total }, state: statePayload(state, user) });
return true;
}

if (path === '/api/advance') {
const handled = applyAction(state, { type: 'advance', orderId: body.id ?? body.orderId }, { user, role });
await saveState(state);
if (typeof handled === 'string' && handled.startsWith('BLOCKED:')) {
sendJson(res, 409, { ok: false, error: handled.slice(8), state: statePayload(state, user) });
return true;
}
sendJson(res, 200, { ok: true, state: statePayload(state, user) });
return true;
}

if (path === '/api/import') {
const r = bulkImport(state, body);
if (r.error) { sendJson(res, 400, { ok:false, error:r.error, state:statePayload(state, user) }); return true; }
await saveState(state); sendJson(res, 200, { ok:true, ...r, state:statePayload(state, user) }); return true;
}
if (path === '/api/export') {
sendJson(res, 200, { ok:true, ...exportData(state, body.kind||'orders') }); return true;
}
if (path === '/api/action') {
if (body.newCustomer && String(body.newCustomer.name || '').trim() && body.customerId === '__new__' || body.newCustomer && String(body.newCustomer.name || '').trim() && !body.customerId) {
  const nc = createCustomer(state, { ...body.newCustomer, force: !!body.confirmDuplicate, source: body.source || 'Manual' });
  if (nc.duplicate) { sendJson(res, 409, { ok: false, duplicate: true, error: `Duplicate warning: a customer with this email/phone already exists (${nc.duplicate.id} — ${nc.duplicate.name}). Select the existing customer instead.`, duplicateCustomer: nc.duplicate, state: statePayload(state, user) }); return true; }
  body.customerId = nc.customer.id; body.customerName = nc.customer.name;
  if (body.partnerId) nc.customer.partnerId = body.partnerId;
  if (body.type === 'consultation-create') { body.email = body.email || nc.customer.email; body.phone = body.phone || nc.customer.phone; body.country = body.country || nc.customer.country; }
}
if (String(body.type||'').startsWith('ring-design-')) {
  ensureRingDesigns(state);
  const rb = ringDesignAction(state, body);
  if (rb.error) { sendJson(res, 409, { ok:false, error: rb.error, state: statePayload(state, user) }); return true; }
  await saveState(state);
  sendJson(res, 200, { ok:true, ...rb, state: statePayload(state, user) }); return true;
}
if ((body.type==='order-delete'||body.type==='record-delete'&&body.entity==='order') && state.orders.some(o=>o.id===(body.id||body.orderId)&&o.webId)) {sendJson(res,409,{ok:false,error:'Shared orders must be archived, not permanently deleted.'});return true;}
if (/reset|data-nil|live-mode/i.test(String(body.type||''))) {sendJson(res,409,{ok:false,error:'Data reset is disabled for the connected database.'});return true;}
const handled = applyAction(state, body, { user, role });
if (typeof handled === 'string' && handled.startsWith('BLOCKED:')) {
await saveState(state);
sendJson(res, 409, user ? { ok: false, error: handled.slice(8), state: statePayload(state, user) } : { ok: false, error: handled.slice(8) });
return true;
}
if (!handled) {
sendJson(res, 400, { ok: false, error: `Unknown action type: ${body.type}` });
return true;
}
await saveState(state);
const extra = handled && typeof handled === 'object' ? handled : {};
sendJson(res, 200, user ? { ok: true, ...extra, state: statePayload(state, user) } : { ok: true, ...extra });
return true;
}

return false;
} catch (error) {
sendJson(res, 500, { ok: false, error: error?.code ? 'Database request failed. No changes were saved.' : String(error?.message || error) });
return true;
}
}
