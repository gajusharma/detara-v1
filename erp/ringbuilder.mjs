// DETARA Ring Builder — design code encode/decode + saved designs.
// One rate card: price always from priceOrder() in backend.mjs, never stored
// as truth — saved price is a snapshot, order price is recalculated live.
export const SETTING_CODES = {
  'Classic Solitaire':'CLS','Six-Prong':'SXP','Cathedral':'CAT','Bezel':'BEZ',
  'Hidden Halo':'HHL','Halo':'HAL','Double Halo':'DHL','Trilogy':'TRI',
  'Tapered Baguette':'TBG','Pave Band':'PVB','Pave Halo':'PVH','Vintage Milgrain':'VMG',
};
export const SHAPE_CODES = { Round:'RD',Oval:'OV',Cushion:'CU',Emerald:'EM',Pear:'PE',Princess:'PR',Radiant:'RA',Asscher:'AS',Marquise:'MQ',Heart:'HT' };
export const METAL_CODES = {
  '14K Yellow Gold':'14Y','14K White Gold':'14W','14K Rose Gold':'14R',
  '18K Yellow Gold':'18Y','18K White Gold':'18W','18K Rose Gold':'18R',
  'Platinum 950':'PT','925 Sterling Silver':'SS',
};
// UK H–T = US 4–10 in half steps (same table as Ring Size Guide).
export const UK_SIZES = ['H','I','J','K','L','M','N','O','P','Q','R','S','T'];
export const usToUk = (us) => UK_SIZES[Math.max(0, Math.min(12, Math.round((Number(us) - 4) * 2)))] || 'N';
export const ukToUs = (uk) => { const i = UK_SIZES.indexOf(String(uk || '').toUpperCase()); return i === -1 ? 7 : 4 + i / 2; };

const inv = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));

export function designCode(cfg = {}) {
  const setting = SETTING_CODES[cfg.setting] || 'CLS';
  const origin = /^nat/i.test(String(cfg.origin || '')) ? 'NT' : 'LG';
  const shape = SHAPE_CODES[cfg.shape] || 'RD';
  const carat = String(Math.round((Number(cfg.carat) || 1) * 100)).padStart(3, '0');
  const metal = METAL_CODES[cfg.metal] || '18W';
  const uk = cfg.ukSize ? String(cfg.ukSize).toUpperCase() : usToUk(cfg.size ?? 7);
  return `DTR-${setting}-${origin}-${shape}${carat}-${metal}-${uk}`;
}

export function decodeDesignCode(code) {
  const m = /^DTR-([A-Z]{3})-(NT|LG)-([A-Z]{2})(\d{3})-([A-Z0-9]{2,3})-([A-Z])$/i.exec(String(code || '').trim().toUpperCase());
  if (!m) return null;
  const setting = inv(SETTING_CODES)[m[1]], shape = inv(SHAPE_CODES)[m[3]], metal = inv(METAL_CODES)[m[5]];
  if (!setting || !shape || !metal || !UK_SIZES.includes(m[6])) return null;
  return { setting, origin: m[2] === 'NT' ? 'Natural' : 'Lab', shape, carat: Number(m[4]) / 100, metal, ukSize: m[6], size: ukToUs(m[6]) };
}

export function ensureRingDesigns(state) {
  if (!Array.isArray(state.ringDesigns)) state.ringDesigns = [];
  return state.ringDesigns;
}

