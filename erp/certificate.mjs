import crypto from 'node:crypto';
import QRCode from 'qrcode';

export const DETARA_LOGO_PATH = 'M122 393H233.4C300.4 394.8 351.1 438.3 351 504.9C350.8 572.5 299.2 617.4 224.2 618H123.4V615.6C139.5 613.8 146.5 604.1 146.1 589.7V420.2C145.3 403.6 138.4 398.5 121.7 395.9ZM186.7 401.4H221.3C267.5 404.3 304.9 444 306.9 506.1C306.3 569.8 267.8 611 218.5 610H192Q186.9 609.2 186.8 602.8ZM358.9 393H512.2L518.1 436.8H514.4C504.1 411.3 487.1 400 455.8 401.3H428Q419.8 399.9 421.1 408.1V602.9Q421.2 610.6 428 609.9H477.3C511.3 604.8 524.6 594.6 542.6 567.5L546.1 568.4L534.7 618.1H358.8V615.4C375.9 613.1 381.5 603.2 381.5 589.8V420.3C381.7 402.9 375 398.3 359.2 395.8ZM424.1 496.8H458.7C477.8 494.9 488.1 486.3 491 471.8H494V527H490.8C486 511.9 479.1 506.7 458.5 505H424.1ZM546.2 393H731.5L741.8 438.7L738.1 439.8C720.3 414 706 400.7 681.9 401.4H661.3V590.2C661.3 605.1 667.5 613.5 683.6 615.3V618H597.1V615.4C612.9 612.9 619.2 604.9 619.3 590.1V401.3H595.2C573.1 401.3 554.7 412.7 539.6 439.8L535.4 438.7ZM816.7 388.4L915.9 595.6C921.3 610 930.6 613.4 938.7 615.2V618H852.9V615.5C865.7 613.4 868.7 607.1 869.2 601.8C870.4 596 867.3 589.6 865.6 585.8L846.8 543.7H760.3L742 584.5C740.6 588.7 739.2 594 739.9 598.8C740.2 607.7 748 614.1 759.7 615.5V618H698.6V615.3C710.3 613.9 717.5 604.2 724.6 589.9ZM803.1 448.2L764.4 534.4H842.6ZM938.5 393H1059.8C1103.5 397.8 1133.6 416.6 1133.9 451.9C1134.5 485.4 1106.9 505.6 1068.5 511.9C1080 520.1 1090.1 532 1111.3 558.5L1163.5 619.7C1198.6 657.2 1230.7 672.6 1263.4 676H1283.8V677.9C1272 681 1262.1 682 1251.9 682.3C1209.5 683.1 1175.9 667.2 1144.9 642.4C1126.8 628.1 1109 608.3 1088.3 584.2L1045.7 530.8C1035.5 517 1029.4 513.3 1016.3 512.4V507.8H1030.1C1066.5 509.1 1089.2 489.3 1090 454.8C1090 420 1067.7 403.3 1039.4 401.4H1000.1V590.2C1000.2 604.8 1007.4 613.8 1023.8 615.3V618H943.1V615.3C956.4 613.5 961.8 603.2 961.2 589.8V420.2C961.4 403.1 953.9 398.3 938.5 395.5ZM1293.2 389.1L1391.1 596.1C1398.3 610.7 1406.6 613.6 1416.6 615.4V618H1327.9V615.6C1340.8 613.2 1343.6 606.5 1343.9 601.6C1344.7 596.1 1342.5 590.6 1340.7 586.6L1320.8 543.7H1233.9L1216 583.2C1213.9 589.2 1212.4 593.9 1213.2 598.8C1214.3 607.4 1220.3 613.7 1233.4 615.4V618H1172.4V615.7C1185.5 613.1 1191.1 603.7 1198.7 589.4ZM1277.6 448.7L1238 534.4H1316.8Z';

const s = (v, fallback = '—') => {
  const t = String(v ?? '').trim();
  return t || fallback;
};
const escHtml = (v) => s(v, '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmtDate = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? s(v) : d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric', timeZone:'UTC' });
};

