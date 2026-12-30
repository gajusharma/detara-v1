const slugify=(v)=>String(v||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function metalGroups(metals){
 const m=metals||[];const g=[];
 if(m.some(x=>/^14K/.test(x)))g.push('14K Gold');
 if(m.some(x=>/^18K/.test(x)))g.push('18K Gold');
 if(m.some(x=>/Platinum/.test(x)))g.push('Platinum 950');
 if(m.some(x=>/Silver/.test(x)))g.push('925 Sterling Silver');
 return g;
}
export function stripMetalTitle(t){
 return String(t||'')
  .replace(/\b(14K|18K)\s+(Yellow|White|Rose)\s+Gold\b/gi,'')
  .replace(/\b(14K|18K)\s+Gold\b/gi,'')
  .replace(/\bPlatinum\s*950\b/gi,'')
  .replace(/\s{2,}/g,' ').replace(/\s+([|–-])/g,' $1').trim();
}
export function autoSeoFor(prod){
 const metals=(prod.metals&&prod.metals.length)?prod.metals:['18K Yellow Gold'];
 const benavi=/BENAVI/i.test(prod.category||'')||(metals.length===1&&/Silver/.test(metals[0]));
 const collection=String(prod.collection||'').trim();
 let base=stripMetalTitle(prod.name||'');
 if(!base||/^untitled/i.test(base)){
   base=[prod.shape,prod.setting].filter(Boolean).join(' ');
   if(/Engagement/.test(prod.category||''))base+=' Diamond Engagement Ring';
   else if(/Wedding|Eternity/.test(prod.category||''))base+=' Diamond Wedding Ring';
   else base+=' '+(prod.category||'Jewellery').replace(/s$/,'');
 }
 if(collection&&collection!=='Core'&&base.indexOf(collection)===-1&&/Engagement|Wedding/.test(prod.category||''))base=base+' – '+collection;
 const brand=benavi?'BENAVI® by DETARA':'DETARA';
 const seoTitle=(base+' | '+brand).slice(0,160);
 const carats=(prod.caratSteps||[]).map(Number).filter(n=>n>0);
 const caratTxt=carats.length?(' '+Math.min(...carats).toFixed(2)+'–'+Math.max(...carats).toFixed(2)+'ct'):'';
 const origins=(prod.origins||[]).length?(prod.origins.join(' or ').toLowerCase()+' diamond,'):'';
 const seoDescription=benavi
  ? (base+', personalised in 925 Sterling Silver by BENAVI® by DETARA. Engraving and gift options, made to order with certificate and signature gift pack.').slice(0,320)
  : (base+', made to order in '+metalGroups(metals).join(', ')+'.'+(origins?' '+origins.charAt(0).toUpperCase()+origins.slice(1):'')+caratTxt+', UK sizes H–T. Certified, hallmarked, crafted by DETARA.').slice(0,320);
 const cert=String(prod.certificate||'DETARA Assurance Certificate (Softcopy)');
 const certTxt=/No Certificate/.test(cert)?'DETARA Assurance Certificate softcopy is issued with every piece.'
  :/Both/.test(cert)?'Supplied with a GIA/IGI lab certificate and the DETARA Assurance Certificate softcopy.'
  :/GIA/.test(cert)?'Supplied with a GIA lab certificate and the DETARA Assurance Certificate softcopy.'
  :/IGI/.test(cert)?'Supplied with an IGI lab certificate and the DETARA Assurance Certificate softcopy.'
  :'Supplied with the DETARA Assurance Certificate softcopy.';
 const description=benavi
  ? base+' by BENAVI® by DETARA — personalised 925 Sterling Silver, made to order. Add a name, date or message with engraving preview approval before production. '+certTxt+' Signature gift pack and warranty card included.'
  : base+' by DETARA — made to order in '+metalGroups(metals).join(', ')+'. Natural or lab-grown diamond'+caratTxt+', UK sizes H–T with free first resize. '+certTxt+' Hallmarked, signature gift pack and 2-year warranty included.';
 return {seoTitle,seoDescription,slug:slugify(base),description,shortDescription:seoDescription};
}
export function applyAutoSeo(state,prod,body){
 const auto=autoSeoFor(prod);
 const multi=(prod.metals||[]).length>1;
 const titleBad=!prod.seoTitle||(multi&&/\b(14K|18K)\b/.test(prod.seoTitle));
 if(titleBad)prod.seoTitle=auto.seoTitle;
 if(!prod.seoDescription)prod.seoDescription=auto.seoDescription;
 if(!prod.description||prod.description==='Made to order.')prod.description=auto.description;
 if(!prod.shortDescription)prod.shortDescription=auto.shortDescription;
 if(!prod.slug||!(body&&body.slug))prod.slug=auto.slug;
 if(multi)prod.slug=stripMetalTitle(prod.slug.replace(/-/g,' ')).replace(/\s+/g,'-').toLowerCase();
 // No silent slug rename: duplicate title/slug is blocked by findDuplicateProduct
 // with a suggested new collection/name instead.
 prod.slug=prod.slug||auto.slug;
 return prod;
}

export const PRODUCT_COLLECTIONS=['Aria','Elin','Freya','Liv','Nora','Astrid','Sigrid','Maja','Alva','Saga','Ebba','Vera'];
export const normTitle=(v)=>String(v||'').toLowerCase().replace(/[–—]/g,'-').replace(/[^a-z0-9]+/g,' ').trim();
export function findDuplicateProduct(state,prod,excludeId){
 const name=normTitle(prod.name),seo=normTitle(prod.seoTitle),slug=String(prod.slug||'').toLowerCase().trim();
 for(const x of (state.products||[])){
  if(x.archived)continue;
  if(excludeId&&x.id===excludeId)continue;
  if(prod.id&&x.id===prod.id)continue;
  const fields=[];
  if(name&&normTitle(x.name)===name)fields.push('title');
  if(seo&&normTitle(x.seoTitle)===seo)fields.push('SEO title');
  if(slug&&String(x.slug||'').toLowerCase().trim()===slug)fields.push('slug');
  if(fields.length)return {product:x,fields};
 }
 return null;
}
export function suggestUniqueProductName(state,prod){
 const benavi=/BENAVI/i.test(prod.category||'');
 const brand=benavi?'BENAVI® by DETARA':'DETARA';
 let base=stripMetalTitle(prod.name||'');
 base=base.replace(/\s*[–-]\s*[A-Za-z]+$/,'').trim()||base;
 const cur=String(prod.collection||'').trim();
 const tries=PRODUCT_COLLECTIONS.filter(c=>c!==cur);
 for(const col of tries){
  const name=base+' – '+col;
  const cand={name,seoTitle:name+' | '+brand,slug:slugify(name)};
  if(!findDuplicateProduct(state,cand,prod.id))return {collection:col,...cand};
 }
 for(const suf of ['II','III','IV','V']){
  const name=base+' '+suf;
  const cand={name,seoTitle:name+' | '+brand,slug:slugify(name)};
  if(!findDuplicateProduct(state,cand,prod.id))return {collection:cur||'Core',...cand};
 }
 return null;
}
