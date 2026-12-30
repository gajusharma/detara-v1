export const SHIPPING_COURIERS = ['DHL', 'FedEx', 'UPS'];
export const TRACKING_STEPS = ['Packed', 'Shipped', 'In Transit', 'Customs', 'Out for Delivery', 'Delivered'];
export const TRACKING_STATUSES = [...TRACKING_STEPS, 'Delay'];

const COURIER_SLUGS = { DHL: 'dhl', FedEx: 'fedex', UPS: 'ups' };

export function normaliseCourier(value) {
  const text = String(value || '').trim();
  if (/^dhl\b/i.test(text)) return 'DHL';
  if (/^fedex\b/i.test(text)) return 'FedEx';
  if (/^ups\b/i.test(text)) return 'UPS';
  return text;
}

export function courierSlug(courier) {
  return COURIER_SLUGS[normaliseCourier(courier)] || '';
}

export function isRealTrackingNumber(value) {
  const text = String(value || '').trim();
  return Boolean(text) && !text.includes('*') && !/^tracking pending$/i.test(text);
}

export function trackingLink(courier, trackingNumber) {
  if (!isRealTrackingNumber(trackingNumber)) return '';
  const number = encodeURIComponent(String(trackingNumber).trim());
  const slug = courierSlug(courier);
  if (slug === 'dhl') return `https://www.dhl.com/en/express/tracking.html?AWB=${number}`;
  if (slug === 'fedex') return `https://www.fedex.com/fedextrack/?trknbr=${number}`;
  if (slug === 'ups') return `https://www.ups.com/track?tracknum=${number}`;
  return '';
}

export function aftershipTrackingLink(courier, trackingNumber) {
  const slug = courierSlug(courier);
  if (!slug || !isRealTrackingNumber(trackingNumber)) return '';
  return `https://www.aftership.com/track/${slug}/${encodeURIComponent(String(trackingNumber).trim())}`;
}

function legacyTrackingStatus(shipment) {
  if (shipment.status === 'Delivered' || shipment.deliveredAt) return 'Delivered';
  if (shipment.status === 'Dispatched' || shipment.dispatchedAt) return 'Shipped';
  return 'Packed';
}

export function ensureShipmentTracking(shipment) {
  if (!shipment || typeof shipment !== 'object') return false;
  let changed = false;
  const set = (key, value) => {
    if (shipment[key] === undefined || shipment[key] === null || shipment[key] === '') {
      shipment[key] = value;
      changed = true;
    }
  };

  const courier = normaliseCourier(shipment.courier || shipment.carrier || 'DHL');
  if (shipment.courier !== courier) { shipment.courier = courier; changed = true; }
  if (shipment.carrier !== courier) { shipment.carrier = courier; changed = true; }

  const existingNumber = shipment.trackingNumber || (isRealTrackingNumber(shipment.tracking) ? shipment.tracking : '');
  if (shipment.trackingNumber !== existingNumber) { shipment.trackingNumber = existingNumber; changed = true; }
  if (!shipment.tracking) { shipment.tracking = existingNumber || shipment.trackingMasked || 'Tracking pending'; changed = true; }
  if (!shipment.trackingMasked) {
    shipment.trackingMasked = existingNumber ? `*** *** ${existingNumber.slice(-4)}` : shipment.tracking;
    changed = true;
  }

  if (!TRACKING_STATUSES.includes(shipment.trackingStatus)) {
    shipment.trackingStatus = legacyTrackingStatus(shipment);
    changed = true;
  }
  set('previousTrackingStatus', '');
  if (shipment.delayed === undefined) { shipment.delayed = shipment.trackingStatus === 'Delay'; changed = true; }
  set('delayReason', '');
  set('trackingSource', 'Manual');
  set('aftershipSlug', courierSlug(courier));
  if (shipment.aftershipSlug !== courierSlug(courier)) { shipment.aftershipSlug = courierSlug(courier); changed = true; }
  set('aftershipTrackingId', '');
  if (!Array.isArray(shipment.trackingHistory)) {
    shipment.trackingHistory = [{
      status: shipment.trackingStatus,
      at: shipment.deliveredAt || shipment.dispatchedAt || new Date().toISOString(),
      source: 'Manual',
      note: 'Tracking status recorded in ERP.',
    }];
    changed = true;
  }
  set('trackingUpdatedAt', shipment.trackingHistory[shipment.trackingHistory.length - 1]?.at || new Date().toISOString());

  const link = trackingLink(courier, existingNumber);
  if (shipment.trackingLink !== link) { shipment.trackingLink = link; changed = true; }
  const afterShipLink = aftershipTrackingLink(courier, existingNumber);
  if (shipment.aftershipLink !== afterShipLink) { shipment.aftershipLink = afterShipLink; changed = true; }
  return changed;
}