export function makeRingDesignAction(deps){
const { byId, findSetting, SHAPES, normaliseOrigin, priceOrder, money, logEvent, createOrder } = deps;
return function ringDesignAction(state, body) {
  const designs = ensureRingDesigns(state);
  if (body.type === 'ring-design-save') {
    const customer = byId(state.customers, body.customerId);
    if (customer && customer.archived) return { error: 'This customer is archived. Restore the customer first.' };
    if (!customer) return { error: 'Select a customer first — who is this design for?' };
    const cfg = body.designCode && decodeDesignCode(body.designCode) ? decodeDesignCode(body.designCode)
      : { setting: findSetting(body.setting).name, shape: SHAPES.includes(body.shape) ? body.shape : 'Round',
          origin: normaliseOrigin(body.origin), carat: Math.min(6, Math.max(0.1, Number(body.carat) || 1)),
          metal: body.metal || '18K White Gold', size: Math.min(10, Math.max(4, Number(body.size) || 7)) };
    const pb = priceOrder(cfg, state.rate);
    const code = designCode(pb);
    let d = designs.find(x => x.customerId === customer.id && x.designCode === code && x.status !== 'Converted');
    if (d) { Object.assign(d,{colour:body.colour||d.colour,clarity:body.clarity||d.clarity,cut:body.cut||d.cut,certificate:body.certificate||d.certificate,engraving:String(body.engraving||d.engraving||'').slice(0,40),engravingFont:body.engravingFont||d.engravingFont,gift:body.gift||d.gift,giftMessage:String(body.giftMessage||d.giftMessage||'').slice(0,200),partnerId:body.partnerId||d.partnerId||null,deliveryWeeks:body.deliveryWeeks||d.deliveryWeeks||'4–6 weeks'}); d.price = pb.total; d.priceBreak = pb; d.updatedAt = new Date().toISOString(); }
    else {
      d = { id: 'RB-' + Date.now().toString(36).toUpperCase(), customerId: customer.id, customerName: customer.name,
        designCode: code, ...cfg, ukSize: usToUk(cfg.size), price: pb.total, priceBreak: pb,
        engraving: String(body.engraving || '').slice(0, 40),
        colour: ['D–G (curated)','D','E','F','G','H'].includes(body.colour) ? body.colour : 'D–G (curated)',
        clarity: ['VVS (curated)','VVS1','VVS2','VS1','VS2','SI1'].includes(body.clarity) ? body.clarity : 'VVS (curated)',
        cut: ['Excellent','Very Good','Good','Ideal','Hearts & Arrows'].includes(body.cut) ? body.cut : 'Excellent',
        certificate: ['No Certificate','DETARA Assurance Certificate (Softcopy)','GIA','IGI','Both'].includes(body.certificate) ? body.certificate : (body.certificate === 'IGI / GIA' ? 'Both' : 'DETARA Assurance Certificate (Softcopy)'),
        engravingFont: ['Serif','Script','Block','None'].includes(body.engravingFont) ? body.engravingFont : 'Serif',
        gift: ['No Gift Pack','Signature Gift Pack','Gift Pack + Handwritten Card','Gift Wrap Only'].includes(body.gift) ? body.gift : 'Signature Gift Pack',
        giftMessage: String(body.giftMessage || '').slice(0, 200),
        partnerId: body.partnerId || null,
        deliveryWeeks: ['3–4 weeks','4–6 weeks','6–8 weeks'].includes(body.deliveryWeeks) ? body.deliveryWeeks : '4–6 weeks',
        renderStatus: 'Render placeholder — CAD render to be added', status: 'Saved',
        source: body.source || 'Ring Builder', createdAt: new Date().toISOString(), orderId: null };
      designs.unshift(d);
    }
    logEvent(state, `Ring design ${code} saved for ${customer.name} (${money(pb.total)} GBP)`, 'order', 'Ring Builder');
    return { design: d };
  }
  const d = designs.find(x => x.id === body.id || x.designCode === String(body.designCode || '').toUpperCase());
  if (!d) return { error: 'Design not found — please check the code.' };
  if (body.type === 'ring-design-delete') {
    if (d.status === 'Converted') return { error: 'A converted design cannot be deleted — the order already exists.' };
    state.ringDesigns = designs.filter(x => x.id !== d.id); return { deleted: d.id };
  }
  if (body.type === 'ring-design-quote') {
    if (d.status === 'Converted') return { error: 'This design has already been converted to an order.' };
    d.status = 'Quote Sent'; d.quotedAt = new Date().toISOString();
    d.price = priceOrder(d, state.rate).total;
    logEvent(state, `Ring design ${d.designCode} quote sent to ${d.customerName}`, 'order', 'Ring Builder');
    return { design: d, shareText: `Your DETARA ring design: ${d.carat}ct ${d.shape} ${d.setting}, ${d.metal}, UK size ${d.ukSize}. Design code ${d.designCode}. ${d.colour||'D–G'} colour, ${d.clarity||'VVS'} clarity, ${d.cut||'Excellent'} cut, ${d.certificate||'DETARA Assurance Certificate (Softcopy)'} certificate option. DETARA softcopy included; GIA/IGI lab fee extra if selected and confirmed before final quote. Estimated delivery ${d.deliveryWeeks||'4–6 weeks'}. Price GBP ${d.price} (one final price). Reply with your design code to confirm or book a consultation.` };
  }
  if (body.type === 'ring-design-convert') {
    if (d.status === 'Converted' && d.orderId) return { error: 'This design is already converted to order: ' + d.orderId };
    const order = createOrder(state, { customerId: d.customerId, setting: d.setting, shape: d.shape,
      origin: d.origin, carat: d.carat, metal: d.metal, size: d.size, engraving: d.engraving,
      colour: d.colour, clarity: d.clarity, cut: d.cut, certificate: d.certificate,
      partnerId: d.partnerId || undefined,
      giftPack: { wrap: d.gift || 'Signature Gift Pack', message: d.giftMessage || '', card: /Card/.test(d.gift||'') ? 'Handwritten Card' : '' },
      deliveryDate: new Date(Date.now() + ({'3–4 weeks':28,'4–6 weeks':42,'6–8 weeks':56}[d.deliveryWeeks] || 42) * 864e5).toISOString().slice(0,10),
      source: 'Ring Builder', designCode: d.designCode, routeModel: body.routeModel === 'B' ? 'B' : 'A',
      proposalDate: body.proposalDate || undefined });
    d.status = 'Converted'; d.orderId = order.id; d.price = order.price;
    logEvent(state, `Ring design ${d.designCode} converted to order ${order.id}`, 'order', 'Ring Builder');
    return { design: d, order };
  }
  return { error: 'Unknown ring builder action.' };
}
}