export function ensureAuthCertificate(order) {
  if (!order) return null;
  if (!order.authCertificate || !order.authCertificate.token) {
    order.authCertificate = {
      id: 'DTR-COA-' + String(order.id || '').replace(/^DET-/, ''),
      token: crypto.randomBytes(24).toString('hex'),
      issuedAt: new Date().toISOString(),
      softcopyIssued: true,
      hardcopy: 'Optional',
    };
  }
  order.authCertificate.softcopyIssued = true;
  order.authCertificate.hardcopy = order.authCertificate.hardcopy || 'Optional';
  return order.authCertificate;
}

export function certificateData(state, order, origin = '') {
  const certificateRequested = ['GIA','IGI','Both'].includes(order.certificateOption || order.cert) || (order.certificateRequested === true && !['No Certificate','DETARA Assurance Certificate (Softcopy)'].includes(order.certificateOption || order.cert));
  const cert = certificateRequested ? ((state.certificates || []).find((c) => c.orderId === order.id) || {}) : {};
  const hallmark = (state.hallmarks || []).find((h) => h.orderId === order.id) || {};
  const shipment = (state.shipments || []).find((x) => x.orderId === order.id) || {};
  const auth = order.authCertificate || {};
  const base = String(origin || '').replace(/\/$/, '');
  const verifyUrl = auth.token ? `${base}/api/certificate-view?token=${encodeURIComponent(auth.token)}` : '';
  const issued = auth.issuedAt || new Date().toISOString();
  const warrantyBase = shipment.deliveredAt || order.deliveryDate || order.delivery || issued;
  const warrantyEndDate = new Date(warrantyBase);
  if (!Number.isNaN(warrantyEndDate.getTime())) warrantyEndDate.setUTCFullYear(warrantyEndDate.getUTCFullYear() + 2);
  const carat = Number(order.carat || cert.carat || 0);
  return {
    id: s(auth.id, 'DTR-COA-' + String(order.id || '').replace(/^DET-/, '')),
    token: auth.token || '',
    verifyUrl,
    issuedAt: fmtDate(issued),
    customer: s(order.customer || order.customerName),
    orderId: s(order.id),
    product: s(order.productName || order.product || `${s(order.setting, 'Fine Jewellery')} ${s(order.shape, '')}`),
    setting: s(order.setting),
    shape: s(order.shape || cert.shape),
    carat: carat ? `${carat.toFixed(2)} ct` : '—',
    origin: s(order.origin || cert.origin),
    colour: s(cert.colour || order.colour),
    clarity: s(cert.clarity || order.clarity),
    cut: s(cert.cut || order.cut, 'Excellent'),
    metal: s(order.metal || hallmark.metal),
    size: s(order.size),
    weight: order.weight ? `${Number(order.weight).toFixed(2)} g` : (hallmark.weight ? `${Number(hallmark.weight).toFixed(2)} g` : '—'),
    engraving: s(order.engraving),
    designCode: s(order.designCode),
    certificateRequested,
    lab: certificateRequested ? s(cert.lab || (order.certificateOption === 'Both' ? 'GIA / IGI' : order.cert), 'GIA / IGI') : 'GIA / IGI',
    labCertNo: certificateRequested ? s(cert.certNo || order.certNo, 'Number pending — optional') : 'Not requested by customer',
    labStatus: certificateRequested ? s(cert.verifyStatus || cert.status, 'Optional — pending') : 'Not requested — production continues',
    hallmark: hallmark.status ? `${s(hallmark.purity)} · ${s(hallmark.assayOffice)} · ${s(hallmark.status)}` : 'Hallmark details on dispatch',
    hallmarkStatus: s(hallmark.status, 'Pending'),
    sponsorMark: s(hallmark.sponsorMark),
    warranty: `2-year manufacturing warranty until ${fmtDate(warrantyEndDate)}`,
    dispatchTick: !!(shipment.checklist && shipment.checklist.certificateIncluded),
    softcopyIssued: !!auth.softcopyIssued,
    hardcopy: s(auth.hardcopy, 'Optional'),
  };
}

function specRows(d) {
  return [
    ['Product', d.product], ['Setting', d.setting], ['Diamond', `${d.carat} ${d.shape} · ${d.origin}`],
    ['Colour / Clarity / Cut', `${d.colour} / ${d.clarity} / ${d.cut}`],
    ['Metal', d.metal], ['Ring Size', d.size], ['Metal Weight', d.weight],
    ['Engraving', d.engraving], ['Design Code', d.designCode],
    [`${d.lab} Certificate No.`, d.labCertNo], ['Hallmark', d.hallmark],
    ['Order No.', d.orderId], ['Warranty', d.warranty],
  ];
}

