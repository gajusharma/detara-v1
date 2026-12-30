// Super-Admin-only delete / archive / restore for master records.
//
// Safety rules (owner decision, 30 Dec 2026):
// - Delete is permanent and needs an explicit confirmation (confirm:true,
//   sent only after the UI confirm popup).
// - A record linked to business history (orders, quotes, payments, payouts,
//   invoices, production…) can NEVER be deleted — it can only be Archived.
// - Archived records stay in history/reports, show an Archived pill in their
//   list, and are removed from new-order / quote / dropdown selection.
// - Draft orders (stage 0, nothing paid, no production work) and draft /
//   rejected / expired quotes with no order can be deleted.
// - Restore brings an archived record back.

const ENTITIES = {
  product: { collection: 'products', label: 'Product', name: (r) => `${r.sku || r.id} — ${r.name || r.title || ''}`.trim() },
  customer: { collection: 'customers', label: 'Customer', name: (r) => r.name || r.id },
  vendor: { collection: 'vendors', label: 'Vendor', name: (r) => r.name || r.id },
  partner: { collection: 'partners', label: 'Sales Partner', name: (r) => r.name || r.id },
  salesperson: { collection: 'salespeople', label: 'Salesperson', name: (r) => r.name || r.id },
  order: { collection: 'orders', label: 'Order', name: (r) => r.id },
  quote: { collection: 'partnerQuotes', label: 'Quote', name: (r) => r.id },
};

const arr = (v) => (Array.isArray(v) ? v : []);
const same = (a, b) => String(a ?? '') === String(b ?? '') && String(a ?? '') !== '';
const count = (list, fn) => arr(list).filter(fn).length;

