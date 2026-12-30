export const HTML2E = ` var melee=Math.round(num(p.melee)*0.01*(/nat/i.test(origin||"")?num(r.meleeNatural,3300):num(r.meleeLab,324))/fx);
 var pers=p.pricingMode==="Personalised"?35:0;
 return {weight:weight,extra:extra,metalGbp:metalGbp,diamondGbp:dia,meleeGbp:melee,total:metalGbp+dia+melee+pers};
}
function prodFrom(p){
 if(p.fromPrice!=null)return num(p.fromPrice);
 var carat=arr(p.caratSteps).length?Math.min.apply(null,p.caratSteps):0;
 var origin=arr(p.origins).indexOf("Lab-Grown")>-1?"Lab-Grown":(arr(p.origins)[0]||"Lab-Grown");
 return prodPrice(p,carat,origin,arr(p.metals)[0]||"18K White Gold",5).total;
}
function prodMotif(p){
 var img=(arr(p.images)[0]||p.imageUrl||p.primaryImage||"");
 if(img)return '<img src="'+esc(img)+'" alt="" style="width:54px;height:54px;object-fit:cover;border-radius:10px;border:1px solid var(--line)">';
 var cat=str(p.category),glyph="◇";
 if(/Engagement|Wedding|Diamond Bands|Custom/.test(cat))glyph="○";
 else if(/Earrings/.test(cat))glyph="◐";
 else if(/Necklaces/.test(cat))glyph="◡";
 else if(/Bracelets/.test(cat))glyph="◎";
 else if(/BENAVI/.test(cat))glyph="♡";
 return '<span class="pmotif" title="'+esc(cat)+'">'+glyph+'<i>◆</i></span>';
}
function catCount(name){return S.products.filter(function(p){return p.category===name}).length}
function vCategories(){
 var h=pageHead("Categories","Product categories, pricing modes and live counts",
  '<button class="btn" data-act="goto" data-id="Products">All Products</button>');
 var rows=arr(S.categories).map(function(c){
  var ps=S.products.filter(function(p){return p.category===c.name});
  var live=ps.filter(function(p){return p.status==="Live"}).length;
  var from=ps.length?Math.min.apply(null,ps.map(prodFrom)):0;
  return '<tr class="click" data-act="cat-open" data-id="'+esc(c.name)+'"><td><span class="strong">'+esc(c.name)+'</span><br><span class="muted">'+esc(c.note||"")+'</span></td>'
   +"<td>"+pill(c.pricingMode)+"</td><td class='num'>"+ps.length+"</td><td class='num'>"+live+"</td>"
   +'<td class="num">'+(ps.length?"from "+money(from):"—")+"</td><td>"+pill(c.status||"Live")+"</td></tr>"}).join("");
 h+=tbl(["Category","Pricing Mode","#Products","#Live","#From Price","Status"],rows,"No categories yet.");
 h+='<div class="card"><h3>Pricing modes</h3><p class="muted">Centre Diamond = metal weight (size-adjusted) + centre carat × rate + melee. Multi-Stone = total carat priced by per-stone bracket. Plain Metal = weight × metal rate. Personalised (BENAVI) = sterling silver weight × rate + personalisation. Rate card holds selling prices, margin inside; Norway VAT is backend-only, customer sees one final price.</p></div>';
 return h;
}
function filteredProducts(){
 var q=low(PF.q);
 return S.products.filter(function(p){
  if(p.archived&&PF.status!=="Archived")return false;
  if(PF.cat&&p.category!==PF.cat)return false;
  if(PF.status&&p.status!==PF.status)return false;
  if(PF.mode&&p.pricingMode!==PF.mode)return false;
  if(q&&low([p.sku,p.name,p.category,p.setting,p.shape,p.pricingMode].join(" ")).indexOf(q)===-1)return false;
  return true});
}
function vProducts(){
 var live=S.products.filter(function(p){return p.status==="Live"}).length;
 var h=pageHead("Products",S.products.length+" products · "+live+" live · "+arr(S.categories).length+" categories · from-price auto-calculated",
  '<button class="btn outline" data-act="export-kind" data-id="products">⬇ Export Products</button><button class="btn outline" data-act="toggle-bulk">⇪ Bulk Upload</button><button class="btn outline" data-act="goto" data-id="Categories">Categories</button><button class="btn" data-act="toggle-new-product">'+(showNewProduct?"Close Form":"+ Add Product")+"</button>");
 if(showNewProduct)h+=newProductForm();
 h+='<div class="kpis">'+kpi("Products",S.products.length,"in catalogue","gold")+kpi("Live",live,"on storefront","green")
  +kpi("Draft",S.products.filter(function(p){return p.status==="Draft"}).length,"verify weight / images")+kpi("Categories",arr(S.categories).length,"incl. BENAVI by DETARA")
  +kpi("Low Margin <30%",S.products.filter(function(p){return p.lowMargin}).length,"per-product alert",S.products.some(function(p){return p.lowMargin})?"red":"green")
  +kpi("Avg Product Margin",S.products.length?Math.round(sum(S.products,function(p){return p.marginPct})/S.products.length*10)/10+"%":"—","gross, admin only","gold")+"</div>";
 h+='<div class="tabs" style="margin-bottom:12px"><button data-act="prod-cat" data-id=""'+(PF.cat===""?' class="on"':"")+">All</button>"
  +arr(S.categories).map(function(c){return '<button data-act="prod-cat" data-id="'+esc(c.name)+'"'+(PF.cat===c.name?' class="on"':"")+">"+esc(c.name)+" ("+catCount(c.name)+")</button>"}).join("")+"</div>";
 if(showBulk)h+=bulkCard();
 h+='<div class="toolbar"><div class="field grow"><label>Search</label><input id="prodSearch" type="search" placeholder="SKU, name, setting, shape…" value="'+esc(PF.q)+'"></div>'
  +'<div class="field"><label>Status</label><select data-change="pf-status">'+opts(["Live","Draft","Archived"],PF.status,"All statuses")+"</select></div>"
  +'<div class="field"><label>Pricing Mode</label><select data-change="pf-mode">'+opts(["Centre Diamond","Multi-Stone","Plain Metal","Personalised"],PF.mode,"All modes")+"</select></div>"
  +'<button class="btn outline" data-act="clear-prod-filters">Clear</button></div>';
 var list=filteredProducts();
 var rows=list.slice(0,200).map(function(p){
  var carats=arr(p.caratSteps);
  return '<tr class="click" data-act="open-product" data-id="'+esc(p.id)+'"><td>'+prodMotif(p)+'</td>'
   +'<td><span class="strong">'+esc(p.name)+'</span><br><span class="muted">'+esc(p.sku)+" · "+esc(p.category)+"</span></td>"
   +"<td>"+esc(p.setting)+'<br><span class="muted">'+esc(p.shape)+"</span></td>"
   +"<td>"+pill(p.pricingMode)+'<br><span class="muted">'+esc(arr(p.origins).join(" / ")||"—")+"</span></td>"
   +"<td>"+(carats.length?fmtN(Math.min.apply(null,carats),2)+"–"+fmtN(Math.max.apply(null,carats),2)+"ct":"—")
   +'<br><span class="muted">'+esc(arr(p.metals).length+" metals")+"</span></td>"
   +'<td class="num">'+fmtN(p.baseWeight,1)+"g"+(num(p.melee)?'<br><span class="muted">melee '+num(p.melee)+"×"+fmtN(p.meleeMm,1)+"mm</span>":"")+"</td>"
   +'<td class="num"><span class="strong">from '+money(prodFrom(p))+"</span></td>"
   +'<td class="num">'+(canProfit()?'<span class="strong" style="color:'+(p.lowMargin?"var(--red)":"var(--green)")+'">'+money(p.grossProfit)+" · "+esc(p.marginPct)+"%</span>":pill("🔒 Admin only"))+""
   +(canProfit()?'<br><span class="muted">cost '+money(p.bom?p.bom.totalCost:0)+"</span>"+(p.lowMargin?"<br>"+pill("Margin <30%"):""):"")+"</td>"
   +"<td>"+pill(p.status)+'</td><td><div class="btnrow">'+recordAdminButtons("product",p.id,"Product "+str(p.sku||p.id)+" — "+str(p.name),p.archived)+"</div></td></tr>"}).join("");
 h+=tbl(["","Product","Setting / Shape","Mode / Origin","Carat / Metals","#Base Weight","#From Price","#Gross Profit / Margin","Status","Actions"],rows,"No products match.");
 if(list.length>200)h+='<p class="muted">Showing first 200 of '+list.length+" — use search or category tabs.</p>";
 return h;
}
var showBulk=false,pendingImages=[],pendingVideos=[],bulkPreview=[];
function videoEmbed(v,height){
 var src=str(v&&v.src||v);var h=height||220;
 var yt=src.match(/(?:youtube\\.com\\/watch\\?v=|youtu\\.be\\/|youtube\\.com\\/embed\\/)([\\w-]{6,})/);
 if(yt)return '<iframe src="https://www.youtube.com/embed/'+yt[1]+'" style="width:100%;height:'+h+'px;border:0;border-radius:12px" allowfullscreen loading="lazy"></iframe>';
 var vm=src.match(/vimeo\\.com\\/(\\d+)/);
 if(vm)return '<iframe src="https://player.vimeo.com/video/'+vm[1]+'" style="width:100%;height:'+h+'px;border:0;border-radius:12px" allowfullscreen loading="lazy"></iframe>';
 return '<video src="'+esc(src)+'" controls playsinline style="width:100%;max-height:'+h+'px;border-radius:12px;background:#000"></video>'}
function mediaBox(prefix,images,videos,productId){
 var h='<div class="imgdrop"><div style="font-size:34px">📷 🎬</div><h3 style="border:0;margin:4px 0">Product Media — Multiple Images + Videos</h3>'
 +'<p class="muted" style="margin:0">Add <b>multiple photos and videos</b>. The <b>first photo is the primary image</b>. Photos are auto-compressed; video files are limited to 8MB in DETARA ERP — use a YouTube/Vimeo URL for larger videos.</p>'
 +'<label for="'+prefix+'-images" style="display:block;margin-top:10px;font-size:13px;letter-spacing:0;text-transform:none;color:var(--ink)"><b>👆 Click here to choose multiple images</b></label>'
 +'<input id="'+prefix+'-images" type="file" accept="image/*" multiple data-change="'+prefix+'-images" aria-label="Upload multiple product images">'
 +'<label for="'+prefix+'-videos" style="display:block;margin-top:12px;font-size:13px;letter-spacing:0;text-transform:none;color:var(--ink)"><b>🎬 Upload a video (MP4/WebM, max 8MB)</b></label>'
 +'<input id="'+prefix+'-videos" type="file" accept="video/mp4,video/webm" multiple data-change="'+prefix+'-videos" aria-label="Upload product videos">'
 +'<div class="field" style="max-width:560px;margin:12px auto 0;text-align:left"><label>Or Video URL — YouTube / Vimeo / MP4 link</label>'
 +'<div style="display:flex;gap:8px"><input id="'+prefix+'-videoUrl" type="text" placeholder="https://youtube.com/watch?v=… or .mp4 link" style="flex:1">'
 +'<button class="btn sm" data-act="add-video-url" data-id="'+prefix+'">+ Video Add</button></div></div>'
 +'<div id="'+prefix+'-media-preview" style="margin-top:12px">'+mediaThumbs(images,videos,productId,prefix)+'</div></div>';
 return h}
function mediaThumbs(images,videos,productId,prefix){
 var h='<div class="btnrow" style="justify-content:center;align-items:flex-start">';
 h+=arr(images).map(function(u,i){
  return '<span class="imgthumb"><img src="'+esc(u)+'">'+(i===0?'<span class="prim">PRIMARY</span>':"")
  +'<br><small>'+(i===0?"Primary photo":"Photo "+(i+1))+'</small>'
  +'<span style="display:flex;gap:3px;justify-content:center;margin-top:4px">'
  +(i>0?'<button class="btn outline sm" data-act="media-move" data-id="'+esc(productId||prefix)+'" data-kind="image" data-idx="'+i+'" data-dir="-1" title="Left">◀</button>':"")
  +(i===0?"":'<button class="btn outline sm" data-act="media-primary" data-id="'+esc(productId||prefix)+'" data-idx="'+i+'">Primary</button>')
  +'<button class="btn outline sm" data-act="media-del" data-id="'+esc(productId||prefix)+'" data-kind="image" data-idx="'+i+'">✕</button></span></span>'}).join("");
 h+=arr(videos).map(function(v,i){
  return '<span class="imgthumb" style="width:170px">'+videoEmbed(v,110)
  +'<br><small>🎬 '+esc(str(v.name||"Video "+(i+1)))+' ('+esc(str(v.type||"file"))+')</small>'
  +'<span style="display:flex;gap:3px;justify-content:center;margin-top:4px"><button class="btn outline sm" data-act="media-del" data-id="'+esc(productId||prefix)+'" data-kind="video" data-idx="'+i+'">✕ Delete</button></span></span>'}).join("");
 return h+"</div>"}
function field(id,label,val,type,ph){return '<div class="field"><label>'+label+'</label><input id="'+id+'" type="'+(type||"text")+'" value="'+esc(val||"")+'" placeholder="'+esc(ph||"")+'"></div>'}

var ALL_METALS_UI=["14K Yellow Gold","14K White Gold","14K Rose Gold","18K Yellow Gold","18K White Gold","18K Rose Gold","Platinum 950","925 Sterling Silver"];
function metalCheckboxes(prefix,selected){
 var rates=(S.rate&&S.rate.metals)||{};
 return '<div class="field" style="grid-column:1/-1"><label>Metal Options — tick all that apply (price from rate card)</label>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">'
  +ALL_METALS_UI.map(function(m){
    var on=arr(selected).indexOf(m)>-1;
    var rate=rates[m]!=null?rates[m]:(/Silver/.test(m)?18:/Platinum/.test(m)?160:/18K/.test(m)?193:150);
    return '<label style="display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:10px;cursor:pointer;text-transform:none;letter-spacing:0;font-size:14px;color:var(--ink)">'
     +'<input type="checkbox" class="'+prefix+'-metal" value="'+esc(m)+'" data-change="'+prefix+'-auto"'+(on?" checked":"")+' style="width:18px;height:18px">'
     +'<span><b>'+esc(m)+'</b><br><span class="muted small">rate $'+rate+'/g</span></span></label>'}).join("")
  +'</div><div id="'+prefix+'-metal-prices" class="muted small" style="margin-top:8px"></div></div>';
}
function checkedMetals(prefix){
 return Array.prototype.slice.call(document.querySelectorAll("."+prefix+"-metal:checked")).map(function(e){return e.value});
}
function metalGroupsUi(metals){
 var g=[];
 if(metals.some(function(m){return /^14K/.test(m)}))g.push("14K Gold");
 if(metals.some(function(m){return /^18K/.test(m)}))g.push("18K Gold");
 if(metals.some(function(m){return /Platinum/.test(m)}))g.push("Platinum 950");
 if(metals.some(function(m){return /Silver/.test(m)}))g.push("925 Sterling Silver");
 return g;
}
function stripMetalUi(t){
 return String(t||"").replace(/\\b(14K|18K)\\s+(Yellow|White|Rose)\\s+Gold\\b/gi,"").replace(/\\b(14K|18K)\\s+Gold\\b/gi,"").replace(/\\bPlatinum\\s*950\\b/gi,"").replace(/\\s{2,}/g," ").trim();
}
function autoSeoUi(sel){
 var metals=sel.metals&&sel.metals.length?sel.metals:["18K Yellow Gold"];
 var benavi=/BENAVI/i.test(sel.category||"")||(metals.length===1&&/Silver/.test(metals[0]));
 var base=stripMetalUi(sel.name||"");
 if(!base){base=[sel.shape,sel.setting].filter(Boolean).join(" ");
  if(/Engagement/.test(sel.category||""))base+=" Diamond Engagement Ring";
  else if(/Wedding|Eternity/.test(sel.category||""))base+=" Diamond Wedding Ring";
  else base+=" "+String(sel.category||"Jewellery").replace(/s$/,"");}
 var col=String(sel.collection||"").trim();
 if(col&&col!=="Core"&&base.indexOf(col)===-1&&/Engagement|Wedding/.test(sel.category||""))base=base+" – "+col;
 var brand=benavi?"BENAVI® by DETARA":"DETARA";
 var carats=String(sel.carats||"").split(",").map(function(x){return num(x)}).filter(function(n){return n>0});
 var caratTxt=carats.length?(" "+Math.min.apply(null,carats).toFixed(2)+"–"+Math.max.apply(null,carats).toFixed(2)+"ct"):"";
 var meta=benavi
  ? base+", personalised in 925 Sterling Silver by BENAVI® by DETARA. Engraving and gift options, made to order with certificate and signature gift pack."
  : base+", made to order in "+metalGroupsUi(metals).join(", ")+". Natural or lab-grown diamond,"+caratTxt+", UK sizes H–T. Certified, hallmarked, crafted by DETARA.";
 var cert=String(sel.certificate||"DETARA Assurance Certificate (Softcopy)");
 var certTxt=/No Certificate/.test(cert)?"DETARA Assurance Certificate softcopy is issued with every piece."
  :/Both/.test(cert)?"Supplied with a GIA/IGI lab certificate and the DETARA Assurance Certificate softcopy."
  :/GIA/.test(cert)?"Supplied with a GIA lab certificate and the DETARA Assurance Certificate softcopy."
  :/IGI/.test(cert)?"Supplied with an IGI lab certificate and the DETARA Assurance Certificate softcopy."
  :"Supplied with the DETARA Assurance Certificate softcopy.";
 var desc=benavi
  ? base+" by BENAVI® by DETARA — personalised 925 Sterling Silver, made to order. Add a name, date or message with engraving preview approval before production. "+certTxt+" Signature gift pack and warranty card included."
  : base+" by DETARA — made to order in "+metalGroupsUi(metals).join(", ")+". Natural or lab-grown diamond"+caratTxt+", UK sizes H–T with free first resize. "+certTxt+" Hallmarked, signature gift pack and 2-year warranty included.";
 return {name:base,seoTitle:base+" | "+brand,seoDescription:meta,description:desc,
  shortDescription:meta,
  slug:base.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")};
}
function refreshMetalPrices(prefix,sel){
 var box=document.getElementById(prefix+"-metal-prices");if(!box)return;
 var mirror=function(html){box.innerHTML=html;var s7=document.getElementById(prefix+"-price-summary");if(s7)s7.innerHTML=html};
 var metals=checkedMetals(prefix);
 if(!metals.length){mirror("<b style='color:var(--red)'>Select at least one metal.</b>");return}
 var carats=String(sel.carats||"0.25").split(",").map(function(x){return num(x)}).filter(function(n){return n>0});
 var carat=carats.length?Math.min.apply(null,carats):0;
 var tmp={baseWeight:num(sel.weight)||3.2,melee:num(sel.melee),pricingMode:sel.mode,shape:sel.shape};
 mirror("<b>Variation price (rate card, "+(carat?carat.toFixed(2)+"ct lab, ":"")+"size UK J):</b> "
  +metals.map(function(m){return esc(m)+" <b>"+money(prodPrice(tmp,carat,"Lab-Grown",m,5).total)+"</b>"}).join(" · "));
}
function npSel(){
 var v=function(id){var e=document.getElementById(id);return e?e.value:""};
 return {name:v("np-name"),category:v("np-category"),collection:v("np-collection"),setting:v("np-setting"),
  shape:v("np-shape"),mode:v("np-mode"),metals:checkedMetals("np"),carats:v("np-carats"),
  weight:v("np-weight"),melee:v("np-melee"),certificate:v("np-certificate")};
}
function refreshNpSeo(force){
 var sel=npSel();var seo=autoSeoUi(sel);
 var set=function(id,val){var e=document.getElementById(id);if(e&&(force||!e.dataset.manual))e.value=val};
 var nameEl=document.getElementById("np-name");
 if(nameEl&&(!nameEl.value.trim()||nameEl.dataset.auto==="1")){nameEl.value=seo.name;nameEl.dataset.auto="1"}
 set("np-seoTitle",seo.seoTitle);set("np-seoDesc",seo.seoDescription);set("np-slug",seo.slug);set("np-desc",seo.description);set("np-shortDesc",seo.shortDescription);
 refreshMetalPrices("np",sel);
 refreshNpPreview(sel);
}
function epSel(p){
 var v=function(id){var e=document.getElementById(id);return e?e.value:""};
 return {name:v("ep-name")||p.name,category:v("ep-category")||p.category,collection:v("ep-collection")||p.collection,
  setting:v("ep-setting")||p.setting,shape:v("ep-shape")||p.shape,mode:p.pricingMode,
  metals:checkedMetals("ep"),carats:arr(p.caratSteps).join(","),weight:v("ep-weight"),melee:v("ep-melee"),certificate:v("ep-certificate")||p.certificate};
}
function refreshEpSeo(p,force){
 var sel=epSel(p);var seo=autoSeoUi(sel);
 var set=function(id,val){var e=document.getElementById(id);if(e&&(force||!e.dataset.manual))e.value=val};
 set("ep-seoTitle",seo.seoTitle);set("ep-seoDesc",seo.seoDescription);set("ep-slug",seo.slug);set("ep-desc",seo.description);
 refreshMetalPrices("ep",sel);
}

/* ===== Add Product premium steps + duplicate guard ===== */
var npStep=1,npDraft=null,npDupSuggestion=null;
var NP_STEPS=["Category","Design","Metal","Diamond & Certificate","Photo & Video","Title & Description","Price & Save"];
var NP_COLLECTIONS=["Aria","Elin","Freya","Liv","Nora","Astrid","Sigrid","Maja","Alva","Saga","Ebba","Vera"];
var NP_FIELD_IDS=["np-name","np-slug","np-category","np-collection","np-tags","np-setting","np-shape","np-mode","np-origins","np-carats","np-qualityColour","np-clarity","np-cut","np-certificate","np-weight","np-melee","np-meleeMm","np-ringSizes","np-engraving","np-comparePrice","np-stock","np-status","np-featured","np-countries","np-deliveryDays","np-warranty","np-returnsNote","np-personalisation","np-personalisationFields","np-shortDesc","np-desc","np-seoTitle","np-seoDesc"];
function npSnapshot(){
 if(!document.getElementById("np-name"))return;
 var d={metals:checkedMetals("np"),manual:{},nameAuto:""};
 NP_FIELD_IDS.forEach(function(id){var e=document.getElementById(id);if(e){d[id]=e.value;if(e.dataset.manual)d.manual[id]=1}});
 var n=document.getElementById("np-name");if(n)d.nameAuto=n.dataset.auto||"";
 npDraft=d;
}
function npVal(id,def){return npDraft&&npDraft[id]!=null?npDraft[id]:def}
function normTitleUi(v){return String(v||"").toLowerCase().replace(/[–—]/g,"-").replace(/[^a-z0-9]+/g," ").trim()}
function npDuplicateCheck(name,seoTitle,slug){
 var n=normTitleUi(name),t=normTitleUi(seoTitle),s=String(slug||"").toLowerCase().trim();
 var list=arr(S.products);
 for(var i=0;i<list.length;i++){var x=list[i];if(x.archived)continue;
  var f=[];
  if(n&&normTitleUi(x.name)===n)f.push("title");
  if(t&&normTitleUi(x.seoTitle)===t)f.push("SEO title");
  if(s&&String(x.slug||"").toLowerCase().trim()===s)f.push("slug");
  if(f.length)return {product:x,fields:f};}
 return null;
}
function npSuggestName(name,category,collection){
 var benavi=/BENAVI/i.test(category||"");
 var brand=benavi?"BENAVI® by DETARA":"DETARA";
 var base=stripMetalUi(name||"").replace(/\\s*[–-]\\s*[A-Za-z]+$/,"").trim()||stripMetalUi(name||"");
 var tries=NP_COLLECTIONS.filter(function(c){return c!==String(collection||"").trim()});
 for(var i=0;i<tries.length;i++){
  var cand=base+" – "+tries[i];
  var slug=cand.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(!npDuplicateCheck(cand,cand+" | "+brand,slug))return {collection:tries[i],name:cand,seoTitle:cand+" | "+brand,slug:slug};
 }
 var sufs=["II","III","IV","V"];
 for(var j=0;j<sufs.length;j++){
  var cand2=base+" "+sufs[j];
  var slug2=cand2.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(!npDuplicateCheck(cand2,cand2+" | "+brand,slug2))return {collection:collection||"Core",name:cand2,seoTitle:cand2+" | "+brand,slug:slug2};
 }
 return null;
}
function npCurrentDup(){
 var v=function(id){var e=document.getElementById(id);return e?e.value:""};
 if(!document.getElementById("np-name"))return null;
 return npDuplicateCheck(v("np-name"),v("np-seoTitle"),v("np-slug"));
}
function refreshNpPreview(sel){
 var v=function(id){var e=document.getElementById(id);return e?e.value:""};
 var setT=function(id,txt){var e=document.getElementById(id);if(e)e.textContent=txt};
 setT("np-prev-title",v("np-name")||"Your product title");
 setT("np-prev-slug","detara.store/products/"+(v("np-slug")||"your-product"));
 setT("np-prev-desc",v("np-shortDesc")||v("np-desc"));
 setT("np-prev-seo",v("np-seoTitle"));
 var chips=document.getElementById("np-prev-chips");
 if(chips){
  var items=[sel.category,sel.setting,sel.shape].concat(metalGroupsUi(sel.metals||[])).concat([sel.certificate]);
  chips.innerHTML=items.filter(Boolean).map(function(x){return '<span class="pill gold">'+esc(x)+"</span>"}).join("");
 }
 var sum=document.getElementById("np-summary");
 if(sum){
  sum.innerHTML="<b>Category:</b> "+esc(sel.category||"—")+" · <b>Collection:</b> "+esc(sel.collection||"Core")
   +"<br><b>Design:</b> "+esc(sel.shape||"")+" "+esc(sel.setting||"")+" · <b>Metals:</b> "+esc((sel.metals||[]).join(", ")||"none selected")
   +"<br><b>Certificate:</b> "+esc(sel.certificate||"—")+" · <b>Photos:</b> "+pendingImages.length+" · <b>Videos:</b> "+pendingVideos.length
   +"<br><b>Title:</b> "+esc(v("np-name")||"—")+"<br><b>Slug:</b> "+esc(v("np-slug")||"—");
 }
 var dup=npCurrentDup();
 npDupSuggestion=dup?npSuggestName(v("np-name"),sel.category,sel.collection):null;
 ["np-dup-warning","np-dup-warning7"].forEach(function(id){
  var box=document.getElementById(id);if(!box)return;
  if(!dup){box.className="np-ok";box.innerHTML="✓ Title and slug are unique — no duplicate product.";return}
  box.className="np-dup";
  box.innerHTML="<b>⚠ Duplicate "+esc(dup.fields.join(" / "))+" — this product already exists.</b>"
   +"<br>"+esc(dup.product.sku||dup.product.id)+" — "+esc(dup.product.name)
   +"<br><span class='muted'>Same title SEO mein problem karega — collection / naam alag rakho. Save blocked hai jab tak title unique na ho.</span>"
   +(npDupSuggestion?'<br><b>Suggested new name:</b> '+esc(npDupSuggestion.name)+' <span class="muted">(collection '+esc(npDupSuggestion.collection)+' · slug '+esc(npDupSuggestion.slug)+')</span>'
     +'<br><button class="btn" data-act="np-use-suggestion">Use Suggested Name</button>':"");
 });
}
function npGoStep(n){
 n=Math.max(1,Math.min(7,num(n)||1));
 if(n>npStep&&npStep<=3&&n>3&&!checkedMetals("np").length){toast("Select at least one metal first.");n=3}
 if(n>6&&npCurrentDup()){toast("Duplicate title — pehle Step 6 mein naya naam rakho, phir save hoga.");n=6}
 npStep=n;npSnapshot();
 document.querySelectorAll(".np-step").forEach(function(el){el.classList.toggle("on",num(el.getAttribute("data-step"))===n)});
 document.querySelectorAll(".np-pill").forEach(function(el){var s=num(el.getAttribute("data-id"));
  el.classList.toggle("on",s===n);el.classList.toggle("done",s<n)});
 var bar=document.getElementById("np-progress-bar");if(bar)bar.style.width=Math.round(n/7*100)+"%";
 refreshNpSeo(false);
 var card=document.getElementById("newProductCard");if(card)card.scrollIntoView({behavior:"smooth",block:"start"});
}
function npChoices(kind,values,current){
 return '<div class="np-choices">'+values.map(function(val){
  return '<button type="button" class="np-choice np-pick-'+kind+(val===current?" on":"")+'" data-act="np-pick" data-kind="'+kind+'" data-id="'+esc(val)+'">'+esc(val)+"</button>"}).join("")+"</div>";
}
function npStepNav(n){
 var h='<div class="np-nav">';
 if(n>1)h+='<button class="btn outline np-big" data-act="np-step" data-id="'+(n-1)+'">← Back</button>';
 h+='<span class="spacer"></span><span class="muted">Step '+n+' of 7</span><span class="spacer"></span>';
 if(n<7)h+='<button class="btn np-big" data-act="np-step" data-id="'+(n+1)+'">Continue →</button>';
 return h+"</div>";
}
function npSection(n,title,sub,body){
 return '<section class="np-step'+(npStep===n?" on":"")+'" data-step="'+n+'"><h4>'+n+". "+title+'</h4><p class="np-sub">'+sub+"</p>"+body+npStepNav(n)+"</section>";
}
function npField(id,label,def,type,ph){return field(id,label,npVal(id,def),type,ph)}
function npManualAttr(id){return npDraft&&npDraft.manual&&npDraft.manual[id]?' data-manual="1"':""}

function newProductForm(){
 var cats=arr(S.categories).map(function(c){return c.name});
 if(!cats.length)cats=["Engagement Rings"];
 var settings=arr(S.settings).map(function(s){return str(s.name||s)});
 if(!settings.length)settings=["Classic Solitaire","Halo","Hidden Halo","Trilogy","Pave Band","Bezel"];
 var shapes=arr(S.shapes).length?S.shapes:["Round","Oval","Emerald","Cushion","Pear","Princess"];
 var certs=["No Certificate","DETARA Assurance Certificate (Softcopy)","GIA","IGI","Both (DETARA Assurance + GIA/IGI)"];
 var curCat=npVal("np-category",cats.indexOf("Engagement Rings")>-1?"Engagement Rings":cats[0]);
 var curSetting=npVal("np-setting","Classic Solitaire");
 var curShape=npVal("np-shape","Round");
 var curCert=npVal("np-certificate","DETARA Assurance Certificate (Softcopy)");
 var metalsSel=npDraft&&npDraft.metals?npDraft.metals:ALL_METALS_UI.slice(0,7);
 var h='<div class="card np-card" id="newProductCard">'
  +'<div class="np-head"><h3>Add Product — Detailed Listing</h3><p>Ek step, ek screen. Selection se title, description aur price apne aap banega.</p></div>'
  +'<div class="np-steps">'+NP_STEPS.map(function(t,i){
     return '<button type="button" class="np-pill'+(npStep===i+1?" on":npStep>i+1?" done":"")+'" data-act="np-step" data-id="'+(i+1)+'"><i>'+(i+1)+"</i>"+t+"</button>"}).join("")+"</div>"
  +'<div class="np-progress"><i id="np-progress-bar" style="width:'+Math.round(npStep/7*100)+'%"></i></div>';

 h+=npSection(1,"Category","Product kis category mein jayega — bade button se chuno.",
   '<div class="np-label">Category</div>'+npChoices("category",cats,curCat)
   +'<div style="display:none"><select id="np-category" data-change="np-auto">'+opts(cats,curCat)+"</select></div>"
   +'<div class="np-label">Collection & Tags</div><div class="formgrid">'
   +npField("np-collection","Collection (duplicate title ho toh yahi naam alag rakho)","Core")
   +npField("np-tags","Tags (comma separated)","","text","solitaire, proposal, lab")
   +"</div>");

 h+=npSection(2,"Design Selection","Setting aur diamond shape chuno.",
   '<div class="np-label">Setting</div>'+npChoices("setting",settings,curSetting)
   +'<div style="display:none"><select id="np-setting" data-change="np-auto">'+opts(settings,curSetting)+"</select></div>"
   +'<div class="np-label">Centre Shape</div>'+npChoices("shape",shapes,curShape)
   +'<div style="display:none"><select id="np-shape" data-change="np-auto">'+opts(shapes,curShape)+"</select></div>"
   +'<div class="np-label">Design Details</div><div class="formgrid">'
   +'<div class="field"><label>Pricing Mode</label><select id="np-mode" data-change="np-auto">'+opts(["Centre Diamond","Multi-Stone","Plain Metal","Personalised"],npVal("np-mode","Centre Diamond"))+"</select></div>"
   +'<div class="field"><label>Engraving Option</label><select id="np-engraving">'+opts(["Yes","No"],npVal("np-engraving","Yes"))+"</select></div>"
   +npField("np-ringSizes","Ring Sizes","US 4 / UK H, US 5 / UK J, US 6 / UK L, US 7 / UK N, US 8 / UK P, US 9 / UK R, US 10 / UK T")
   +npField("np-personalisation","BENAVI Personalisation (if relevant)","","text","Name / date engraving")
   +npField("np-personalisationFields","Personalisation Fields","","text","Name, Date, Birthstone")
   +"</div>");

 h+=npSection(3,"Metal","Jo metal options dene hain tick karo — price rate card se apne aap.",
   '<div class="formgrid">'+metalCheckboxes("np",metalsSel)
   +npField("np-weight","Base Weight (g, size 5)","3.2","number")
   +npField("np-melee","Melee Count","0","number")
   +npField("np-meleeMm","Melee Size (mm)","0","number")
   +"</div>");

 h+=npSection(4,"Diamond & Certificate","Diamond quality aur certificate chuno.",
   '<div class="np-label">Certificate</div>'+npChoices("certificate",certs,curCert)
   +'<div style="display:none"><select id="np-certificate" data-change="np-auto">'+opts(certs,curCert)+"</select></div>"
   +'<div class="np-label">Diamond Details</div><div class="formgrid">'
   +npField("np-origins","Origins","Natural, Lab-Grown")
   +npField("np-carats","Carat Steps","0.25, 0.50, 0.70, 1.00, 1.50, 2.00")
   +npField("np-qualityColour","Diamond Colour","D-G")
   +npField("np-clarity","Clarity","VVS")
   +npField("np-cut","Cut","Excellent")
   +"</div>");

 h+=npSection(5,"Photo & Video","Pehli photo primary hogi. Video URL bhi chalega.",
   mediaBox('np',pendingImages,pendingVideos,'np'));

 h+=npSection(6,"Title & Description","Selection se auto bana hai — preview dekho, chaaho toh badlo. Duplicate title save nahi hoga.",
   '<div id="np-dup-warning" class="np-ok">✓ Title and slug check…</div>'
   +'<div class="np-preview"><div class="np-brand">DETARA · Preview</div>'
   +'<h5 id="np-prev-title">Your product title</h5>'
   +'<div class="np-slug" id="np-prev-slug">detara.store/products/your-product</div>'
   +'<p class="np-desc" id="np-prev-desc"></p>'
   +'<div class="np-chips" id="np-prev-chips"></div>'
   +'<p class="muted small" style="margin:14px 0 0">SEO Title: <span id="np-prev-seo"></span></p></div>'
   +'<div class="formgrid">'
   +'<div class="field"><label>Title / Product Name (auto from selection, edit if needed)</label><input id="np-name" type="text" data-auto="'+esc(npDraft?npDraft.nameAuto||"":"")+'" value="'+esc(npVal("np-name",""))+'" placeholder="Auto — e.g. Round Classic Solitaire Diamond Engagement Ring"></div>'
   +'<div class="field"><label>Slug (auto)</label><input id="np-slug" type="text"'+npManualAttr("np-slug")+' value="'+esc(npVal("np-slug",""))+'"></div>'
   +'<div class="field"><label>Short Description (auto)</label><input id="np-shortDesc" type="text"'+npManualAttr("np-shortDesc")+' value="'+esc(npVal("np-shortDesc",""))+'"></div>'
   +'<div class="field"><label>Full Description (auto, edit if needed)</label><input id="np-desc" type="text"'+npManualAttr("np-desc")+' value="'+esc(npVal("np-desc",""))+'" placeholder="Auto from selection…"></div>'
   +'<div class="field"><label>SEO Title (auto)</label><input id="np-seoTitle" type="text"'+npManualAttr("np-seoTitle")+' value="'+esc(npVal("np-seoTitle",""))+'"></div>'
   +'<div class="field"><label>SEO Meta Description (auto)</label><input id="np-seoDesc" type="text"'+npManualAttr("np-seoDesc")+' value="'+esc(npVal("np-seoDesc",""))+'"></div>'
   +"</div>"
   +'<div class="btnrow" style="margin-top:12px"><button class="btn outline" data-act="np-seo-auto">↻ Regenerate Title / Description / SEO</button>'
   +'<span class="muted small">Sab title ek hi pattern mein banega. Single metal title mein nahi aayega jab multiple metals selected hon.</span></div>');

 h+='<section class="np-step'+(npStep===7?" on":"")+'" data-step="7"><h4>7. Price & Save</h4>'
   +'<p class="np-sub">Price rate card se auto hai. Sab theek ho toh bada Save button dabao.</p>'
   +'<div id="np-dup-warning7" class="np-ok">✓ Title and slug check…</div>'
   +'<div class="np-pricebox" id="np-price-summary">Price loading…</div>'
   +'<div class="np-summary" id="np-summary"></div>'
   +'<div class="formgrid">'
   +'<div class="field"><label>Status</label><select id="np-status">'+opts(["Draft","Live"],npVal("np-status","Draft"))+"</select></div>"
   +'<div class="field"><label>Featured</label><select id="np-featured">'+opts(["No","Yes"],npVal("np-featured","No"))+"</select></div>"
   +npField("np-comparePrice","Compare Price £ (optional)","","number")
   +npField("np-stock","Stock / Blanks","0","number")
   +npField("np-countries","Country Availability","UK, Norway")
   +npField("np-deliveryDays","Delivery Days","28","number")
   +npField("np-warranty","Warranty","2 years")
   +npField("np-returnsNote","Returns Note","Personalised items are final sale unless faulty.")
   +"</div>"
   +'<div class="np-nav" style="padding:18px 0 16px"><button class="btn outline np-big" data-act="np-step" data-id="6">← Back</button>'
   +'<span class="spacer"></span><span class="muted">From-price aur margin rate card se auto.</span><span class="spacer"></span>'
   +'<button class="btn np-big" data-act="create-product">✓ Save Product (auto SKU)</button></div></section>';

 h+="</div>";
 setTimeout(function(){if(document.getElementById("np-name"))refreshNpSeo(false)},0);
 return h;
}
function bulkCard(){
 return '<div class="card" id="bulkCard"><h3>Bulk Upload — CSV</h3><div class="formgrid">'
 +'<div class="field"><label>Import Type</label><select id="bulk-kind">'+opts(["products","customers","orders"],"products")+'</select></div>'
 +'<div class="field grow"><label>CSV File</label><input id="bulk-file" type="file" accept=".csv,text/csv" data-change="bulk-file"></div></div>'
 +'<div class="field"><label>Or Paste CSV (for mobile)</label><textarea id="bulk-csv" rows="6" style="width:100%" placeholder="name,category,setting,shape,baseWeight,status,imageUrl&#10;Oval Halo Ring,Engagement Rings,Hidden Halo,Oval,3.6,Draft,https://…"></textarea></div>'
 +'<div class="btnrow"><button class="btn outline" data-act="bulk-template">⬇ Download Template</button>'
 +'<button class="btn outline" data-act="bulk-preview">Preview Rows</button>'
 +'<button class="btn" data-act="bulk-import">Import & Save</button></div>'
 +'<div id="bulk-preview">'+(bulkPreview.length?tbl(["#","Preview"],bulkPreview.map(function(r,i){return "<tr><td>"+(i+1)+"</td><td>"+esc(r)+"</td></tr>"}).join("")):"")+'</div>'
 +'<p class="muted">Products columns: name, sku, category, collection, setting, shape, pricingMode, metals, origins, caratSteps, baseWeight, melee, meleeMm, status, imageUrl, tags, countries, deliveryDays. Customers: name,email,phone,country,city. Orders: setting,shape,origin,carat,metal,size,paid.</p></div>';
}
function parseCsvPreview(text){
 var lines=String(text||"").trim().split(/\\r?\\n/).filter(Boolean);if(lines.length<2)return[];
 return lines.slice(1,11).map(function(l){return l.slice(0,180)});
}
async function bulkImport(){if(!roleGuard('products'))return;
 var kind=document.getElementById("bulk-kind").value;
 var csv=document.getElementById("bulk-csv").value;
 if(!csv.trim()){toast("Please select a CSV file or paste CSV data.");return}
 try{var res=await api("/api/import","POST",{kind:kind,csv:csv});
  if(res.state)applyState(res.state);showBulk=false;bulkPreview=[];render();
  toast("Bulk import done: "+res.created+" created"+(res.errors&&res.errors.length?", "+res.errors.length+" errors: "+res.errors[0]:"")+".");
 }catch(e){toast("Import error: "+e.message)}
}
async function exportKind(kind){
 try{var res=await api("/api/export","POST",{kind:kind});
  var blob=new Blob([res.csv],{type:"text/csv"});var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=res.filename||("detara-"+kind+".csv");
  document.body.appendChild(a);a.click();a.remove();toast(kind+" CSV downloaded.");
 }catch(e){toast("Export error: "+e.message)}
}
function createProduct(){if(!roleGuard('products'))return;
 var val=function(id){var e=document.getElementById(id);return e?e.value:""};
 refreshNpSeo(false);
 var npMetals=checkedMetals("np");
 if(!npMetals.length){toast("Select at least one metal.");return}
 if(!val("np-name").trim()){toast("Product name required.");return}
 var dupNow=npCurrentDup();
 if(dupNow){refreshNpSeo(false);npGoStep(6);toast("Duplicate "+dupNow.fields.join(" / ")+" — "+(dupNow.product.sku||dupNow.product.id)+" pehle se hai. Suggested naya naam Step 6 mein hai.",6500);return}
 var images=pendingImages.slice();var videos=pendingVideos.slice();
 var payload={name:val("np-name"),title:val("np-name"),slug:val("np-slug"),category:val("np-category"),collection:val("np-collection"),tags:val("np-tags"),
   setting:val("np-setting"),shape:val("np-shape"),pricingMode:val("np-mode"),metals:npMetals,purity:metalGroupsUi(npMetals).join(", "),colour:npMetals.map(function(m){return /Yellow/.test(m)?"Yellow":/White/.test(m)?"White":/Rose/.test(m)?"Rose":/Platinum/.test(m)?"Platinum":"Silver"}).filter(function(x,i,a){return a.indexOf(x)===i}).join(" / "),
   origins:val("np-origins"),caratSteps:val("np-carats"),qualityColour:val("np-qualityColour"),clarity:val("np-clarity"),cut:val("np-cut"),certificate:val("np-certificate"),
   baseWeight:num(val("np-weight")),melee:num(val("np-melee")),meleeMm:num(val("np-meleeMm")),ringSizes:val("np-ringSizes"),
   engravingOption:val("np-engraving")==="Yes",comparePrice:num(val("np-comparePrice")),stock:num(val("np-stock")),status:val("np-status"),
   featured:val("np-featured")==="Yes",countries:val("np-countries"),deliveryDays:num(val("np-deliveryDays")),warranty:val("np-warranty"),
   returnsNote:val("np-returnsNote"),personalisation:val("np-personalisation"),personalisationFields:val("np-personalisationFields"),
   shortDescription:val("np-shortDesc"),description:val("np-desc"),seoTitle:val("np-seoTitle"),seoDescription:val("np-seoDesc"),images:images,videos:videos};
 actChain=actChain.then(async function(){busy=true;toast("Saving product…");
  try{
   var res=await api("/api/products","POST",payload);
   if(res&&res.state)applyState(res.state);else await loadState();
   showNewProduct=false;pendingImages=[];pendingVideos=[];npStep=1;npDraft=null;npDupSuggestion=null;render();
   toast("✓ Product "+(res.product?res.product.sku:"")+" created — from "+money(res.product?res.product.fromPrice:0)+".");
  }catch(e){toast("Error: "+e.message)}
  busy=false});
 return actChain;
}
function productDrawerHtml(){
 var p=byId(S.products,drawerProductId);if(!p)return "";
 var carats=arr(p.caratSteps).length?p.caratSteps:[0];
 var origins=arr(p.origins).length?p.origins:["—"];
 var metals=arr(p.metals).length?p.metals:["18K White Gold"];
 var isRing=/Ring|Band|Bespoke/.test(str(p.category))||/ring|band/i.test(str(p.jewelleryType));
 var sizes=isRing?RING_SIZES:[[5,"—"]];
 var variantCount=carats.length*metals.length*origins.length*sizes.length;
 var h='<div class="dhead"><div>'+prodMotif(p)+'<h2>'+esc(p.name)+'</h2><div class="muted">'+esc(p.sku)+" · "+esc(p.category)+" · "+esc(p.jewelleryType)+"</div>"
  +'<div style="margin-top:8px">'+pill(p.status)+" "+pill(p.pricingMode)+' <span class="pill gold">from '+money(prodFrom(p))+"</span></div></div>"
  +'<button class="xbtn" data-act="close-drawer" aria-label="Close">✕</button></div>';
 h+='<div class="dbody">'+((arr(p.images).length||arr(p.videos).length)?'<h3>Product Gallery — '+arr(p.images).length+' photos · '+arr(p.videos).length+' videos</h3>':"")
  +(arr(p.images).length?'<img src="'+esc(p.images[0])+'" style="width:100%;max-height:340px;object-fit:cover;border-radius:16px;border:2px solid var(--gold)"><div class="btnrow" style="margin-top:8px">'
   +arr(p.images).map(function(u,i){return '<span class="imgthumb"><img src="'+esc(u)+'">'+(i===0?'<span class="prim">PRIMARY</span>':"")+'</span>'}).join("")+'</div>':"")
  +arr(p.videos).map(function(v){return '<div style="margin-top:10px">'+videoEmbed(v,300)+'<p class="muted">🎬 '+esc(str(v.name||"Product video"))+'</p></div>'}).join("")
  +'<p>'+esc(p.shortDescription||"")+'</p><p>'+esc(p.description||"")+"</p><div class='kv'>"
  +kv("Setting",esc(p.setting))+kv("Centre Shape",esc(p.shape))
  +kv("Metals",esc(metals.join(", ")))+kv("Origins",esc(origins.join(" / ")))
  +kv("Carat Steps",esc(carats.map(function(c){return fmtN(c,2)+"ct"}).join(", ")))
  +kv("Base Weight",fmtN(p.baseWeight,2)+"g (size 5)")
  +kv("Melee",num(p.melee)?num(p.melee)+" × "+fmtN(p.meleeMm,1)+"mm":"None")
  +kv("Variants",variantCount+" (carat × metal × origin × size)")
  +kv("Slug / Collection",esc((p.slug||"—")+" · "+(p.collection||"Core")))
  +kv("Quality",esc((p.qualityColour||"D-G")+" / "+(p.clarity||"VVS")+" / "+(p.cut||"Excellent")+" · "+(p.certificate||"IGI/GIA")))
  +kv("Countries / Delivery",esc(arr(p.countries).join(", ")||"UK, Norway")+" · "+esc(p.deliveryDays||28)+" days")
  +kv("Stock / Featured",esc(p.stock||0)+" · "+(p.featured?"Featured":"Standard"))
  +kv("Warranty / Returns",esc((p.warranty||"2 years")+" · "+(p.returnsNote||"")))
  +kv("Tags / SEO",esc(arr(p.tags).join(", "))+"<br>"+esc(p.seoTitle||""))
  +"</div>";
 h+='<div class="btnrow" style="margin:10px 0">'+(p.archived?"":'<button class="btn sm" data-act="product-toggle" data-id="'+esc(p.id)+'">'+(p.status==="Live"?"Move to Draft":"Make Live")+"</button>")+recordAdminButtons("product",p.id,"Product "+str(p.sku||p.id)+" — "+str(p.name),p.archived)+"</div>";
 h+='<div class="card"><h3>Edit Product — name, metals, SEO, weight, images</h3><div class="formgrid">'
  +'<div class="field"><label>Product Name</label><input id="ep-name" value="'+esc(p.name)+'"></div>'
  +'<div class="field"><label>Category</label><select id="ep-category" data-change="ep-auto">'+opts(arr(S.categories).map(function(c){return c.name}),p.category)+'</select></div>'
  +'<div class="field"><label>Collection</label><input id="ep-collection" value="'+esc(p.collection||"Core")+'"></div>'
  +'<div class="field"><label>Setting</label><input id="ep-setting" value="'+esc(p.setting)+'"></div>'
  +'<div class="field"><label>Centre Shape</label><select id="ep-shape" data-change="ep-auto">'+opts(arr(S.shapes).length?S.shapes:["Round","Oval","Emerald","Cushion","Pear","Princess"],p.shape)+'</select></div>'
  +metalCheckboxes("ep",metals)
  +'<div class="field" style="grid-column:1/-1"><label>SEO — auto from selection (edit any field, or regenerate)</label>'
  +'<div class="btnrow"><button class="btn outline sm" data-act="ep-seo-auto" data-id="'+esc(p.id)+'">↻ Regenerate SEO Title / Meta / Slug</button>'
  +'<span class="muted small">Single metal never appears in the title when multiple metals are selected.</span></div></div>'
  +'<div class="field"><label>SEO Title</label><input id="ep-seoTitle" value="'+esc(p.seoTitle||"")+'"></div>'
  +'<div class="field"><label>SEO Meta Description</label><input id="ep-seoDesc" value="'+esc(p.seoDescription||"")+'"></div>'
  +'<div class="field"><label>Slug</label><input id="ep-slug" value="'+esc(p.slug||"")+'"></div>'
  +'<div class="field"><label>Certificate</label><select id="ep-certificate" data-change="ep-auto">'
  +opts(["No Certificate","DETARA Assurance Certificate (Softcopy)","GIA","IGI","Both (DETARA Assurance + GIA/IGI)"],p.certificate||"DETARA Assurance Certificate (Softcopy)")+'</select></div>'
  +'<div class="field"><label>Base Weight (g)</label><input id="ep-weight" type="number" step="0.1" value="'+num(p.baseWeight)+'"></div>'
  +'<div class="field"><label>Melee Count</label><input id="ep-melee" type="number" value="'+num(p.melee)+'"></div>'
  +'<div class="field"><label>Melee Size (mm)</label><input id="ep-meleeMm" type="number" step="0.1" value="'+num(p.meleeMm)+'"></div>'
  +'<div style="grid-column:1/-1">'+mediaBox('ep',arr(p.images).concat(pendingImages),arr(p.videos).concat(pendingVideos),p.id)+'</div>'
  +'<div class="field"><label>Stock</label><input id="ep-stock" type="number" value="'+num(p.stock)+'"></div>'
  +'<div class="field"><label>Compare Price £</label><input id="ep-compare" type="number" value="'+num(p.comparePrice)+'"></div>'
  +'<div class="field grow"><label>Description</label><input id="ep-desc" value="'+esc(p.description||"")+'"></div></div>'
  +'<button class="btn sm" data-act="product-update" data-id="'+esc(p.id)+'">Save & Recalculate Prices</button></div>';
 var bom=p.bom||{};
 h+='<div class="card"><h3>International Product Experience</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px">'
  +'<div class="card" style="text-align:center"><div style="font-size:34px">⟳</div><b>360° Product View</b><p class="muted small">'+(p.view360Url?"360 view added":"Placeholder — add 360 spin / video URL")+"</p></div>"
  +'<div class="card" style="text-align:center">'+(p.onHandImageUrl?'<img src="'+esc(p.onHandImageUrl)+'" style="width:100%;height:90px;object-fit:cover;border-radius:10px">':'<div style="font-size:34px">✋</div>')+'<b>On-Hand View</b><p class="muted small">'+(p.onHandImageUrl?"On-hand photo added":"Placeholder — add on-hand photo")+"</p></div>"
  +'<div class="card" style="text-align:center"><div style="font-size:34px">📏</div><b>Size Guide</b><p class="muted small">UK H–T · US 4–10 · free resize 60 days</p><button class="btn outline sm" data-act="nav" data-id="ringsize">Open Size Guide</button></div>'
  +'<div class="card" style="text-align:center"><div style="font-size:34px">🎥</div><b>Video Consultation</b><p class="muted small">Book a video call with a diamond expert</p><button class="btn outline sm" data-act="nav" data-id="consultations">Book Consultation</button></div></div>'
  +'<div class="btnrow">'+pill(p.certificateIncluded!==false?"✓ Certificate Included":"Certificate —")+pill(p.hallmarkIncluded!==false?"✓ Hallmark Included":"Hallmark —")+pill(p.giftPackAvailable!==false?"✓ Signature Gift Pack":"Gift Pack —")+pill(p.warrantyCardIncluded!==false?"✓ Warranty Card":"Warranty Card —")+"</div>"
  +(p.priceBreakupVisible!==false?'<h3 style="margin-top:14px">Transparent Price Breakup — customer view</h3><div class="kv">'
   +kv("Metal Value",money((p.bom||{}).sellingMetal)+" ("+fmtN(p.baseWeight,2)+"g base weight)")
   +kv("Diamond Value",money((p.bom||{}).sellingDiamond))
   +kv("Side Stones (Melee)",money((p.bom||{}).sellingMelee))
   +kv("Craftsmanship, Certificate, Hallmark & Service",money((p.bom||{}).sellingCraftsmanship))
   +kv("<b>One Final Price</b>","<b>"+money((p.bom||{}).sellingPrice)+"</b> · VAT included in backend, never shown separately")
   +"</div>":"")
  +'<div class="formgrid" style="margin-top:12px">'
  +'<div class="field grow"><label>360 View URL (placeholder until render ready)</label><input id="ep-360" value="'+esc(p.view360Url||"")+'" placeholder="https://…/360"></div>'
  +'<div class="field grow"><label>On-Hand Image URL</label><input id="ep-onhand" value="'+esc(p.onHandImageUrl||"")+'" placeholder="https://…/on-hand.jpg"></div></div>'
  +'<p class="muted small">Certificate, hallmark, gift pack and warranty card are included by default — dispatch checklist confirms each before shipping. BENAVI gift message is captured in BENAVI Process.</p></div>';
 h+='<div class="alert amber"><span>🔒</span><span><b>Product margin — admin only.</b> Vendor/staff/customer never see cost or margin.</span></div>';
 if(p.lowMargin)h+='<div class="alert red"><span>⚠</span><span><b>Margin alert:</b> gross margin '+esc(p.marginPct)+'% is below the 30% floor.</span></div>';
 h+='<div class="card"><h3>Product Margin & BOM (from-price variant)</h3><div class="kv" style="margin-bottom:12px">'
  +kv("Selling Price (from)",money(bom.sellingPrice))+kv("Total Cost",money(bom.totalCost))
  +kv("Gross Profit",'<span style="color:'+(p.lowMargin?"var(--red)":"var(--green)")+'">'+money(bom.grossProfit)+" ("+esc(bom.marginPct)+"%)</span>")
  +kv("Gross / Net / Fine Weight",fmtN(bom.grossWeight,2)+"g / "+fmtN(bom.netWeight,2)+"g / "+fmtN(bom.fineWeight,2)+"g")
  +kv("Findings",esc(str(bom.findings)))+kv("Consumables",esc(str(bom.consumables)))+"</div>"
  +tbl(["BOM / Cost Line","#GBP"],
   [["Diamond cost",bom.diamondCost],["Metal cost",bom.metalCost],["Melee cost",bom.meleeCost],
    ["Making",bom.making],["Packaging",bom.packaging],
    ["Setting per stone ("+money(bom.settingPerStone)+" × "+num(p.melee)+")",bom.settingTotal],
    ["Rhodium",bom.rhodium],["Engraving",bom.engraving],["CAD revision",bom.cadRevision],
    ["TOTAL COST",bom.totalCost],["GROSS PROFIT ("+esc(bom.marginPct)+"%)",bom.grossProfit]]
   .map(function(r){return "<tr><td>"+esc(r[0])+'</td><td class="num">'+money(r[1])+"</td></tr>"}).join(""))
  +'<p class="muted">BOM lines for setting/rhodium/engraving/CAD are shown for control; total cost = diamond + metal + melee + making + packaging.</p></div>';
 if(isRing){
  h+="<h3>Size-weight table</h3>"+tbl(["Size US","Size UK","#Extra Weight","#Total Weight"],
   RING_SIZES.map(function(s){var pr=prodPrice(p,0,origins[0],metals[0],s[0]);
    return "<tr><td>"+s[0]+"</td><td>"+s[1]+'</td><td class="num">+'+fmtN(pr.extra,2)+'g</td><td class="num">'+fmtN(pr.weight,2)+"g</td></tr>"}).join(""));
 }
 h+="<h3>Variant price matrix (sample)</h3><p class='muted'>"+esc(metals.join(", "))+" · sizes US 5 / 7 / 10. Custom 6ct+ = Request a Quote. Missing variant = Price on request — never another variant's price.</p>";
 var mrows=[];
 carats.forEach(function(c){origins.forEach(function(o){
  var cells=[5,7,10].map(function(sz){var pr=prodPrice(p,c,o,metals[0],sz);
   return '<td class="num">'+money(pr.total)+'<br><span class="muted">'+fmtN(pr.weight,2)+"g</span></td>"}).join("");
  mrows.push("<tr><td>"+(c?fmtN(c,2)+"ct":"—")+"</td><td>"+esc(o)+"</td>"+cells+"</tr>");
 })});
 h+=tbl(["Carat","Origin","#Size 5 (J)","#Size 7 (N)","#Size 10 (T)"],mrows.join(""));
 var sample=[];
 carats.slice(0,2).forEach(function(c){metals.forEach(function(m){[7].forEach(function(sz){
  var o=origins[origins.length-1],pr=prodPrice(p,c,o,m,sz);
  sample.push("<tr><td>"+esc(p.sku)+"-"+fmtN(c,2)+"-"+esc(m.replace(/[^A-Z0-9]/gi,""))+"-"+sz+"</td><td>"+fmtN(c,2)+"ct "+esc(o)+"</td><td>"+esc(m)+"</td><td>US "+sz+'</td><td class="num">'+fmtN(pr.weight,2)+'g</td><td class="num">'+money(pr.total)+"</td></tr>");
 })})});
 h+="<h3>Variant generator</h3><p class='muted'>"+variantCount+" variants generated from carat × metal × origin × size. Sample rows:</p>"
  +tbl(["Variant SKU","Diamond","Metal","Size","#Weight","#Price"],sample.join(""));
 h+='<p class="muted">Formula: (base weight + size extra) × metal £/g + carat × diamond rate + melee. Margin inside rate card; Norway VAT backend-only.</p></div>';
 return h;
}
function daysLeft(d){if(!d)return null;var t=new Date(todayStr()+"T00:00:00Z"),x=new Date(String(d).slice(0,10)+"T00:00:00Z");return Math.round((x-t)/86400000)}
function ordLink(id){return '<a href="#" data-act="open-order" data-id="'+esc(id)+'">'+esc(id)+"</a>"}
var certQ="";
function vCertificates(){
 var all=arr(S.certificates);
 var q=low(certQ);
 var list=q?all.filter(function(c){return low([c.lab,c.certNo,c.orderId,c.customerName,c.stoneSerial,c.shape,c.colour,c.clarity].join(" ")).indexOf(q)>=0}):all;
 var mism=list.filter(function(c){return c.mismatch});
 var h=pageHead("Certificates","Optional GIA / IGI lab certificates · DETARA Assurance Certificate softcopy always issued · no dispatch block without lab number");
 h+='<div class="kpis">'+kpi("Certificates",list.length,"linked to orders","gold")
  +kpi("Verified",list.filter(function(c){return c.verifyStatus==="Verified"}).length,"lab registry check","green")
  +kpi("Issued to Customer",list.filter(function(c){return c.sentToCustomer}).length,"PDF sent")
  +kpi("Claim Mismatches",mism.length,mism.length?"D–G / VVS claim risk":"all match claim",mism.length?"red":"green")+"</div>";
 mism.forEach(function(c){h+='<div class="alert red"><span>⚠</span><span><b>'+esc(c.certNo)+"</b> "+esc(c.mismatchNote)+" Order "+ordLink(c.orderId)+"</span></div>"});
 h+='<div class="toolbar"><div class="field grow"><label>Search Certificate Vault</label><input id="certSearch" type="search" placeholder="GIA / IGI number, stone serial, order, customer…" value="'+esc(certQ)+'"></div></div>';
 h+=tbl(["Certificate","Order / Customer","Stone","Quality","Verify","Status",""],
  list.map(function(c){return "<tr><td><span class='strong'>"+esc(c.lab)+" "+esc(c.certNo)+"</span><br><span class='muted'>"+esc(c.id)+"</span></td>"
   +"<td>"+ordLink(c.orderId)+"<br><span class='muted'>"+esc(c.customerName)+"</span></td>"
   +"<td>"+fmtN(c.carat,2)+"ct "+esc(c.shape)+"<br><span class='muted'>"+esc(c.origin)+(c.stoneSerial?" · serial "+esc(c.stoneSerial):" · no stone linked")+"</span></td>"
   +"<td>"+esc(c.colour)+" / "+esc(c.clarity)+"<br><span class='muted'>Cut "+esc(c.cut)+"</span>"+(c.mismatch?" "+pill("Mismatch"):"")+"</td>"
   +"<td>"+pill(c.verifyStatus)+'<br><a href="#" data-act="cert-verify" data-id="'+esc(c.id)+'">Verify with '+esc(c.lab)+" ↗</a></td>"
   +"<td>"+pill(c.status)+"</td>"
   +'<td><button class="btn sm" data-act="cert-send" data-id="'+esc(c.id)+'"'+(c.sentToCustomer?" disabled":"")+">"+(c.sentToCustomer?"Sent ✓":"Send to Customer")+"</button></td></tr>"}).join(""),
  "No certificates yet.");
 h+='<div class="card"><h3>Insurance Valuation Certificate</h3><div class="formgrid">'
  +'<div class="field"><label>Order</label><select id="ins-order">'+arr(S.orders).map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.id)+" — "+esc(str(x.customer||x.customerName))+" · "+money(x.price)+"</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Replacement Value (£, blank = price +10%)</label><input id="ins-value" type="number" min="0" placeholder="Auto"></div>'
  +'</div><div class="btnrow" style="margin-top:10px"><button class="btn" data-act="insurance-valuation">Issue Valuation</button></div>'
  +arr(S.orders).filter(function(x){return x.insurance}).map(function(x){return '<p class="small" style="margin:6px 0"><b>'+esc(str(x.insurance.certNo))+"</b> · "+esc(x.id)+" · "+money(x.insurance.value)+" · "+esc(fmtDate(x.insurance.date))+"</p>"}).join("")+"</div>";
 h+='<p class="muted">GIA/IGI certificate is optional. If the client does not request it, leave the number blank — production and dispatch continue, and the DETARA Assurance Certificate softcopy PDF/share link is still issued. Hardcopy print is optional. If a lab certificate is supplied, check it against the D–G / VVS claim.</p>';
 return h}
function vHallmarking(){
 var list=arr(S.hallmarks);
 var pending=list.filter(function(x){return x.required&&x.status!=="Hallmarked"});
 var h=pageHead("Hallmarking","UK assay hallmarks · dispatch is blocked while a required hallmark is pending");
 h+='<div class="kpis">'+kpi("Items",list.length,"","gold")
  +kpi("Hallmarked",list.filter(function(x){return x.status==="Hallmarked"}).length,"ready to dispatch","green")
  +kpi("Pending / Rejected",pending.length,pending.length?"dispatch blocked":"clear",pending.length?"red":"green")
  +kpi("Not Required",list.filter(function(x){return !x.required}).length,"under threshold")+"</div>";
 h+='<div class="alert blue"><span>ℹ</span><span><b>UK rule:</b> silver items weighing <b>7.78g or over</b> described as silver must carry a UK Assay Office or recognised Convention hallmark. Gold and platinum items need hallmarking before UK sale. An Indian BIS mark is not a substitute.</span></div>';
 h+=tbl(["Item","Order","Metal / Purity","#Weight","Assay Office","Sponsor","Status",""],
  list.map(function(x){return "<tr><td><span class='strong'>"+esc(x.item)+"</span><br><span class='muted'>"+esc(x.id)+(x.required?" · required":" · not required")+"</span></td>"
   +"<td>"+ordLink(x.orderId)+"</td><td>"+esc(x.metal)+"<br><span class='muted'>"+esc(x.purity)+"</span></td>"
   +'<td class="num">'+fmtN(x.weight,2)+"g</td><td>"+esc(x.assayOffice)+"<br><span class='muted'>due "+esc(fmtDate(x.dueDate))+"</span></td>"
   +"<td>"+esc(x.sponsorMark)+"</td><td>"+pill(x.status)+"</td>"
   +'<td><button class="btn outline sm" data-act="hallmark-next" data-id="'+esc(x.id)+'"'+(x.status==="Hallmarked"||x.status==="Not Required"?" disabled":"")+">"+(x.status==="Rejected"?"Resend to Assay":"Mark Hallmarked")+"</button></td></tr>"}).join(""),
  "No hallmarking records yet.");
 return h}
function vDiamondInventory(){
 var stones=arr(S.diamondInventory),parcels=arr(S.meleeParcels);
 var avail=stones.filter(function(x){return x.status==="Available"});
 var low=parcels.filter(function(x){return x.lowStock||num(x.weightCt)<num(x.reorderCt)});
 var h=pageHead("Diamond Inventory","Certified stones by serial · melee parcels by mm / weight · allocate to orders");
 h+='<div class="kpis">'+kpi("Certified Stones",stones.length,"serial tracked","gold")
  +kpi("Available",avail.length,fmtN(sum(avail,function(x){return x.carat}),2)+"ct in safe","green")
  +kpi("Allocated",stones.filter(function(x){return x.status==="Allocated"}).length,"with setter / orders")
  +kpi("Melee Parcels",parcels.length,low.length+" low stock",low.length?"red":"green")+"</div>";
 low.forEach(function(m){h+='<div class="alert red"><span>⚠</span><span>Low melee stock: <b>'+esc(m.origin)+" "+fmtN(m.sizeMm,1)+"mm</b> — "+fmtN(m.weightCt,1)+"ct left, reorder level "+fmtN(m.reorderCt,1)+"ct.</span></div>"});
 h+="<h2 style='margin:14px 0 10px'>Certified Stones</h2>";
 h+=tbl(["Serial","Stone","Quality","Certificate","#Cost","Status","Allocated To",""],
  stones.map(function(x){return "<tr><td><span class='strong'>"+esc(x.serial)+"</span><br><span class='muted'>"+esc(x.id)+" · "+esc(x.location)+"</span></td>"
   +"<td>"+fmtN(x.carat,2)+"ct "+esc(x.shape)+"<br><span class='muted'>"+esc(x.origin)+"</span></td>"
   +"<td>"+esc(x.colour)+" / "+esc(x.clarity)+"<br><span class='muted'>Cut "+esc(x.cut)+"</span></td>"
   +"<td>"+esc(x.lab)+" "+esc(x.certNo)+'</td><td class="num">'+money(x.cost)+"</td><td>"+pill(x.status)+"</td>"
   +"<td>"+(x.allocatedOrderId?ordLink(x.allocatedOrderId):"—")+"</td>"
   +'<td>'+(x.status==="Available"?'<button class="btn sm" data-act="stone-allocate" data-id="'+esc(x.id)+'">Allocate to Order</button>':"")+"</td></tr>"}).join(""),
  "No stones in inventory.");
 var availStones=stones.filter(function(x){return x.status==="Available"});
 h+='<div class="card"><h3>Stone Pair Matching — Earrings / Side Stones</h3><p class="muted">Pair must match shape, colour and clarity, carat within 0.02ct.</p><div class="formgrid">'
  +'<div class="field"><label>Stone 1</label><select id="pair-a">'+availStones.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(str(x.serial))+" · "+fmtN(x.carat,2)+"ct "+esc(str(x.shape))+" "+esc(str(x.colour))+"/"+esc(str(x.clarity))+"</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Stone 2</label><select id="pair-b">'+availStones.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(str(x.serial))+" · "+fmtN(x.carat,2)+"ct "+esc(str(x.shape))+" "+esc(str(x.colour))+"/"+esc(str(x.clarity))+"</option>"}).join("")+"</select></div>"
  +'</div><div class="btnrow" style="margin-top:10px"><button class="btn" data-act="stone-pair">Match Pair</button></div></div>';
 h+="<h2 style='margin:14px 0 10px'>Loose Stone Stock — Melee Parcels</h2>";
 h+='<div class="card"><h3>Add Loose Stone Parcel</h3><div class="formgrid">'
  +'<div class="field"><label>Origin</label><select id="ls-origin">'+opts(["Lab-Grown","Natural"],"Lab-Grown")+"</select></div>"
  +'<div class="field"><label>Shape</label><select id="ls-shape">'+opts(["Round","Oval","Emerald","Princess","Marquise","Pear","Cushion"],"Round")+"</select></div>"
  +'<div class="field"><label>Size (mm)</label><input id="ls-mm" type="number" step="0.1" value="1.3"></div>'
  +'<div class="field"><label>Weight (ct)</label><input id="ls-ct" type="number" step="0.1" value="5"></div>'
  +'<div class="field"><label>Stones (pcs)</label><input id="ls-pcs" type="number" value="0"></div>'
  +'<div class="field"><label>Reorder Level (ct)</label><input id="ls-reorder" type="number" step="0.1" value="1"></div>'
  +'</div><div class="btnrow" style="margin-top:10px"><button class="btn" data-act="loose-stone-add">Add Parcel</button>'
  +'<span class="muted">Total loose stock: <b>'+fmtN(sum(parcels,function(m){return num(m.weightCt)}),1)+' ct</b> in '+parcels.length+" parcels</span></div></div>";
 h+=tbl(["Parcel","Origin","#Size","#Weight","#Stones","#Reorder Level","Location","Status","Adjust"],
  parcels.map(function(m){var isLow=m.lowStock||num(m.weightCt)<num(m.reorderCt);
   return "<tr><td><span class='strong'>"+esc(m.id)+"</span></td><td>"+esc(m.origin)+'</td><td class="num">'+fmtN(m.sizeMm,1)+'mm</td><td class="num">'+fmtN(m.weightCt,1)+'ct</td><td class="num">'+fmtN(m.stones)+'</td><td class="num">'+fmtN(m.reorderCt,1)+"ct</td><td>"+esc(m.location)+"</td><td>"+pill(isLow?"Low Stock":"In Stock")+'</td><td><button class="btn outline sm" data-act="loose-stone-adjust" data-id="'+esc(m.id)+'">Use / Add ct</button></td></tr>'}).join(""),
  "No melee parcels.");
 return h}
function metalBalances(){
 var bal={};
 arr(S.metalLedger).forEach(function(e){bal[e.metal]=(bal[e.metal]||0)+num(e.gramsIn)-num(e.gramsOut)});
 return bal}
function vMetalAccount(){
 var rates=S.metalLiveRates||{},bal=metalBalances();
 var h=pageHead("Metal Account","Gram-to-gram metal ledger · vendor issue/return · casting loss · reconciliation");
 h+='<div class="kpis">'+Object.keys(bal).map(function(m){
   return kpi(m,fmtN(bal[m],1)+"g","≈ "+money(bal[m]*num(rates[m]))+" at live rate","gold")}).join("")+"</div>";
 h+='<div class="card"><h3>Live Metal Rates (£/gram, editable)</h3><div class="formgrid">'
  +Object.keys(rates).map(function(m){return '<div class="field"><label>'+esc(m)+'</label><input id="mr-'+esc(m.replace(/[^A-Za-z0-9]/g,""))+'" data-metal="'+esc(m)+'" type="number" step="0.01" min="0" value="'+num(rates[m])+'"></div>'}).join("")
  +'</div><div class="btnrow"><button class="btn" data-act="metal-rate-save">Save Live Rates</button>'
  +'<span class="muted">Balances revalue instantly. Rate-card selling prices stay in Settings.</span></div></div>';
 var kar={};
 arr(S.metalLedger).filter(function(e){return /karigar/i.test(str(e.type))}).forEach(function(e){
   var k=str(e.party||e.karigar)+" · "+str(e.orderId||"—");kar[k]=kar[k]||{given:0,returned:0,wastage:0};
   if(/given/i.test(e.type))kar[k].given+=num(e.gramsOut);
   else if(/returned/i.test(e.type))kar[k].returned+=num(e.gramsIn);
   else if(/wastage/i.test(e.type))kar[k].wastage+=num(e.wastageGrams||e.gramsOut);});
 var karKeys=Object.keys(kar);
 h+='<div class="card"><h3>Karigar Metal Account — Model B only</h3>'
  +'<p class="muted">Gold given to karigar, returned, and wastage — only where DETARA supplies metal on a Model B (split vendor) order. Model A all-in quote already includes metal + wastage, so no ledger there.</p>'
  +(karKeys.length?tbl(["Karigar · Order","#Given (g)","#Returned (g)","#Wastage (g)","#Still With Karigar (g)"],
     karKeys.map(function(k){var x=kar[k];var left=x.given-x.returned-x.wastage;
      return "<tr><td><span class='strong'>"+esc(k)+'</span></td><td class="num">'+fmtN(x.given,2)+'</td><td class="num">'+fmtN(x.returned,2)+'</td><td class="num">'+fmtN(x.wastage,2)+'</td><td class="num"><b>'+fmtN(left,2)+"</b></td></tr>"}).join(""),"")
   :'<p class="muted">No karigar entries yet.</p>')+"</div>";
 var modelB=arr(S.orders).filter(function(o){return o.routeModel==="B"&&o.detaraSuppliesMetal&&num(o.stage)<6});
 h+='<div class="card"><h3>Add Ledger Entry</h3><div class="formgrid">'
  +'<div class="field"><label>Metal</label><select id="me-metal">'+opts(Object.keys(rates).length?Object.keys(rates):["18K Gold","14K Gold","Platinum 950","925 Sterling Silver"],Object.keys(rates)[0]||"18K Gold")+"</select></div>"
  +'<div class="field"><label>Type</label><select id="me-type">'+opts(["Given to Karigar","Returned from Karigar","Karigar Wastage","Purchase","Issue to Vendor","Return from Vendor","Casting Loss","Consumed in Product","Reconciliation Adjustment"],"Given to Karigar")+"</select></div>"
  +'<div class="field"><label>Order (karigar entries: Model B only)</label><select id="me-order"><option value="">— no order —</option>'
   +modelB.map(function(o){return '<option value="'+esc(o.id)+'">'+esc(o.id)+" — "+esc(str(o.customer||o.customerName))+"</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Grams</label><input id="me-grams" type="number" step="0.01" min="0" value="0"></div>'
  +'<div class="field"><label>Grams In (other types)</label><input id="me-in" type="number" step="0.1" min="0" value="0"></div>'
  +'<div class="field"><label>Grams Out (other types)</label><input id="me-out" type="number" step="0.1" min="0" value="0"></div>'
  +'<div class="field"><label>Karigar / Party</label><input id="me-party" type="text" value="" placeholder="Karigar name"></div>'
  +'</div><div class="btnrow"><button class="btn" data-act="metal-entry-add">Add Entry</button></div></div>';
 var variance=sum(arr(S.metalLedger).filter(function(e){return /adjustment|loss/i.test(e.type)}),function(e){return e.gramsOut});
 h+='<p class="muted">Casting loss + reconciliation variance recorded so far: <b>'+fmtN(variance,1)+'g</b>. Loss within tolerance is auto-accepted; excess raises a non-conformance and is deducted from the vendor invoice.</p>';
 h+=tbl(["Date","Metal","Type","Party","Order","#In (g)","#Out (g)","Note"],
  arr(S.metalLedger).map(function(e){return "<tr><td>"+esc(fmtDate(e.date))+"</td><td>"+esc(e.metal)+"</td><td>"+pill(e.type)+"</td><td>"+esc(e.party)+"</td><td>"+(e.orderId?ordLink(e.orderId):"—")+'</td><td class="num">'+(num(e.gramsIn)?fmtN(e.gramsIn,1):"—")+'</td><td class="num">'+(num(e.gramsOut)?fmtN(e.gramsOut,1):"—")+"</td><td>"+esc(e.note)+"</td></tr>"}).join(""),
  "No metal ledger entries.");
 return h}
function vAfterSales(){
 var list=arr(S.afterSales);
 var h=pageHead("After-Sales","Repair · resizing · warranty tickets with eligibility and customer updates");
 h+='<div class="kpis">'+kpi("Open Tickets",list.filter(function(x){return x.status!=="Closed"}).length,"","gold")
  +kpi("Free Under Warranty",list.filter(function(x){return num(x.cost)===0}).length,"2-year warranty","green")
  +kpi("Chargeable",list.filter(function(x){return num(x.cost)>0}).length,money(sum(list,function(x){return x.cost}))+" quoted")
  +kpi("Resizing",list.filter(function(x){return x.type==="Resizing"}).length,"free first resize 60 days")+"</div>";
 h+=tbl(["Ticket","Order / Customer","Type","Issue","#Cost","Status","Due",""],
  list.map(function(x){return "<tr><td><span class='strong'>"+esc(x.id)+"</span><br><span class='muted'>opened "+esc(fmtDate(x.opened))+"</span></td>"
   +"<td>"+ordLink(x.orderId)+"<br><span class='muted'>"+esc(x.customerName)+"</span></td>"
   +"<td>"+pill(x.type)+(x.freeResizeEligible===true?"<br>"+pill("Free Resize"):x.freeResizeEligible===false?"<br>"+pill("Chargeable"):"")+"</td>"
   +"<td>"+esc(x.issue)+"<br><span class='muted'>"+esc(x.commsNote)+" Warranty "+esc(x.warrantyYears)+" years.</span></td>"
   +'<td class="num">'+(num(x.cost)?money(x.cost):"Free")+"</td><td>"+pill(x.status)+"</td><td>"+esc(fmtDate(x.due))+"</td>"
   +'<td><button class="btn outline sm" data-act="aftersales-next" data-id="'+esc(x.id)+'"'+(x.status==="Closed"?" disabled":"")+">Next Status →</button></td></tr>"}).join(""),
  "No after-sales tickets.");
 h+='<div class="card"><h3>Resizing History + Warranty</h3><p class="muted">First resize free within 60 days, 2-year warranty on manufacturing. Every resize is recorded on the order.</p><div class="formgrid">'
  +'<div class="field"><label>Order</label><select id="rz-order">'+arr(S.orders).map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.id)+" — US "+esc(str(x.size))+"</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>New Size (US)</label><input id="rz-to" type="number" step="0.5" min="3" max="13" value="7"></div>'
  +'</div><div class="btnrow" style="margin-top:10px"><button class="btn" data-act="resize-record">Record Resize</button></div>'
  +arr(S.orders).filter(function(x){return arr(x.resizeHistory).length}).map(function(x){return '<p class="small" style="margin:6px 0"><b>'+esc(x.id)+"</b> · "+arr(x.resizeHistory).map(function(r){return "US "+esc(str(r.fromSize))+" → US "+esc(str(r.toSize))+" ("+esc(fmtDate(r.date))+(r.free?", free":"")+")"}).join(" · ")+"</p>"}).join("")+"</div>";
 return h}
function bbResalePanel(b,rates){
 var rate=num(rates[b.metal])||num(b.rateGbp);
 var suggested=Math.round(num(b.weight)*rate);
 var rank=function(v){return v.category==="Buyer"?0:v.category==="Refiner"?1:v.category==="Manufacturer"?2:3};
 var vends=activeList(S.vendors).slice().sort(function(x,y){return rank(x)-rank(y)||String(x.name).localeCompare(String(y.name))});
 return '<div style="min-width:260px;text-align:left"><b>Step 3: Resale / Melt</b>'
  +'<div class="field"><label>Mode</label><select id="bbv-mode-'+esc(b.id)+'">'+opts(["Resale","Melt"],"Resale")+"</select></div>"
  +'<div class="field"><label>Vendor (Buyer / Refiner / Manufacturer)</label><select id="bbv-vendor-'+esc(b.id)+'" data-change="bb-vendor" data-id="'+esc(b.id)+'">'
  +(vends.length?vends.map(function(v){return '<option value="'+esc(v.id)+'">'+esc(str(v.name))+" — "+esc(str(v.category||"Vendor"))+"</option>"}).join(""):'<option value="">No vendors yet — add new below</option>')
  +'<option value="__new__">+ Add new vendor…</option></select></div>'
  +'<div id="bbv-new-'+esc(b.id)+'" style="display:none"><div class="field"><label>New Vendor Name</label><input id="bbv-newname-'+esc(b.id)+'" placeholder="Vendor name"></div>'
  +'<div class="field"><label>New Vendor Type</label><select id="bbv-newcat-'+esc(b.id)+'">'+opts(["Buyer","Refiner","Manufacturer"],"Buyer")+"</select></div></div>"
  +'<div class="field"><label>Resale / Melt Value (£) — auto suggested</label><input id="bbv-value-'+esc(b.id)+'" type="number" min="0" value="'+suggested+'"></div>'
  +'<p class="muted">Auto: '+fmtN(b.weight,2)+"g × "+money(rate)+"/g = <b>"+money(suggested)+"</b> — edit the value if needed, otherwise confirm as suggested.</p>"
  +'<button class="btn sm" data-act="buyback-resale" data-id="'+esc(b.id)+'">Confirm Step 3</button></div>'}
function vReturns(){
 var list=arr(S.returns);
 var h=pageHead("Returns & Buyback","Personalised-item rule check · refund/replace decisions · buyback valuation");
 h+='<div class="kpis">'+kpi("Requests",list.length,"","gold")
  +kpi("Personalised",list.filter(function(x){return x.personalised}).length,"no change-of-mind return","red")
  +kpi("Refunds Approved",list.filter(function(x){return /refund approved/i.test(x.status)}).length,money(sum(list,function(x){return x.refundAmount||0})),"green")+"</div>";
 h+=list.length?list.map(returnCard).join(""):'<div class="card"><div class="empty">No return requests. Open any order and tap Return / Refund / Repair.</div></div>';
 h+='<div class="card"><h3>Walk-in Return / Repair — New Customer</h3><div class="formgrid">'
  +'<div class="field"><label>Customer</label><select id="retw-customer" data-change="inline-customer" data-prefix="retw"><option value="__new__">+ New Customer (create here)</option>'+activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(str(c.name))+"</option>"}).join("")+'</select></div>'
  +inlineCustomerFields("retw")
  +'<div class="field"><label>Type</label><select id="retw-type">'+opts(["Repair","Resize","Exchange","Refund"],"Repair")+'</select></div>'
  +'<div class="field"><label>Reason</label><select id="retw-reason">'+opts(["Manufacturing defect","Stone loose","Wrong ring size","Changed mind","Damaged in delivery"],"Manufacturing defect")+'</select></div>'
  +'<div class="field"><label>Detail (optional)</label><input id="retw-detail" placeholder="Item / issue detail"></div>'
  +'</div><div class="btnrow" style="margin-top:12px"><button class="btn" data-act="return-walkin-create">Create Walk-in Request</button></div></div>';
 var rates=S.metalLiveRates||{};
 h+='<div class="card"><h3>Old Gold Exchange / Buyback — Record Valuation</h3><div class="formgrid">'
  +'<div class="field"><label>Customer</label><select id="bb-customer" data-change="inline-customer" data-prefix="bb"><option value="__new__">+ New Customer (create here)</option>'+activeList(S.customers).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(str(c.name))+"</option>"}).join("")+"</select></div>"+inlineCustomerFields("bb")
  +'<div class="field"><label>Type</label><select id="bb-kind">'+opts(["Old Gold Exchange","Buyback"],"Old Gold Exchange")+"</select></div>"
  +'</div><p class="muted">Exchange = store credit issued + old gold into Metal Account. Buyback = paid to customer + gold into Metal Account. Assay and certificate/hallmark check before payment.</p>'
  +'<div class="btnrow"><button class="btn" data-act="buyback-record">Record Exchange / Buyback</button></div></div>';
 h+='<div class="card"><h3>Buyback Valuation Calculator</h3><div class="formgrid">'
  +'<div class="field"><label>Metal</label><select id="bb-metal" data-change="buyback">'+Object.keys(rates).map(function(m){return '<option value="'+esc(m)+'" data-rate="'+num(rates[m])+'">'+esc(m)+" (£"+fmtN(rates[m],2)+"/g)</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Metal Weight (g)</label><input id="bb-weight" type="number" step="0.1" min="0" value="4.0" data-change="buyback"></div>'
  +'<div class="field"><label>Metal Buyback %</label><input id="bb-metalpct" type="number" step="1" min="0" max="100" value="80" data-change="buyback"></div>'
  +'<div class="field"><label>Diamond Value (£)</label><input id="bb-diamond" type="number" step="10" min="0" value="800" data-change="buyback"></div>'
  +'<div class="field"><label>Diamond Buyback %</label><input id="bb-diapct" type="number" step="1" min="0" max="100" value="50" data-change="buyback"></div>'
  +'<div class="field"><label>Diamond Origin</label><select id="bb-origin" data-change="buyback">'+opts(["Natural","Lab-Grown"],"Natural")+"</select></div>"
  +'<div class="field"><label>Certificate?</label><select id="bb-cert" data-change="buyback">'+opts(["Yes","No"],"Yes")+"</select></div>"
  +'<div class="field"><label>Age (years)</label><input id="bb-age" type="number" min="0" value="0" data-change="buyback"></div>'
  +'</div><div class="pricebox"><div><small>Customer Receives</small><span class="total" id="bb-total">—</span></div>'
  +'<div class="part"><small>Metal Part</small><b id="bb-pmetal">—</b></div><div class="part"><small>Diamond Part</small><b id="bb-pdiamond">—</b></div></div>'
  +'<p class="muted">Formula: metal weight × live rate × metal % + diamond value × diamond %. Certificate and hallmark must be intact; stone is re-verified before payment.</p></div>';
 h+='<div class="card"><h3>Buyback Process — Step by Step</h3><p class="muted"><b>1 Record</b> the valuation, <b>2 Super Admin Approve</b> = customer payment / store credit + gold into Buyback Stock + Metal Account IN, <b>3 Resale or Melt</b> — select the vendor from the dropdown (or add a new vendor inline); value is auto-suggested from weight × rate; stock OUT + Metal Ledger OUT, <b>4 Payment Received</b> when the buyer/refiner pays, <b>5 Closed</b> with final profit/loss. Only the next step shows on each record. <b>Where Payment Received goes:</b> Finance ledger entry, vendor receivable cleared, Dashboard Buyback Profit, Reports Buyback P/L + CSV, and the full history on the record.</p></div>';
 h+="<h2 style='margin:14px 0 10px'>Exchange / Buyback History</h2>";
 h+=tbl(["Record","Customer","Type","Metal","#Weight","#Metal Part","#Diamond Part","#Customer Gets","Status / Profit-Loss",""],
   arr(S.buybacks).map(function(b){return "<tr><td><span class='strong'>"+esc(b.id)+"</span><br><span class='muted'>"+esc(fmtDate(b.date))+"</span></td>"
    +"<td>"+esc(str(b.customerName))+"</td><td>"+pill(b.kind)+"</td><td>"+esc(str(b.metal))+' @ '+money(b.rateGbp)+'/g</td><td class="num">'+fmtN(b.weight,2)+'g</td><td class="num">'+money(b.metalPart)+'</td><td class="num">'+money(b.diamondPart)+'</td><td class="num"><b>'+money(b.total)+"</b></td><td>"+pill(b.status)+"<br>"+pill(b.stockStatus||"With Customer")+(b.paymentMethod?"<br><span class='muted'>Paid via "+esc(b.paymentMethod)+"</span>":"")+(b.profitLoss!=null?"<br><span class='muted'>"+esc(str(b.resaleMode))+" "+money(b.resaleValue)+(b.resaleParty?" · "+esc(b.resaleParty):"")+" P/L <b>"+money(b.profitLoss)+"</b></span>":"")+(b.receivedAmount!=null?"<br><span class='muted'>Received "+money(b.receivedAmount)+" — recorded in Finance ledger + Reports P/L ✓</span>":"")
    +(arr(b.history).length?"<br><span class='muted small'>"+arr(b.history).map(function(x){return esc(fmtDate(x.at))+" · "+esc(str(x.event))+(x.amount?" · "+money(x.amount):"")+(x.party?" · "+esc(str(x.party)):"")}).join("<br>")+"</span>":"")+"</td>"
    +"<td>"+(b.status==="Pending Admin Approval"&&currentRole==="Super Admin"?'<button class="btn sm" data-act="buyback-approve" data-id="'+esc(b.id)+'">Step 2: Approve + Pay/Credit</button> <button class="btn outline sm" data-act="buyback-reject" data-id="'+esc(b.id)+'">Reject</button>'
      :b.stockStatus==="In Buyback Stock"?bbResalePanel(b,rates):b.receiptStatus==="Awaiting Payment"?'<button class="btn sm" data-act="buyback-receive" data-id="'+esc(b.id)+'">Step 4: Payment Received — Close</button>':b.status==="Closed"?'<span class="muted">Closed</span>':"")+' <button class="btn outline sm" data-act="buyback-sheet" data-id="'+esc(b.id)+'">Sheet</button>'+"</td></tr>"}).join(""),
   "No exchange / buyback records yet.");
 return h}
function refreshBuyback(){
 var sel=document.getElementById("bb-metal");if(!sel)return;
 var rate=num(sel.options[sel.selectedIndex].getAttribute("data-rate"));
 function v(id){var e=document.getElementById(id);return e?num(e.value):0}
 function sv(id){var e=document.getElementById(id);return e?e.value:""}
 var bs=S.buybackSettings||{metalPctByKarat:{},diamondPct:{},ageDeductionPctPerYear:2,maxAgeDeductionPct:20,deductionPct:5};
 var metalName=sel.value;
 var metalPctEl=document.getElementById("bb-metalpct");
 if(metalPctEl&&(bs.metalPctByKarat||{})[metalName]!=null&&document.activeElement!==metalPctEl)metalPctEl.value=bs.metalPctByKarat[metalName];
 var key=sv("bb-origin")==="Natural"?(sv("bb-cert")==="Yes"?"naturalCertified":"naturalNoCertificate"):(sv("bb-cert")==="Yes"?"labCertified":"labNoCertificate");
 var ageDed=Math.min(num(bs.maxAgeDeductionPct,20),v("bb-age")*num(bs.ageDeductionPctPerYear,2));
 var diaPctEl=document.getElementById("bb-diapct");
 if(diaPctEl&&document.activeElement!==diaPctEl)diaPctEl.value=Math.max(0,num((bs.diamondPct||{})[key],35)-ageDed);
 var mp=v("bb-weight")*rate*v("bb-metalpct")/100,dp=v("bb-diamond")*v("bb-diapct")/100;
 var sub=mp+dp,ded=sub*num(bs.deductionPct,5)/100;
 document.getElementById("bb-total").textContent=money(sub-ded);
 document.getElementById("bb-pmetal").textContent=money(mp);
 document.getElementById("bb-pdiamond").textContent=money(dp)+" (after "+num(bs.deductionPct,5)+"% deduction "+money(ded)+", making £0)"}
function vCustoms(){
 var list=arr(S.customs);
 var h=pageHead("Customs & Tax","Norway VOEC / UK import · HS code · DDP · VAT & duty in backend, one final customer price");
 h+='<div class="kpis">'+kpi("Shipments",list.length,"","gold")
  +kpi("Norway VOEC",list.filter(function(x){return /VOEC/.test(x.scheme)}).length,"25% VAT backend")
  +kpi("UK DDP",list.filter(function(x){return /UK/.test(x.scheme)}).length,"20% import VAT backend")
  +kpi("VAT Backend Total",money(sum(list,function(x){return x.vatBackend})),"inside final prices")+"</div>";
 h+=tbl(["Order","Destination / Scheme","HS / Terms","#Declared","#Ex-VAT","#VAT Backend","Documents","Status"],
  list.map(function(x){var docs=Object.keys(x.documents||{}).map(function(k){
     var label={commercialInvoice:"Invoice",certificate:"Certificate",packingList:"Packing List",hallmarkNote:"Hallmark Note"}[k]||k;
     return '<button class="btn outline sm" data-act="customs-doc" data-id="'+esc(x.id)+'" data-doc="'+esc(k)+'" title="Toggle document">'+(x.documents[k]?"✓ ":"○ ")+esc(label)+"</button>"}).join(" ");
   return "<tr><td>"+ordLink(x.orderId)+"<br><span class='muted'>"+esc(x.id)+"</span></td>"
    +"<td>"+esc(x.destination)+"<br><span class='muted'>"+esc(x.scheme)+(x.voecNumber&&x.voecNumber!=="—"?" · "+esc(x.voecNumber):"")+"</span></td>"
    +"<td>"+esc(x.hsCode)+"<br><span class='muted'>"+esc(x.incoterm)+" · duty "+money(x.dutyBackend)+"</span></td>"
    +'<td class="num">'+money(x.declaredValue)+'</td><td class="num">'+money(x.exVatValue)+'</td><td class="num">'+money(x.vatBackend)+"</td>"
    +"<td><div class='btnrow'>"+docs+"</div></td><td>"+pill(x.status)+"</td></tr>"}).join(""),
  "No customs records.");
 h+='<p class="muted">Customer sees one final price. Norway 25% VAT (VOEC) and UK 20% import VAT are calculated in the backend under DDP so there is no surprise duty on delivery. Click a document chip to toggle it ready/pending.</p>';
 return h}
function proposalRisk(o){
 if(!o.proposalDate||isDelivered(o))return null;
 var dl=daysLeft(o.proposalDate),del=pick(o,["deliveryDate","delivery","dueDate"],"");
 if(del&&String(del).slice(0,10)>String(o.proposalDate).slice(0,10))return {level:"red",label:"Delivery after proposal!"};
 if(dl!==null&&dl<=7)return {level:"amber",label:"Proposal in "+dl+" days"};
 return {level:"green",label:"On track"}}
function vProposals(){
 var list=S.orders.filter(function(o){return o.proposalDate});
 var risks=list.filter(function(o){var r=proposalRisk(o);return r&&r.level!=="green"});
 var h=pageHead("Proposal Deadlines","Engagement orders with a proposal date · delivery-risk alerts before the big day");
 h+='<div class="kpis">'+kpi("Proposal Orders",list.length,"","gold")
  +kpi("At Risk",risks.length,risks.length?"act now":"all on track",risks.length?"red":"green")
  +kpi("Next Proposal",list.length?fmtDate(list.slice().sort(function(a,b){return String(a.proposalDate)<String(b.proposalDate)?-1:1})[0].proposalDate):"—","")+"</div>";
 risks.forEach(function(o){var r=proposalRisk(o);
  h+='<div class="alert '+(r.level==="red"?"red":"amber")+'"><span>⚠</span><span><b>'+esc(o.id)+"</b> "+esc(r.label)+" — proposal "+esc(fmtDate(o.proposalDate))+", promised delivery "+esc(fmtDate(pick(o,["deliveryDate","delivery"],"")))+", stage "+esc(stageName(o))+". "+ordLink(o.id)+"</span></div>"});
 h+=tbl(["Order","Customer","Ring","Stage","Delivery","Proposal Date","#Days Left","Risk",""],
  list.slice().sort(function(a,b){return String(a.proposalDate)<String(b.proposalDate)?-1:1}).map(function(o){
   var r=proposalRisk(o)||{level:"green",label:"Delivered"};
   return "<tr><td>"+ordLink(o.id)+"</td><td>"+esc(str(pick(o,["customerName","customer"],"")))+"<br><span class='muted'>"+esc(str(o.country))+"</span></td>"
    +"<td>"+esc(spec(o))+"</td><td>"+pill(stageName(o))+"</td><td>"+esc(fmtDate(pick(o,["deliveryDate","delivery"],"")))+"</td>"
    +"<td><span class='strong'>"+esc(fmtDate(o.proposalDate))+'</span></td><td class="num">'+daysLeft(o.proposalDate)+"</td>"
    +"<td><span class='pill "+r.level+"'>"+esc(r.label)+"</span></td>"
    +'<td><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><input type="date" id="pd-'+esc(o.id)+'" value="'+esc(String(o.proposalDate||"").slice(0,10))+'" aria-label="Proposal date calendar"><button class="btn outline sm" data-act="proposal-set" data-id="'+esc(o.id)+'">Set Date</button></div></td></tr>'}).join(""),
  "No proposal dates recorded.");
 h+='<p class="muted">Proposal date is captured at order/consultation. If promised delivery slips past it, the order is flagged here and on the Dashboard alerts.</p>';
 return h}
function vGrowth(){
 var leads=arr(S.leads),revs=arr(S.reviews),rews=arr(S.rewards);
 var h=pageHead("Growth","Leads & consultations · reviews · rewards/referral · instalments · accounting export · old gold exchange");
 h+='<div class="kpis">'+kpi("Open Leads",leads.filter(function(x){return x.followUp!=="Converted"}).length,"ring builder + WhatsApp","gold")
  +kpi("Hot Leads",leads.filter(function(x){return x.temperature==="Hot"}).length,"follow up today","red")
  +kpi("Reviews",revs.filter(function(x){return /received/i.test(x.status)}).length,"received","green")
  +kpi("Referral Credit",money(sum(rews,function(x){return x.referralCredit})),"outstanding")+"</div>";
 h+="<h2 style='margin:14px 0 10px'>Leads / CRM — Ring Builder Consultations</h2>";
 h+=tbl(["Lead","Source","Interest","Follow-Up","Next","Owner","Temp",""],
  leads.map(function(x){return "<tr><td><span class='strong'>"+esc(x.name)+"</span><br><span class='muted'>"+esc(x.id)+" · "+esc(x.country)+"</span></td>"
   +"<td>"+pill(x.source)+"</td><td>"+esc(x.interest)+"</td><td>"+esc(x.followUp)+"</td><td>"+esc(fmtDate(x.nextFollowUp))+"</td><td>"+esc(x.owner)+"</td><td>"+pill(x.temperature)+"</td>"
   +'<td><button class="btn outline sm" data-act="lead-next" data-id="'+esc(x.id)+'">Next Follow-Up →</button></td></tr>'}).join(""),"No leads.");
 h+='<div class="grid2"><div><h2 style="margin:14px 0 10px">Reviews</h2>'
  +tbl(["Order","Channel","Status","#Rating","Note",""],
   revs.map(function(x){return "<tr><td>"+ordLink(x.orderId)+"<br><span class='muted'>"+esc(x.customerName)+"</span></td><td>"+esc(x.channel)+"</td><td>"+pill(x.status)+'</td><td class="num">'+(x.rating?x.rating+"★":"—")+"</td><td>"+esc(x.note)+"</td>"
    +'<td>'+(/pending/i.test(x.status)?'<button class="btn sm" data-act="review-request" data-id="'+esc(x.id)+'">Send Request</button>':"")+"</td></tr>"}).join(""),"No reviews.")
  +'</div><div><h2 style="margin:14px 0 10px">Rewards & Referral</h2>'
  +tbl(["Customer","Tier","#Points","#Referrals","#Credit"],
   rews.map(function(x){return "<tr><td>"+esc(x.customerName)+"<br><span class='muted'>"+esc(x.country)+"</span></td><td>"+pill(x.tier)+'</td><td class="num">'+fmtN(x.points)+'</td><td class="num">'+x.referrals+'</td><td class="num">'+money(x.referralCredit)+"</td></tr>"}).join(""),"No rewards.")
  +"</div></div>";
 var rates=S.metalLiveRates||{};
 h+='<div class="grid2"><div class="card"><h3>Instalments & Accounting</h3>'
  +'<p class="small">Offer <b>Klarna / instalment</b> checkout in UK/EU to lift conversion on higher tickets; ERP records instalment plan, provider fee and settlement status against the order. Customer price stays one final price.</p>'
  +'<div class="btnrow"><button class="btn outline" data-act="export-csv">⬇ Export Orders CSV</button>'
  +'<button class="btn outline" data-act="export-accounting">⬇ Accounting Export (Xero/Tally)</button></div>'
  +'<p class="muted">Accounting export carries order, customer, ex-VAT, VAT backend, paid and balance for CA import.</p></div>'
  +'<div class="card"><h3>Old Gold Exchange Calculator</h3><div class="formgrid">'
  +'<div class="field"><label>Metal</label><select id="og-metal" data-change="oldgold">'+Object.keys(rates).map(function(m){return '<option value="'+esc(m)+'" data-rate="'+num(rates[m])+'">'+esc(m)+" (£"+fmtN(rates[m],2)+"/g)</option>"}).join("")+"</select></div>"
  +'<div class="field"><label>Weight (g)</label><input id="og-weight" type="number" step="0.1" min="0" value="5" data-change="oldgold"></div>'
  +'<div class="field"><label>Purity %</label><input id="og-purity" type="number" step="1" min="0" max="100" value="75" data-change="oldgold"></div>'
  +'<div class="field"><label>Exchange % of Value</label><input id="og-pct" type="number" step="1" min="0" max="100" value="90" data-change="oldgold"></div>'
  +'</div><div class="pricebox"><div><small>Exchange Credit</small><span class="total" id="og-total">—</span></div></div>'
  +'<p class="muted">Credit applied against a new order after assay verification; exchanged metal enters the Metal Account ledger.</p></div></div>';
 return h+growthExtras()}
function refreshOldGold(){
 var sel=document.getElementById("og-metal");if(!sel)return;
 var rate=num(sel.options[sel.selectedIndex].getAttribute("data-rate"));
 function v(id){var e=document.getElementById(id);return e?num(e.value):0}
 document.getElementById("og-total").textContent=money(v("og-weight")*rate*v("og-purity")/100*v("og-pct")/100)}
function exportAccounting(){
 var rows=[["Order","Customer","Country","Declared GBP","Ex-VAT GBP","VAT Backend GBP","Paid GBP","Balance GBP","Status"]];
 S.orders.forEach(function(o){var vatRate=o.country==="Norway"?0.25:0.20;var ex=Math.round(num(o.price)/(1+vatRate));
  rows.push([o.id,str(pick(o,["customerName","customer"],"")),o.country,num(o.price),ex,num(o.price)-ex,num(o.paid),balance(o),orderStatus(o)])});
 var csv=rows.map(function(r){return r.map(function(c){return '"'+String(c==null?"":c).replace(/"/g,'""')+'"'}).join(",")}).join("\\n");
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 a.download="detara-accounting-export.csv";a.click();URL.revokeObjectURL(a.href);toast("Accounting CSV exported.")}

`;