export async function certificateShareHtml(state, order, origin) {
  const d = certificateData(state, order, origin);
  const qr = d.verifyUrl ? await QRCode.toString(d.verifyUrl, { type:'svg', width:150, margin:1, errorCorrectionLevel:'M' }) : '';
  const rows = specRows(d).map(([k,v]) => `<div class="row"><span>${escHtml(k)}</span><b>${escHtml(v)}</b></div>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DETARA Assurance Certificate — ${escHtml(d.orderId)}</title>
<style>body{margin:0;background:#EFECE6;font-family:Georgia,serif;color:#1A1918;padding:24px}.wrap{max-width:920px;margin:auto}.actions{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}.btn{background:#1A1918;color:#F9F7F4;padding:13px 18px;border-radius:999px;text-decoration:none;border:1px solid #1A1918;font-family:Arial,sans-serif;font-size:14px}.btn.outline{background:transparent;color:#1A1918}.cert{background:#F9F7F4;border:2px solid #B49C71;outline:1px solid #D5D0C7;outline-offset:-12px;padding:52px 58px;text-align:center;box-shadow:0 18px 50px rgba(26,25,24,.12)}svg.logo{width:300px;max-width:80%;height:auto}.sub{letter-spacing:4px;text-transform:uppercase;color:#66615B;font-family:Arial,sans-serif;font-size:11px;margin-top:8px}h1{font-weight:500;font-size:42px;margin:30px 0 8px}.gold{width:110px;height:2px;background:#B49C71;margin:18px auto}.customer{font-size:30px;margin:8px 0}.rows{display:grid;grid-template-columns:1fr 1fr;gap:0 34px;text-align:left;margin:30px 0}.row{display:flex;justify-content:space-between;gap:18px;padding:10px 0;border-bottom:1px solid #D5D0C7;font-family:Arial,sans-serif;font-size:14px}.row span{color:#66615B}.row b{text-align:right;font-weight:600}.foot{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;text-align:left;margin-top:28px}.qr svg{width:118px;height:118px}.small{font-family:Arial,sans-serif;font-size:12px;color:#66615B;line-height:1.5}.sign{font-size:34px;font-style:italic;text-align:right}.line{border-top:1px solid #B49C71;padding-top:8px;font-family:Arial,sans-serif;font-size:13px;text-align:right}@media(max-width:700px){.cert{padding:34px 24px}.rows{grid-template-columns:1fr}h1{font-size:32px}.foot{flex-direction:column;align-items:center}.sign,.line{text-align:center}}@media print{body{background:#fff;padding:0}.actions{display:none}.cert{box-shadow:none}}</style></head>
<body><div class="wrap"><div class="actions"><a class="btn" href="/api/certificate-pdf?token=${encodeURIComponent(d.token)}">Download Certificate PDF</a><button class="btn outline" onclick="window.print()">Print Hardcopy (Optional)</button></div>
<main class="cert"><svg class="logo" viewBox="121 388 1296 295" role="img" aria-label="DETARA"><path fill="#1A1918" fill-rule="evenodd" d="${DETARA_LOGO_PATH}"/></svg>
<div class="sub">Fine Diamond Jewellery</div><h1>DETARA Assurance Certificate</h1><div class="gold"></div>
<p class="small">This certificate confirms that the DETARA piece described below was made to order<br>and checked against the order, diamond certificate and hallmark records.</p>
<p class="small">Presented to</p><div class="customer">${escHtml(d.customer)}</div>
<div class="rows">${rows}</div>
<div class="foot"><div class="qr">${qr}<div class="small"><b>Scan to verify</b><br>Certificate ${escHtml(d.id)}<br>Issued ${escHtml(d.issuedAt)}</div></div>
<div><div class="sign">Suryakiran Kalla</div><div class="line"><b>Suryakiran Kalla</b><br>Founder, DETARA</div></div></div>
<p class="small">Softcopy certificate — hardcopy print is optional. Keep this link or PDF with your jewellery documents.</p></main></div></body></html>`;
}

/* Minimal premium PDF generator (no extra dependency): Customer Copy + In-House Copy. */
const pdfText = (v) => s(v, '').replace(/[—–]/g,'-').replace(/[^\x20-\x7E]/g,'').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
function text(x,y,size,value,font='F1',spacing=0){
  const width = pdfText(value).length * size * (font==='F2'?0.52:0.48) + spacing*Math.max(0,pdfText(value).length-1);
  return `BT /${font} ${size} Tf ${spacing} Tc ${x.toFixed(1)} ${y.toFixed(1)} Td (${pdfText(value)}) Tj ET\n`;
}
function center(y,size,value,font='F1',spacing=0){
  const width = pdfText(value).length * size * (font==='F2'?0.52:0.48) + spacing*Math.max(0,pdfText(value).length-1);
  return text((842-width)/2,y,size,value,font,spacing);
}
function qrDrawing(url,x,y,size){
  if(!url) return '';
  try{
    const qr=QRCode.create(url,{errorCorrectionLevel:'M'}); const n=qr.modules.size; const cell=size/n; let out=`1 1 1 rg ${x} ${y} ${size} ${size} re f\n0.1 0.1 0.09 rg\n`;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.modules.get(r,c))out+=`${(x+c*cell).toFixed(2)} ${(y+size-(r+1)*cell).toFixed(2)} ${cell.toFixed(2)} ${cell.toFixed(2)} re f\n`;
    return out;
  }catch{return ''}
}
function certificatePage(d, copyLabel, internal=false){
  let c='';
  c+='0.976 0.969 0.957 rg 0 0 842 595 re f\n';
  c+='0.706 0.612 0.443 RG 2 w 28 28 786 539 re S\n0.835 0.816 0.780 RG 0.7 w 40 40 762 515 re S\n';
  c+='0.102 0.098 0.094 rg\n';
  c+=center(512,34,'DETARA','F1',10);
  c+=center(492,8,'FINE DIAMOND JEWELLERY','F2',3);
  c+=center(452,30,'DETARA Assurance Certificate','F1');
  c+='0.706 0.612 0.443 rg 366 438 110 2 re f\n0.102 0.098 0.094 rg\n';
  c+=center(420,10,copyLabel.toUpperCase(),'F2',2);
  c+=center(398,11,'Presented to','F2');
  c+=center(370,25,d.customer,'F1');
  const rows=specRows(d);
  const left=rows.slice(0,7), right=rows.slice(7);
  const drawRows=(list,x)=>{let out='';list.forEach(([k,v],i)=>{const y=332-i*25;out+='0.4 0.38 0.36 rg'+text(x,y,8,k.toUpperCase(),'F2');out+='0.102 0.098 0.094 rg'+text(x,y-12,10.5,v,'F1');});return out};
  c+=drawRows(left,82)+drawRows(right,452);
  if(internal){
    c+='0.937 0.925 0.902 rg 82 112 678 42 re f\n0.102 0.098 0.094 rg\n';
    c+=text(96,138,9,'IN-HOUSE CHECK','F2');
    c+=text(96,122,9.5,`Softcopy issued: ${d.softcopyIssued?'Yes':'No'}   Certificate tick (optional): ${d.dispatchTick?'Done':'Not ticked - dispatch allowed'}   Hardcopy: ${d.hardcopy}   GIA/IGI: ${d.labStatus}`,'F2');
  }
  c+=qrDrawing(d.verifyUrl,82,52,72);
  c+=text(166,104,8,'SCAN TO VERIFY','F2');
  c+=text(166,90,9,`Certificate ${d.id}`,'F2');
  c+=text(166,76,9,`Issued ${d.issuedAt}`,'F2');
  c+=text(166,62,8,'Softcopy PDF / share link. Hardcopy print optional.','F2');
  c+=text(612,104,25,'Suryakiran Kalla','F3');
  c+='0.706 0.612 0.443 RG 1 w 604 92 m 760 92 l S\n0.102 0.098 0.094 rg\n';
  c+=text(632,78,10,'Suryakiran Kalla','F2');
  c+=text(650,64,9,'Founder, DETARA','F2');
  return c;
}
export function certificatePdf(state, order, origin=''){
  const d=certificateData(state,order,origin);
  const pages=[certificatePage(d,'Customer Copy',false),certificatePage(d,'In-House Copy',true)];
  const objects=[];
  const add=(body)=>{objects.push(body);return objects.length};
  const font1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>');
  const font2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const font3=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>');
  const pageIds=[];
  pages.forEach((content)=>{
    const streamId=add(`<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}endstream`);
    const pageId=add(`<< /Type /Page /Parent 0 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R /F3 ${font3} 0 R >> >> /Contents ${streamId} 0 R >>`);
    pageIds.push(pageId);
  });
  const pagesId=add(`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);
  pageIds.forEach(id=>{objects[id-1]=objects[id-1].replace('/Parent 0 0 R',`/Parent ${pagesId} 0 R`)});
  const catalogId=add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  let pdf='%PDF-1.4\n'; const offsets=[0];
  objects.forEach((body,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=`${i+1} 0 obj\n${body}\nendobj\n`});
  const xref=Buffer.byteLength(pdf);
  pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  for(let i=1;i<=objects.length;i++)pdf+=`${String(offsets[i]).padStart(10,'0')} 00000 n \n`;
  pdf+=`trailer\n<< /Size ${objects.length+1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf,'utf8');
}

export async function handleCertificateApi({ req, res, parsed, path, user, loadState, ensureFeatures, saveState, logEvent, sendJson }) {
  if (!['/api/certificate-view','/api/certificate-pdf','/api/certificate-share'].includes(path)) return false;
  const host = String(req.headers?.['x-forwarded-host'] || req.headers?.host || parsed.host || 'detara-erp-demo.vercel.app').split(',')[0].trim();
  const proto = String(req.headers?.['x-forwarded-proto'] || (/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? 'http' : 'https')).split(',')[0].trim() || 'https';
  const origin = `${proto}://${host}`;
  const state = await loadState(); ensureFeatures(state);
  const token = parsed.searchParams.get('token') || '';
  let order = token ? (state.orders||[]).find(o=>o.authCertificate && o.authCertificate.token === token) : null;
  if (token && !order) { sendJson(res,404,{ok:false,error:'Certificate link invalid or expired.'}); return true; }
  if (!order) {
    if (!user) { sendJson(res,401,{ok:false,error:'Please sign in to continue.',authRequired:true}); return true; }
    order = (state.orders||[]).find(o=>o.id===(parsed.searchParams.get('orderId')||''));
    if (!order) { sendJson(res,404,{ok:false,error:'Order not found.'}); return true; }
    if (['Vendor','Sales Partner'].includes(user.role)) { sendJson(res,403,{ok:false,error:'Certificate softcopy is not available for this profile.'}); return true; }
    if (user.role==='Customer' && (!user.linkedCustomerId || order.customerId!==user.linkedCustomerId)) { sendJson(res,403,{ok:false,error:'Certificate belongs to another customer.'}); return true; }
    ensureAuthCertificate(order);
    logEvent(state,`DETARA Assurance Certificate softcopy issued for ${order.id} (hardcopy optional${order.certificateRequested===false||order.cert==='No Certificate'?', no GIA/IGI requested':''})`,'certificate','Assurance Certificate softcopy issued');
    await saveState(state);
  }
  const data = certificateData(state,order,origin);
  if (path==='/api/certificate-share') { sendJson(res,200,{ok:true,certificateId:data.id,shareUrl:data.verifyUrl,pdfUrl:`${origin}/api/certificate-pdf?token=${encodeURIComponent(data.token)}`,hardcopy:'Optional',certificateRequested:data.certificateRequested}); return true; }
  if (path==='/api/certificate-view') {
    res.statusCode=200; res.setHeader?.('content-type','text/html; charset=utf-8'); res.setHeader?.('cache-control','private, no-store');
    res.end(await certificateShareHtml(state,order,origin)); return true;
  }
  res.statusCode=200; res.setHeader?.('content-type','application/pdf');
  res.setHeader?.('content-disposition',`attachment; filename="DETARA-Assurance-Certificate-${order.id}.pdf"`);
  res.setHeader?.('cache-control','private, no-store'); res.end(certificatePdf(state,order,origin)); return true;
}