function linkedReasons(state, entity, rec) {
  const reasons = [];
  const add = (n, what) => { if (n > 0) reasons.push(`${n} ${what}`); };
  if (entity === 'product') {
    add(count(state.orders, (o) => same(o.productId, rec.id) || same(o.productSku, rec.sku)), 'order(s)');
    add(count(state.partnerQuotes, (q) => arr(q.items).some((i) => same(i.productId, rec.id) || same(i.sku, rec.sku))), 'partner quote(s)');
    add(count(state.ringDesigns, (d) => same(d.productId, rec.id)), 'ring design(s)');
    add(count(state.reviews, (r) => same(r.productId, rec.id)), 'review(s)');
  } else if (entity === 'customer') {
    add(count(state.orders, (o) => same(o.customerId, rec.id)), 'order(s)');
    add(count(state.partnerQuotes, (q) => same(q.customerId, rec.id)), 'partner quote(s)');
    add(count(state.consultations, (c) => same(c.customerId, rec.id)), 'consultation(s)');
    add(count(state.referrals, (r) => same(r.customerId, rec.id) || same(r.referrerCustomerId, rec.id)), 'referral(s)');
    add(count(state.creditLedger, (e) => same(e.customerId, rec.id)), 'store-credit entr(ies)');
    add(count(state.returns, (r) => same(r.customerId, rec.id)), 'return(s)');
    add(count(state.afterSales, (r) => same(r.customerId, rec.id)), 'after-sales case(s)');
    add(count(state.buybacks, (b) => same(b.customerId, rec.id)), 'buyback(s)');
    add(count(state.reviews, (r) => same(r.customerId, rec.id)), 'review(s)');
    add(count(state.ringDesigns, (d) => same(d.customerId, rec.id)), 'ring design(s)');
    add(count(state.leads, (l) => same(l.customerId, rec.id)), 'lead(s)');
    if (Number(rec.creditBalance) > 0) reasons.push('store-credit balance');
  } else if (entity === 'vendor') {
    const isVendor = (v) => same(v, rec.id) || same(v, rec.name);
    add(count(state.orders, (o) => isVendor(o.modelAVendor) || isVendor(o.vendor) || Object.values(o.routeVendors || {}).some(isVendor)), 'order(s)');
    add(count(state.invoices, (i) => isVendor(i.vendorId) || isVendor(i.vendor)), 'invoice(s)');
    add(count(state.pos, (p) => isVendor(p.vendorId) || isVendor(p.vendor)), 'purchase order(s)');
    add(count(state.materials, (m) => isVendor(m.vendorId) || isVendor(m.vendor) || isVendor(m.custody)), 'material record(s)');
    add(count(state.metalLedger, (m) => isVendor(m.vendorId) || isVendor(m.vendor) || isVendor(m.karigar)), 'metal-ledger entr(ies)');
    add(count(state.buybacks, (b) => isVendor(b.vendorId) || isVendor(b.vendorName) || isVendor(b.buyer)), 'buyback(s)');
    add(count(state.quotes, (q) => isVendor(q.vendorId) || isVendor(q.vendor)), 'supplier quote(s)');
  } else if (entity === 'partner') {
    add(count(state.orders, (o) => same(o.partnerId, rec.id) || same(o.partnerCode, rec.code)), 'order(s)');
    add(count(state.customers, (c) => same(c.partnerId, rec.id)), 'customer(s)');
    add(count(state.partnerQuotes, (q) => same(q.partnerId, rec.id)), 'quote(s)');
    add(count(state.partnerLeads, (l) => same(l.partnerId, rec.id)), 'lead(s)');
    add(count(state.commissionPayouts, (p) => same(p.partnerId, rec.id)), 'commission payout(s)');
  } else if (entity === 'salesperson') {
    add(count(state.orders, (o) => same(o.salespersonId, rec.id) || same(o.salesperson, rec.name)), 'order(s)');
    add(count(state.customers, (c) => same(c.salesperson, rec.name)), 'customer(s)');
    add(count(state.consultations, (c) => same(c.salesperson, rec.name) || same(c.salespersonId, rec.id)), 'consultation(s)');
    add(count(state.salespersonPayouts, (p) => same(p.salespersonId, rec.id)), 'commission payout(s)');
  } else if (entity === 'order') {
    if (Number(rec.stage) > 0) reasons.push(`production stage ${rec.stage} (${rec.stageName || rec.status || 'in progress'})`);
    if (Number(rec.paid) > 0) reasons.push('payment received');
    if (arr(rec.routeDone).length) reasons.push(`${arr(rec.routeDone).length} completed production step(s)`);
    if (rec.quoteId || rec.partnerQuoteId) reasons.push('created from a partner quote');
    add(count(state.payments, (p) => same(p.orderId, rec.id)), 'payment record(s)');
    add(count(state.invoices, (i) => same(i.orderId, rec.id)), 'vendor invoice(s)');
    add(count(state.shipments, (s) => same(s.orderId, rec.id) && (s.trackingNumber || /Dispatched|Delivered|Shipped/i.test(String(s.status || s.trackingStatus || '')))), 'dispatched shipment(s)');
    add(count(state.returns, (r) => same(r.orderId, rec.id)), 'return(s)');
    add(count(state.afterSales, (r) => same(r.orderId, rec.id)), 'after-sales case(s)');
    add(count(state.ringDesigns, (d) => same(d.orderId, rec.id)), 'converted ring design(s)');
    add(count(state.cadJobs, (j) => same(j.orderId, rec.id) && (/Locked|Approved|Customer Review/i.test(String(j.status || '')) || arr(j.renders).length)), 'CAD work / customer approval');
  } else if (entity === 'quote') {
    if (rec.orderId) reasons.push(`order ${rec.orderId} already created`);
    if (/Pending Admin|Sent/i.test(String(rec.status || ''))) reasons.push('quote already sent — pending approval');
    if (/Approved/i.test(String(rec.status || ''))) reasons.push('quote approved');
  }
  return reasons;
}

function findRecord(state, entity, id) {
  const cfg = ENTITIES[entity];
  if (!cfg || id === undefined || id === null || id === '') return null;
  let rec = arr(state[cfg.collection]).find((r) => same(r.id, id));
  if (!rec && entity === 'vendor') rec = arr(state.vendors).find((r) => same(r.name, id));
  if (!rec && entity === 'product') rec = arr(state.products).find((r) => same(r.sku, id));
  // Supplier quotes live in state.quotes; partner quotes in state.partnerQuotes.
  if (!rec && entity === 'quote') {
    rec = arr(state.quotes).find((r) => same(r.id, id));
    if (rec) return { rec, collection: 'quotes', supplier: true };
  }
  return rec ? { rec, collection: cfg.collection } : null;
}