export function ensureShipping(state) {
  let changed = false;
  if (!state.shippingSettings || typeof state.shippingSettings !== 'object') {
    state.shippingSettings = {};
    changed = true;
  }
  if (!state.shippingSettings.aftership || typeof state.shippingSettings.aftership !== 'object') {
    state.shippingSettings.aftership = {
      enabled: false,
      mode: 'Manual',
      apiKeyPlaceholderSaved: false,
      apiKeyConfigured: false,
      updatedAt: null,
    };
    changed = true;
  }
  const aftership = state.shippingSettings.aftership;
  // Never persist a raw AfterShip key in ERP state. The real key belongs in
  // the server environment (AFTERSHIP_API_KEY) when the API phase starts.
  for (const key of ['apiKey', 'key', 'secret', 'token']) {
    if (aftership[key] !== undefined) { delete aftership[key]; changed = true; }
  }
  if (aftership.enabled === undefined) { aftership.enabled = false; changed = true; }
  const mode = aftership.enabled ? 'AfterShip API (placeholder)' : 'Manual';
  if (aftership.mode !== mode) { aftership.mode = mode; changed = true; }
  if (aftership.apiKeyPlaceholderSaved === undefined) { aftership.apiKeyPlaceholderSaved = false; changed = true; }
  if (aftership.apiKeyConfigured === undefined) { aftership.apiKeyConfigured = false; changed = true; }
  if (!Array.isArray(state.shipments)) { state.shipments = []; changed = true; }
  state.shipments.forEach((shipment) => { if (ensureShipmentTracking(shipment)) changed = true; });
  return changed;
}

export function recordTrackingStatus(shipment, status, options = {}) {
  ensureShipmentTracking(shipment);
  const next = TRACKING_STATUSES.includes(status) ? status : shipment.trackingStatus;
  const previous = shipment.trackingStatus;
  const now = options.at || new Date().toISOString();
  if (next === 'Delay' && previous !== 'Delay') shipment.previousTrackingStatus = previous;
  if (next !== 'Delay') {
    shipment.delayed = false;
    shipment.delayReason = '';
    if (previous === 'Delay') shipment.previousTrackingStatus = '';
  } else {
    shipment.delayed = true;
    shipment.delayReason = String(options.delayReason || shipment.delayReason || 'Courier delay — follow up with the carrier.').slice(0, 240);
  }
  shipment.trackingStatus = next;
  shipment.trackingSource = options.source || 'Manual';
  shipment.trackingUpdatedAt = now;
  if (next === 'Packed') {
    shipment.status = 'Ready';
    shipment.dispatchedAt = null;
    shipment.deliveredAt = null;
  } else if (next === 'Delivered') {
    shipment.status = 'Delivered';
    shipment.dispatchedAt = shipment.dispatchedAt || now;
    shipment.deliveredAt = shipment.deliveredAt || now;
  } else if (next !== 'Delay' || shipment.dispatchedAt) {
    shipment.status = 'Dispatched';
    shipment.dispatchedAt = shipment.dispatchedAt || now;
    shipment.deliveredAt = null;
  }
  if (previous !== next || options.forceHistory) {
    shipment.trackingHistory = Array.isArray(shipment.trackingHistory) ? shipment.trackingHistory : [];
    shipment.trackingHistory.push({
      status: next,
      at: now,
      source: shipment.trackingSource,
      note: String(options.note || (next === 'Delay' ? shipment.delayReason : `Tracking status updated to ${next}.`)).slice(0, 240),
    });
    shipment.trackingHistory = shipment.trackingHistory.slice(-30);
  }
  ensureShipmentTracking(shipment);
  return shipment;
}

export function updateShipmentTrackingDetails(shipment, body = {}) {
  ensureShipmentTracking(shipment);
  if (body.courier !== undefined) {
    const courier = normaliseCourier(body.courier);
    if (!SHIPPING_COURIERS.includes(courier)) return `BLOCKED:Courier must be DHL, FedEx or UPS.`;
    shipment.courier = courier;
    shipment.carrier = courier;
  }
  if (body.trackingNumber !== undefined) {
    const number = String(body.trackingNumber || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    if (number && !/^[A-Za-z0-9][A-Za-z0-9 ._-]*$/.test(number)) {
      return 'BLOCKED:Tracking number can contain letters, numbers, spaces, dots, underscores and hyphens only.';
    }
    shipment.trackingNumber = number;
    shipment.tracking = number || 'Tracking pending';
    shipment.trackingMasked = number ? `*** *** ${number.slice(-4)}` : 'Tracking pending';
  }
  if (body.eta !== undefined && String(body.eta || '').trim()) {
    const eta = String(body.eta).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(eta)) return 'BLOCKED:ETA must be selected from the calendar.';
    shipment.eta = eta;
  }
  shipment.trackingUpdatedAt = new Date().toISOString();
  shipment.trackingSource = 'Manual';
  ensureShipmentTracking(shipment);
  return null;
}