function setArchived(entity, rec, archived) {
  rec.archived = archived;
  rec.archivedAt = archived ? new Date().toISOString() : null;
  if (entity === 'product') {
    if (archived) { rec.statusBeforeArchive = rec.status || 'Draft'; rec.status = 'Archived'; rec.quotable = false; }
    else rec.status = rec.statusBeforeArchive && rec.statusBeforeArchive !== 'Archived' ? rec.statusBeforeArchive : 'Draft';
  }
  if (entity === 'vendor' || entity === 'partner' || entity === 'customer') {
    if (archived) { rec.statusBeforeArchive = rec.status || 'Active'; rec.status = 'Archived'; }
    else rec.status = rec.statusBeforeArchive && rec.statusBeforeArchive !== 'Archived' ? rec.statusBeforeArchive : 'Active';
  }
  if (entity === 'salesperson') rec.active = archived ? false : true;
  if (entity === 'quote' && archived) rec.statusBeforeArchive = rec.status;
  if (entity === 'quote' && !archived && rec.statusBeforeArchive) rec.status = rec.statusBeforeArchive;
}

export function applyDeleteAction(state, body, ctx = {}, logEvent) {
  const type = String(body.type || '');
  let entity = null; let mode = null;
  const m = type.match(/^(product|customer|vendor|partner|salesperson|order|quote|partner-quote)-(delete|archive|restore)$/);
  if (m) { entity = m[1] === 'partner-quote' ? 'quote' : m[1]; mode = m[2]; }
  else if (type === 'record-delete' || type === 'record-archive' || type === 'record-restore') {
    entity = String(body.entity || ''); mode = type.replace('record-', '');
    if (entity === 'partner-quote') entity = 'quote';
  } else return null;
  if (!ENTITIES[entity]) return `BLOCKED:Unknown record type "${entity}".`;

  const role = ctx.role || '';
  if (role !== 'Super Admin') return 'BLOCKED:Delete / Archive is Super Admin only.';
  if (body.confirm !== true) return 'BLOCKED:Confirmation required — confirm in the popup first.';

  const id = body.id ?? body.quoteId ?? body.orderId ?? body.customerId ?? body.productId ?? body.vendorId ?? body.partnerId ?? body.salespersonId;
  const found = findRecord(state, entity, id);
  const cfg = ENTITIES[entity];
  if (!found) return `BLOCKED:${cfg.label} not found. Refresh and try again.`;
  const { rec, collection, supplier } = found;
  const label = `${cfg.label} ${cfg.name(rec)}`;

  if (mode === 'archive') {
    if (rec.archived) return `BLOCKED:${label} is already archived.`;
    setArchived(entity, rec, true);
    if (logEvent) logEvent(state, `${label} archived by Super Admin — kept in history, removed from selection lists`, 'admin', `${cfg.label} archived`);
    return { archived: rec.id, entity };
  }
  if (mode === 'restore') {
    if (!rec.archived) return `BLOCKED:${label} is not archived.`;
    setArchived(entity, rec, false);
    if (logEvent) logEvent(state, `${label} restored from archive by Super Admin`, 'admin', `${cfg.label} restored`);
    return { restored: rec.id, entity };
  }

  // Delete: linked history blocks permanent deletion; Archive is the way.
  let reasons = linkedReasons(state, entity, rec);
  if (supplier) {
    reasons = [];
    const po = count(state.pos, (p) => same(p.quoteId, rec.id));
    if (po) reasons.push(`${po} purchase order(s)`);
    if (/Approved|Accepted|Converted/i.test(String(rec.status || ''))) reasons.push(`supplier quote ${rec.status}`);
  }
  if (reasons.length) {
    return `BLOCKED:${label} cannot be deleted — linked to ${reasons.join(', ')}. Use Archive instead: history stays safe and it disappears from selection lists.`;
  }

  state[collection] = arr(state[collection]).filter((r) => r !== rec);
  if (entity === 'order') {
    // Draft order only (linked check above): remove its own empty work records.
    state.cadJobs = arr(state.cadJobs).filter((j) => !same(j.orderId, rec.id));
    state.qc = arr(state.qc).filter((q) => !same(q.orderId, rec.id));
    state.shipments = arr(state.shipments).filter((s) => !same(s.orderId, rec.id));
    state.certificates = arr(state.certificates).filter((c) => !same(c.orderId, rec.id));
    state.hallmarks = arr(state.hallmarks).filter((h) => !same(h.orderId, rec.id));
  }
  if (logEvent) logEvent(state, `${label} permanently deleted by Super Admin (no linked history)`, 'admin', `${cfg.label} deleted`);
  return { deleted: rec.id, entity };
}
