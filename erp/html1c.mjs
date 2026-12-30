export const HTML1C = `var currentRole="Super Admin";
var AUTH_USER=null;
var AUTH_TOKEN="";try{AUTH_TOKEN=localStorage.getItem("detaraToken")||""}catch(e){}
function setAuth(token,user){AUTH_TOKEN=token||"";AUTH_USER=user||null;
 try{if(token)localStorage.setItem("detaraToken",token);else localStorage.removeItem("detaraToken")}catch(e){}
 if(user){currentRole=user.role;view=firstView()}
 var chip=document.getElementById("userChip"),lo=document.getElementById("logoutBtn"),wrap=document.getElementById("roleSwitchWrap");
 if(chip){chip.style.display=user?"":"none";chip.textContent=user?(user.name+" · "+user.role):""}
 if(lo)lo.style.display=user?"":"none";
 if(wrap)wrap.style.display=(user&&user.role==="Super Admin")?"":"none";
 var chip2=document.getElementById("userChip2"),lo2=document.getElementById("logoutBtn2"),wrap2=document.getElementById("roleSwitchWrap2");
 if(chip2)chip2.textContent=user?(user.name+" · "+user.role):"";
 if(lo2)lo2.style.display=user?"":"none";
 if(wrap2)wrap2.style.display=(user&&user.role==="Super Admin")?"":"none";}
function showLogin(msg){
 var main=document.getElementById("main");if(!main)return;
 document.getElementById("nav").innerHTML="";
 main.innerHTML='<div class="card logincard" style="max-width:420px;margin:8vh auto;padding:32px">'
  +'<svg xmlns="http://www.w3.org/2000/svg" viewBox="121 388 1296 295" class="login-logo-svg" role="img" aria-label="DETARA"><title>DETARA</title><path fill="#000" fill-rule="evenodd" d="M122 393H233.4C300.4 394.8 351.1 438.3 351 504.9C350.8 572.5 299.2 617.4 224.2 618H123.4V615.6C139.5 613.8 146.5 604.1 146.1 589.7V420.2C145.3 403.6 138.4 398.5 121.7 395.9ZM186.7 401.4H221.3C267.5 404.3 304.9 444 306.9 506.1C306.3 569.8 267.8 611 218.5 610H192Q186.9 609.2 186.8 602.8ZM358.9 393H512.2L518.1 436.8H514.4C504.1 411.3 487.1 400 455.8 401.3H428Q419.8 399.9 421.1 408.1V602.9Q421.2 610.6 428 609.9H477.3C511.3 604.8 524.6 594.6 542.6 567.5L546.1 568.4L534.7 618.1H358.8V615.4C375.9 613.1 381.5 603.2 381.5 589.8V420.3C381.7 402.9 375 398.3 359.2 395.8ZM424.1 496.8H458.7C477.8 494.9 488.1 486.3 491 471.8H494V527H490.8C486 511.9 479.1 506.7 458.5 505H424.1ZM546.2 393H731.5L741.8 438.7L738.1 439.8C720.3 414 706 400.7 681.9 401.4H661.3V590.2C661.3 605.1 667.5 613.5 683.6 615.3V618H597.1V615.4C612.9 612.9 619.2 604.9 619.3 590.1V401.3H595.2C573.1 401.3 554.7 412.7 539.6 439.8L535.4 438.7ZM816.7 388.4L915.9 595.6C921.3 610 930.6 613.4 938.7 615.2V618H852.9V615.5C865.7 613.4 868.7 607.1 869.2 601.8C870.4 596 867.3 589.6 865.6 585.8L846.8 543.7H760.3L742 584.5C740.6 588.7 739.2 594 739.9 598.8C740.2 607.7 748 614.1 759.7 615.5V618H698.6V615.3C710.3 613.9 717.5 604.2 724.6 589.9ZM803.1 448.2L764.4 534.4H842.6ZM938.5 393H1059.8C1103.5 397.8 1133.6 416.6 1133.9 451.9C1134.5 485.4 1106.9 505.6 1068.5 511.9C1080 520.1 1090.1 532 1111.3 558.5L1163.5 619.7C1198.6 657.2 1230.7 672.6 1263.4 676H1283.8V677.9C1272 681 1262.1 682 1251.9 682.3C1209.5 683.1 1175.9 667.2 1144.9 642.4C1126.8 628.1 1109 608.3 1088.3 584.2L1045.7 530.8C1035.5 517 1029.4 513.3 1016.3 512.4V507.8H1030.1C1066.5 509.1 1089.2 489.3 1090 454.8C1090 420 1067.7 403.3 1039.4 401.4H1000.1V590.2C1000.2 604.8 1007.4 613.8 1023.8 615.3V618H943.1V615.3C956.4 613.5 961.8 603.2 961.2 589.8V420.2C961.4 403.1 953.9 398.3 938.5 395.5ZM1293.2 389.1L1391.1 596.1C1398.3 610.7 1406.6 613.6 1416.6 615.4V618H1327.9V615.6C1340.8 613.2 1343.6 606.5 1343.9 601.6C1344.7 596.1 1342.5 590.6 1340.7 586.6L1320.8 543.7H1233.9L1216 583.2C1213.9 589.2 1212.4 593.9 1213.2 598.8C1214.3 607.4 1220.3 613.7 1233.4 615.4V618H1172.4V615.7C1185.5 613.1 1191.1 603.7 1198.7 589.4ZM1277.6 448.7L1238 534.4H1316.8Z"/></svg>'
  +'<p class="muted" style="text-align:center">ERP Sign In</p>'
  +(msg?'<div class="alert red"><span>⚠</span><span>'+esc(msg)+'</span></div>':"")
  +'<div class="field"><label>Email</label><input id="login-email" type="email" autocomplete="username" placeholder="admin@detara.store"></div>'
  +'<div class="field"><label>Password</label><input id="login-password" type="password" autocomplete="current-password" placeholder="Your password"></div>'
  +'<button class="btn" data-act="login" style="width:100%;margin-top:12px">Sign In</button>'
  +'<p class="muted small" style="text-align:center;margin-top:12px">Access is role-based. Only the Super Admin sees and edits everything.</p></div>';
 var pw=document.getElementById("login-password");
 if(pw)pw.addEventListener("keydown",function(e){if(e.key==="Enter"){var b=document.querySelector('[data-act="login"]');if(b)b.click()}});}
var EDIT={"Super Admin":["*"],"Operations Manager":["orders","production","cad","qc","shipping","customers"],"Sales Manager":["customers","orders","leads","storefront","offers","vip","credit","partner"],"Sales Executive":["customers","orders","leads"],"CAD Manager":["cad"],"Procurement Manager":["procurement","materials","vendors"],"Inventory Manager":["inventory","materials","products"],"Production Manager":["production","vendors","orders","materials"],"Finance Manager":["finance","credit","partner"],"QC Manager":["qc","certificates","hallmarking"],"Dispatch Manager":["shipping","customs"],"Customer Support":["support","customers","leads"],"Auditor":[],"Vendor":["vendor"],"Customer":[],"Sales Partner":["partner"]};

var ACCESS={"Super Admin":"*",
"Operations Manager":["Today","Dashboard","Ring Builder","Orders","Proposal Deadlines","Production","Vendors","QC","Shipping","Customer Tracking","Notifications"],
"Sales Manager":["Today","Dashboard","Ring Builder","Orders","Proposal Deadlines","Customers","Customer Tracking","Consultations","Website Analytics","Storefront Control","Offers & Promotions","VIP Clients","Store Credit","Frontend Preview","Growth","Sales Partners"],
"Sales Executive":["Today","Dashboard","Ring Builder","Orders","Proposal Deadlines","Customers","Customer Tracking","Consultations","Growth"],
"CAD Manager":["Today","Dashboard","CAD","Production"],
"Procurement Manager":["Today","Dashboard","Procurement","Materials","Vendors","Diamond Inventory","Metal Account"],
"Inventory Manager":["Today","Dashboard","Products","Categories","Diamond Inventory","Materials","Metal Account"],
"Production Manager":["Today","Dashboard","Production","Orders","Vendors","Materials","QC"],
"Finance Manager":["Today","Dashboard","Finance","Profit & Costing","Store Credit","Reports","Orders","Sales Partners"],
"QC Manager":["Today","Dashboard","QC","Certificates","Hallmarking","Production"],
"Dispatch Manager":["Today","Dashboard","Shipping","Customs & Tax","Orders","Customer Tracking"],
"Customer Support":["Today","Dashboard","Customers","Customer Tracking","Consultations","After-Sales","Returns & Buyback","Orders"],
"Auditor":["Dashboard","Reports","Finance","Profit & Costing","Notifications","FRS Coverage"],
"Vendor":["Vendors","Production"],
"Customer":["Ring Builder","Customer Tracking","Ring Size Guide","Frontend Preview"],
"Sales Partner":["Sales Partners","Ring Builder","Ring Size Guide","Frontend Preview"]};
function canSeeModule(m){var a=ACCESS[currentRole];return a==="*"||(a&&a.indexOf(m)>-1)}
function visibleModules(){return MODULES.filter(function(m){return m[0]==="__group"||canSeeModule(m[0])}).filter(function(m,i,arr){return m[0]!=="__group"||(arr[i+1]&&arr[i+1][0]!=="__group")})}
function firstView(){var a=ACCESS[currentRole];return a==="*"?"Dashboard":(a&&a[0])||"Dashboard"}
var MODULE_OF_VIEW={"Today":"dashboard","Ring Size Guide":"support","BENAVI Process":"orders","Dashboard":"dashboard","Orders":"orders","Proposal Deadlines":"orders","Customers":"customers","Customer Tracking":"support","Products":"products","Ring Builder":"orders","Categories":"products","CAD":"cad","Procurement":"procurement","Materials":"materials","Production":"production","Vendors":"vendors","QC":"qc","Certificates":"certificates","Hallmarking":"hallmarking","Diamond Inventory":"inventory","Metal Account":"materials","Finance":"finance","Profit & Costing":"finance","Shipping":"shipping","Customs & Tax":"customs","After-Sales":"support","Returns & Buyback":"support","Storefront Control":"storefront","Offers & Promotions":"offers","VIP Clients":"vip","Store Credit":"credit","Frontend Preview":"storefront","Website Analytics":"storefront","Growth":"leads","Consultations":"leads","Sales Partners":"partner","Reports":"finance","Settings / Rate Card":"settings","Notifications":"support","FRS Coverage":"settings"};
function canEditView(v){return canEditModule(MODULE_OF_VIEW[v]||"orders")}
var PROFIT_ROLES=["Super Admin","Finance Manager","Auditor"];
function canProfit(){return PROFIT_ROLES.indexOf(currentRole)>-1}
function isSuperAdmin(){return currentRole==="Super Admin"}
function activeList(list){return arr(list).filter(function(x){return x&&!x.archived})}
function recordAdminButtons(entity,id,label,archived){
 if(!isSuperAdmin())return "";
 var attrs=' data-entity="'+esc(entity)+'" data-id="'+esc(id)+'" data-label="'+esc(label||id)+'"';
 if(archived)return '<button class="btn outline sm" data-act="record-restore"'+attrs+'>Restore</button>';
 return '<button class="btn outline sm" data-act="record-archive"'+attrs+'>Archive</button>'
  +'<button class="btn danger sm" data-act="record-delete"'+attrs+'>Delete</button>';
}
function archivedPill(rec){return rec&&rec.archived?pill("Archived"):""}
function actionModule(t,b){b=b||{};if(/^partner/.test(t))return"partner";if(/return|aftersales/.test(t))return"support";if(/consultation|referral/.test(t))return"leads";if(/gold/.test(t))return"settings";if(/cad/.test(t))return"cad";if(/qc/.test(t))return"qc";if(/quote|po/.test(t))return"procurement";if(/material|metal/.test(t))return"materials";if(/invoice|payment|costing/.test(t))return"finance";if(/aftership/.test(t))return"settings";if(/dispatch|shipment/.test(t))return"shipping";if(/cert/.test(t))return"certificates";if(/hallmark/.test(t))return"hallmarking";if(/stone/.test(t))return"inventory";if(/product|category/.test(t))return"products";if(/customer/.test(t))return"customers";if(/banner|announcement|popup|page|links/.test(t))return"storefront";if(/coupon|campaign/.test(t))return"offers";if(/vip/.test(t))return"vip";if(/credit/.test(t))return"credit";if(/lead/.test(t))return"leads";if(/customs/.test(t))return"customs";if(/rate|reset|live-mode/.test(t))return"settings";if(/route|advance/.test(t))return"production";if(t==="create-record")return{category:"products",vendor:"vendors",cad:"cad",requirement:"procurement",material:"materials",qc:"qc",shipment:"shipping",certificate:"certificates",hallmark:"hallmarking",stone:"inventory",aftersales:"support",return:"support",customs:"customs",lead:"leads",invoice:"finance"}[b.kind]||"orders";return"orders"}
function canEditModule(m){var l=EDIT[currentRole]||[];return l.indexOf("*")>-1||l.indexOf(m)>-1}
function roleGuard(module){if(canEditModule(module))return true;toast("🔒 "+currentRole+" is view-only in this module. Only the Super Admin has full edit access; managers can edit only their own module.",4500);return false}
var MODULES=[["__group","Operations"],["Today","☀"],["Dashboard","◈"],["Orders","▦"],["Proposal Deadlines","♥"],["Customers","◎"],["Customer Tracking","◉"],["__group","Catalogue"],["Products","◆"],["Ring Builder","◎"],["Categories","❖"],["Ring Size Guide","◎"],["BENAVI Process","✎"],["__group","Manufacturing"],["CAD","✎"],["Procurement","⇄"],["Materials","⬡"],["Production","⚙"],["Vendors","⬢"],["QC","✓"],["__group","Jewellery Control"],["Certificates","▣"],["Hallmarking","⬣"],["Diamond Inventory","◆"],["Metal Account","⚖"],["__group","Money & Delivery"],["Finance","£"],["Profit & Costing","◈"],["Shipping","➤"],["Customs & Tax","⬟"],["After-Sales","↩"],["Returns & Buyback","⇄"],["__group","Storefront"],["Storefront Control","▦"],["Offers & Promotions","%"],["VIP Clients","★"],["Store Credit","£"],["Frontend Preview","◉"],["Website Analytics","↗"],["__group","Growth & System"],["Growth","↗"],["Consultations","◉"],["Sales Partners","%"],["Reports","▤"],["Settings / Rate Card","⚙"],["Notifications","♪"],["FRS Coverage","☑"]];

var COUNTRIES=["UK", "Norway", "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cambodia", "Cameroon", "Canada", "Cape Verde", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"];
function countrySelect(id,selected,attrs){var dl="dl-"+id;
 return '<input id="'+id+'" list="'+dl+'" value="'+esc(selected||"")+'" placeholder="Type to search country…" autocomplete="off" '+(attrs||"")+'>'
 +'<datalist id="'+dl+'">'+COUNTRIES.map(function(c){return '<option value="'+esc(c)+'">'}).join("")+"</datalist>"}
function inlineCustomerFields(prefix){return '<div id="'+prefix+'-new-customer" style="display:"+(["bb","retw","cons"].indexOf(prefix)>-1?"":"none")+";grid-column:1/-1;border:2px solid var(--gold);border-radius:12px;padding:14px;background:#FBF4E4"><h4 style="margin:0 0 10px">New Customer — created here, no need to open Customers</h4><div class="formgrid">'
 +'<div class="field"><label>Full Name *</label><input id="'+prefix+'-nc-name" placeholder="Customer full name"></div>'
 +'<div class="field"><label>Email</label><input id="'+prefix+'-nc-email" type="email" placeholder="customer@email.com"></div>'
 +'<div class="field"><label>Phone / WhatsApp</label><input id="'+prefix+'-nc-phone" placeholder="+47 ..."></div>'
 +'<div class="field"><label>Address Line 1</label><input id="'+prefix+'-nc-line1" placeholder="House / flat, street"></div>'
 +'<div class="field"><label>City</label><input id="'+prefix+'-nc-city" placeholder="City"></div>'
 +'<div class="field"><label>Postal Code</label><input id="'+prefix+'-nc-postal" placeholder="Postal code"></div>'
 +'<div class="field"><label>Country</label>'+countrySelect(prefix+"-nc-country","Norway")+'</div>'
 +'</div><p class="muted small" style="margin:8px 0 0">Duplicate email/phone will show a warning.</p></div>'}
function readInlineCustomer(prefix,selectId){var s=document.getElementById(selectId);if(!s||s.value!=="__new__")return null;
 function v(i){var e=document.getElementById(i);return e?e.value:""}
 return {name:v(prefix+"-nc-name"),email:v(prefix+"-nc-email"),phone:v(prefix+"-nc-phone"),
  shippingAddress:{line1:v(prefix+"-nc-line1"),line2:"",city:v(prefix+"-nc-city"),state:"",postalCode:v(prefix+"-nc-postal"),country:v(prefix+"-nc-country")},
  billingSameAsShipping:true}}
function arr(v){return Array.isArray(v)?v:[]}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function pick(o,keys,fb){if(!o)return fb;for(var i=0;i<keys.length;i++){var v=o[keys[i]];if(v!==undefined&&v!==null&&v!=="")return v}return fb}
function num(v,fb){var n=Number(v);return isFinite(n)?n:(fb||0)}
function money(v){var n=Math.round(num(v));var s=Math.abs(n).toLocaleString("en-GB");return (n<0?"-£":"£")+s}
function curSym(c){return {INR:"₹",GBP:"£",USD:"$",EUR:"€",NOK:"kr "}[c||"GBP"]||((c||"GBP")+" ")}
function vMoney(amount,currency){var n=Math.round(num(amount));return (n<0?"-":"")+curSym(currency)+Math.abs(n).toLocaleString(currency==="INR"?"en-IN":"en-GB")}
function vendorFxRate(c){var r=(S&&S.rate&&S.rate.vendorFx)||{};return num(r[c||"GBP"])||({INR:105,USD:1.35,EUR:1.17,NOK:13.5,GBP:1}[c||"GBP"]||1)}
function payablesByCurrency(){var m={};arr(S.invoices).filter(function(i){return !/paid/i.test(str(i.status))}).forEach(function(i){var c=i.currency||"GBP";m[c]=(m[c]||0)+num(i.amount)});return m}
function money2(v){return "£"+num(v).toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2})}
function fmtN(v,d){return num(v).toLocaleString("en-GB",{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function todayStr(){return new Date().toISOString().slice(0,10)}
function isPast(d){return d&&String(d).slice(0,10)<todayStr()}
function fmtDate(d){if(!d)return "—";var s=String(d);if(s.length>10&&s.indexOf("T")>-1){var dt=new Date(s);if(!isNaN(dt))return dt.toLocaleString("en-GB",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}return s.slice(0,10)}
function str(v){if(v==null)return "";if(typeof v==="object")return String(pick(v,["name","label","title","status","id"],""));return String(v)}
function low(v){return str(v).toLowerCase()}
function pillClass(s){var t=low(s);
 if(/overdue|reject|fail|cancel|urgent|critical|blocked|lost|shortage/.test(t))return "red";
 if(/approved|pass|paid|delivered|done|complete|received|closed|resolved|active|locked|in stock|available/.test(t))return "green";
 if(/pending|waiting|revision|rework|partial|due|open|hold|draft|requested|awaiting/.test(t))return "amber";
 if(/progress|sent|shipped|dispatch|transit|confirmed|issued|quoted/.test(t))return "blue";
 if(/high|priority/.test(t))return "red";return "gold"}
function pill(s){if(s==null||s==="")return '<span class="muted">—</span>';return '<span class="pill '+pillClass(s)+'">'+esc(str(s))+"</span>"}
function stages(){var st=arr(S&&S.stages);return st.length?st.map(str):["CAD","Casting","Setting","Polishing","QC","Dispatch","Delivered"]}
function stageName(o){var st=stages();var i=Math.max(0,Math.min(num(o&&o.stage),st.length-1));return st[i]||("Stage "+i)}
function orderStatus(o){return str(pick(o,["status"],""))||stageName(o)}
function isDelivered(o){return /deliver|complete|closed/.test(low(orderStatus(o)))||/deliver/.test(low(stageName(o)))}
function isOverdue(o){return !isDelivered(o)&&isPast(o.delivery)}
function stageDays(o){
 if(!o||isDelivered(o))return null;
 if(o.daysInStage!==null&&o.daysInStage!==undefined&&o.daysInStage!=="")return num(o.daysInStage);
 if(!o.stageEnteredAt)return null;
 var t=new Date(o.stageEnteredAt).getTime();if(!isFinite(t))return null;
 return Math.max(0,Math.floor((Date.now()-t)/86400000))}
function stageAgeBadge(o){
 var d=stageDays(o);if(d===null)return "";
 var label=d===0?"Entered stage today":d+(d===1?" day":" days")+" in stage";
 if(d>=2||o.stuck)return ' <span class="pill red" title="In '+esc(stageName(o))+' since '+esc(fmtDate(o.stageEnteredAt))+'">⚠ Stuck · '+esc(label)+"</span>";
 return ' <span class="pill gold" title="In '+esc(stageName(o))+' since '+esc(fmtDate(o.stageEnteredAt))+'">'+esc(label)+"</span>"}
function balance(o){return Math.max(0,num(o.price)-num(o.paid))}
function spec(o){return fmtN(o.carat,2).replace(/\\.?0+$/,"")+"ct "+str(o.shape)+" · "+str(o.setting)}
function specSub(o){return [str(o.origin),str(o.metal),"Size "+str(o.size),o.weight?fmtN(o.weight,2)+"g":""].filter(Boolean).join(" · ")}
function related(list,orderId){return arr(list).filter(function(x){return String(pick(x,["orderId","order","order_id"],""))===String(orderId)})}
function byId(list,id){return arr(list).filter(function(x){return String(x.id)===String(id)})[0]}
function sum(list,fn){return arr(list).reduce(function(a,x){return a+num(fn(x))},0)}
function groupCount(list,fn){var m={},order=[];arr(list).forEach(function(x){var k=fn(x)||"—";if(!(k in m)){m[k]=0;order.push(k)}m[k]++});return order.map(function(k){return [k,m[k]]})}
function barRow(label,value,max,cls,suffix){var nv=typeof value==="number"?value:num(String(value).replace(/[^0-9.\-]/g,""));var pct=max>0?Math.max(2,Math.round(nv/max*100)):0;
 return '<div class="barrow"><span class="bl" title="'+esc(label)+'">'+esc(label)+'</span><span class="bt"><span class="bf '+(cls||"")+'" style="display:block;width:'+pct+'%"></span></span><span class="bv">'+esc(value)+(suffix||"")+"</span></div>"}
function bars(pairs,cls){if(!pairs.length)return '<p class="muted">No data yet.</p>';
 var max=Math.max.apply(null,pairs.map(function(p){return p[1]}).concat([1]));
 return pairs.map(function(p){return barRow(p[0],p[1],max,cls)}).join("")}
function kpi(label,value,sub,cls){return '<div class="kpi '+(cls||"")+'"><b>'+esc(value)+"</b><span>"+esc(label)+"</span>"+(sub?"<small>"+esc(sub)+"</small>":"")+"</div>"}

function kpiLink(label,value,sub,cls,view,filter){
 if(!canSeeModule(view))return kpi(label,value,sub,cls);
 return '<div class="kpi '+(cls||"")+'" data-act="kpi-goto" data-id="'+esc(view)+'" data-filter="'+esc(filter||"")+'" title="Click — '+esc(view)+' will open" style="cursor:pointer"><b>'+esc(value)+"</b><span>"+esc(label)+' ↗</span>'+(sub?"<small>"+esc(sub)+"</small>":"")+"</div>"}
function chartBars(pairs,fmt){
 if(!pairs.length)return '<p class="muted">No data yet.</p>';
 var max=Math.max.apply(null,pairs.map(function(p){return Math.abs(p[1])}).concat([1]));
 return '<div style="display:flex;align-items:flex-end;gap:6px;height:150px;border-bottom:2px solid var(--line);padding-top:8px">'
 +pairs.map(function(p){var h=Math.max(3,Math.round(Math.abs(p[1])/max*120));
  return '<div style="flex:1;text-align:center;min-width:0"><div class="small strong">'+esc(fmt?fmt(p[1]):p[1])+'</div>'
  +'<div title="'+esc(p[0])+": "+esc(fmt?fmt(p[1]):p[1])+'" style="height:'+h+'px;background:linear-gradient(180deg,var(--gold),#8a7148);border-radius:4px 4px 0 0;margin:2px 1px 0"></div>'
  +'<div class="muted" style="font-size:10px;white-space:nowrap;overflow:hidden">'+esc(p[0])+"</div></div>"}).join("")+"</div>"}
function donut(pairs){
 var total=sum(pairs,function(p){return p[1]});if(!total)return '<p class="muted">No data yet.</p>';
 var cols=["#B49C71","#25231F","#8FA998","#C5C8C7","#D9B19D","#66615B","#3D5A78"];var acc=0;var segs=[];
 pairs.forEach(function(p,i){var a1=acc/total*360;acc+=p[1];var a2=acc/total*360;
  segs.push(cols[i%cols.length]+" "+a1+"deg "+a2+"deg")});
 return '<div class="donut-wrap"><div class="donut-ring" style="background:conic-gradient('+segs.join(",")+')"><div class="donut-center"><b>'+total+'</b><span>Orders</span></div></div>'
 +'<div class="donut-legend">'+pairs.map(function(p,i){return '<div class="small"><span style="display:inline-block;width:10px;height:10px;background:'+cols[i%cols.length]+';border-radius:2px"></span> '+esc(p[0])+" — <b>"+p[1]+"</b> ("+Math.round(p[1]/total*100)+"%)</div>"}).join("")+"</div></div>"}
function dashCharts(o){
 var days=dashRange===7?7:30;var buckets={};var labels=[];
 for(var d=days-1;d>=0;d--){var dt=new Date(Date.now()-d*86400000);var key=dt.toISOString().slice(0,10);buckets[key]={rev:0,prof:0};labels.push(key)}
 o.forEach(function(x){var k=str(x.created||x.createdAt||x.orderDate).slice(0,10);if(buckets[k]){buckets[k].rev+=num(x.price);buckets[k].prof+=x.costing&&x.costing.netProfit!==null?num(x.costing.netProfit):num(x.price)-num(x.estCost)}});
 var step=days===7?1:3;var pairs=[];
 for(var i=0;i<labels.length;i+=step){var rev=0,prof=0;for(var j=i;j<Math.min(i+step,labels.length);j++){rev+=buckets[labels[j]].rev;prof+=buckets[labels[j]].prof}
  pairs.push({label:labels[i].slice(5),rev:Math.round(rev),prof:Math.round(prof)})}
 var max=Math.max.apply(null,pairs.map(function(p){return Math.max(p.rev,Math.abs(p.prof))}).concat([1]));
 var h='<section class="dash-card"><div class="dash-card-head"><div><h3>Revenue & Profit</h3><p class="muted" style="margin:3px 0 0">Last '+days+' days · order value and net profit</p></div>'
  +'<div class="btnrow"><button class="btn '+(days===7?"":"outline")+' sm" data-act="dash-range" data-id="7">7 days</button>'
  +'<button class="btn '+(days===30?"":"outline")+' sm" data-act="dash-range" data-id="30">30 days</button></div></div>'
  +'<div class="dash-legend"><span><i style="background:var(--gold)"></i>Revenue</span>'
  +(canProfit()?'<span><i style="background:var(--char)"></i>Net Profit</span>':"")+"</div>"
  +'<div class="combo-chart">'+pairs.map(function(p){
     return '<div class="combo-col"><div class="combo-val">'+esc(money(p.rev))+'</div><div class="combo-bars">'
      +'<div class="combo-bar rev" title="Revenue '+esc(money(p.rev))+'" style="height:'+Math.max(3,Math.round(p.rev/max*145))+'px"></div>'
      +(canProfit()?'<div class="combo-bar prof" title="Net Profit '+esc(money(p.prof))+'" style="height:'+Math.max(3,Math.round(Math.abs(p.prof)/max*145))+'px"></div>':"")
      +'</div><div class="combo-label">'+esc(p.label)+"</div></div>"}).join("")+"</div></section>";
 var countryPairs=groupCount(o,function(x){return x.country}).map(function(p){
   return [p[0]+" ("+p[1]+" orders)",sum(o.filter(function(x){return x.country===p[0]}),function(x){return x.price})]
 }).sort(function(a,b){return b[1]-a[1]});
 var topProd=groupCount(o,function(x){return x.setting+" "+x.shape}).sort(function(a,b){return b[1]-a[1]}).slice(0,6);
 var partnerPairs=arr(S.partners).map(function(pt){return [pt.name+" ("+pt.country+")",Math.round(partnerStats(pt.id).earned)]});
 h+='<div class="dash-grid"><section class="dash-card"><h3>Orders by Stage</h3>'
  +donut(stages().map(function(st,i){return [st,o.filter(function(x){return num(x.stage)===i}).length]}).filter(function(p){return p[1]>0}))+"</section>"
  +'<section class="dash-card"><h3>Sales by Country</h3>'
  +countryPairs.map(function(p){return barRow(p[0],money(p[1]),Math.max.apply(null,countryPairs.map(function(x){return x[1]}).concat([1])))}).join("")
  +'<p class="muted small">Bar = order value</p></section></div>'
  +'<div class="dash-grid"><section class="dash-card"><h3>Top Products</h3><p class="muted" style="margin-top:-8px">By number of orders</p>'+bars(topProd)+"</section>"
  +'<section class="dash-card"><h3>Partner Commission Earned</h3>'+(partnerPairs.length?chartBars(partnerPairs,function(v){return money(v)}):'<p class="muted">No partners yet.</p>')+"</section></div>"
  +'<section class="dash-card"><h3>Vendor Payables by Currency</h3>'
  +(function(){var m=payablesByCurrency();var ks=Object.keys(m);return ks.length?ks.map(function(k){return '<p style="margin:6px 0"><b>'+vMoney(m[k],k)+'</b> <span class="muted">payable · ≈ '+money(m[k]/vendorFxRate(k))+' @ £1='+k+' '+vendorFxRate(k)+'</span></p>'}).join(""):'<p class="muted">No vendor payables.</p>'})()
  +'<p class="muted small">Manufacturers and diamond vendors are mostly INR (₹). Paid invoices lock the payment-day FX rate for GBP profit.</p></section>';
 return h}

function tbl(head,rows,emptyMsg){if(!rows)return '<div class="tblwrap"><div class="empty">'+esc(emptyMsg||"Nothing here yet.")+"</div></div>";
 return '<div class="tblwrap"><table><thead><tr>'+head.map(function(h){var numCls=h.charAt(0)==="#"?' class="num"':"";return "<th"+numCls+">"+esc(h.replace(/^#/,""))+"</th>"}).join("")+"</tr></thead><tbody>"+rows+"</tbody></table></div>"}
function pageHead(title,sub,actions){return '<div class="pagehead"><div><h1>'+esc(title)+"</h1>"+(sub?"<p>"+esc(sub)+"</p>":"")+'</div><div class="btnrow">'+(actions||"")+"</div></div>"}
function checklistHtml(v){
 if(v==null||v==="")return '<span class="muted">—</span>';
 var items=[];
 if(Array.isArray(v))items=v.map(function(x){if(typeof x==="object")return [str(pick(x,["label","name","item","check"],"Check")),!!pick(x,["done","ok","pass","checked","complete"],false)];return [str(x),true]});
 else if(typeof v==="object")items=Object.keys(v).map(function(k){return [k,!!v[k]]});
 else items=String(v).split(/[,;]/).map(function(x){return [x.trim(),true]});
 if(!items.length)return '<span class="muted">—</span>';
 return '<ul class="check">'+items.map(function(it){return "<li>"+(it[1]?'<span class="yes">✓</span> ':'<span class="no">○</span> ')+esc(it[0])+"</li>"}).join("")+"</ul>"}
function toast(msg,ms){var t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},ms||3200)}
async function api(path,method,body){
 var headers={"content-type":"application/json","x-detara-role":currentRole};
 if(AUTH_TOKEN)headers["authorization"]="Bearer "+AUTH_TOKEN;
 var r=await fetch(path,{method:method||"GET",headers:headers,body:body!==undefined?JSON.stringify(body):undefined});
 if(r.status===401&&path.indexOf("/api/auth/login")<0){setAuth("",null);showLogin("Your session has expired. Please sign in again.");throw new Error("Please sign in to continue.")}
 var data=null;try{data=await r.json()}catch(e){}
 if(!r.ok)throw new Error((data&&(data.error||data.message))||("Request failed ("+r.status+")"));
 return data}
function applyState(data){if(!data)return;S=data;
 ["orders","customers","vendors","cadJobs","requirements","quotes","pos","materials","qc","nc","payments","invoices","shipments","activity","notifications","products","categories","certificates","hallmarks","diamondInventory","meleeParcels","metalLedger","afterSales","returns","customs","leads","reviews","rewards","banners","pages","coupons","campaigns","creditLedger","customerMessages","meltingBatches","rateHistory","partners","partnerLeads","partnerQuotes","commissionPayouts","consultations","referrals","buybacks","ringDesigns","salespeople","salespersonPayouts"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[]});
 if(!S.rate)S.rate={};if(!Array.isArray(S.settings))S.settings=[];if(!Array.isArray(S.shapes))S.shapes=[];
}
function settingList(){return arr(S&&S.settings).map(function(s){return typeof s==="object"?s:{name:str(s),weight:3.2,melee:0,meleeMm:0}})}
function settingByName(n){return settingList().filter(function(s){return s.name===n})[0]||{name:n,weight:0,melee:0,meleeMm:0}}
async function loadState(){
 if(jobUpdateToken&&!AUTH_TOKEN){applyState(await api("/api/job-update?token="+encodeURIComponent(jobUpdateToken)));return}
 if(cadApproveToken&&!AUTH_TOKEN){applyState(await api("/api/cad-approval?token="+encodeURIComponent(cadApproveToken)));return}
 applyState(await api("/api/state"));
 if(S&&S.authUser&&!AUTH_USER)setAuth(AUTH_TOKEN,S.authUser);
}
var actChain=Promise.resolve();
function act(payload,successMsg){if(!roleGuard(actionModule(payload.type,payload)))return Promise.resolve();
 actChain=actChain.then(async function(){
  busy=true;toast('Saving… updating stage',6000);
  try{payload.action=payload.type;var res=await api("/api/action","POST",payload);
   if(res&&res.state)applyState(res.state);else await loadState();
   render();toast(successMsg||"Done — state refreshed.")}
  catch(e){toast("Error: "+e.message);try{await loadState();render()}catch(e2){}}
  busy=false});
 return actChain}


function salespersonStats(sp){
 var orders=arr(S.orders).filter(function(o){return o.salespersonId===sp.id||str(o.salesperson)===str(sp.name)});
 var month=todayStr().slice(0,7);
 var sales=sum(orders,function(o){return o.price});
 var salesMonth=sum(orders.filter(function(o){return str(o.created||o.createdAt||o.orderDate).slice(0,7)===month}),function(o){return o.price});
 var earned=sum(orders,function(o){return o.salespersonCommissionAmount!=null?o.salespersonCommissionAmount:(o.costing?o.costing.salespersonCommission:0)});
 var paidOut=sum(arr(S.salespersonPayouts).filter(function(x){return x.salespersonId===sp.id&&/Paid/.test(str(x.status))}),function(x){return x.amount});
 var target=num(sp.monthlyTarget);
 return {sp:sp,orders:orders,sales:sales,salesMonth:salesMonth,target:target,
  achievement:target>0?Math.round(salesMonth/target*1000)/10:null,
  earned:earned,paidOut:paidOut,balance:Math.max(0,earned-paidOut)}}
function salespersonTeamStats(){return salespersonList().map(salespersonStats)}
function pendingApprovalData(){
 var quotes=arr(S.partnerQuotes).filter(function(q){return /Pending Admin/.test(str(q.status))&&!(q.expiryDate&&q.expiryDate<todayStr())});
 var designs=arr(S.ringDesigns).filter(function(d){return d.status==="Quote Sent"});
 var cad=arr(S.cadJobs).filter(function(j){return j.status==="Customer Review"||(j.approval&&j.approval.status==="Pending Customer Approval")});
 return {quotes:quotes,designs:designs,cad:cad,total:quotes.length+designs.length+cad.length}}

function mySalesperson(){
 if(["Sales Executive","Sales Manager"].indexOf(currentRole)<0)return null;
 var list=arr(S.salespeople);
 return list.filter(function(sp){return sp.id===(S.mySalespersonId||(AUTH_USER&&AUTH_USER.linkedSalespersonId))})[0]
  ||list.filter(function(sp){return sp.email&&AUTH_USER&&str(sp.email).toLowerCase()===str(AUTH_USER.email).toLowerCase()})[0]
  ||list.filter(function(sp){return AUTH_USER&&str(sp.name).toLowerCase()===str(AUTH_USER.name).toLowerCase()})[0]
  ||null}
function myCommissionDashboardHtml(){
 if(["Sales Executive","Sales Manager"].indexOf(currentRole)<0)return "";
 var sp=mySalesperson();
 if(!sp)return '<section class="dash-card"><div class="dash-card-head"><div><h3>My Commission</h3>'
  +'<p class="muted" style="margin:3px 0 0">Your login is not linked to a salesperson record yet. Ask the Super Admin to link your user in Settings / Users — then your sales, commission earned, paid, balance and target will show here.</p></div></div></section>';
 var st=salespersonStats(sp);
 var payouts=arr(S.salespersonPayouts).filter(function(x){return x.salespersonId===sp.id});
 var h='<section class="dash-card"><div class="dash-card-head"><div><h3>My Commission — '+esc(sp.name)+'</h3>'
  +'<p class="muted" style="margin:3px 0 0">Your own sales and commission only'+(currentRole==="Sales Manager"?" — separate from the team figures below":"")+'. Commission '+esc(num(sp.commissionPct))+'% of paid ex-VAT value.</p></div></div>'
  +'<div class="kpis">'
  +kpi("My Sales",money(st.sales),st.orders.length+" orders","gold")
  +kpi("Sales This Month",money(st.salesMonth),st.target?("target "+money(st.target)):"target not set","")
  +kpi("Target Achieved",st.achievement==null?"—":st.achievement+"%",st.target?"monthly target":"ask admin to set target",st.achievement!=null&&st.achievement>=100?"green":"amber")
  +kpi("Commission Earned",money(st.earned),"paid ex-VAT basis","green")
  +kpi("Commission Paid",money(st.paidOut),payouts.length+" payout(s)","")
  +kpi("Commission Balance",money(st.balance),"payable to you",st.balance?"amber":"green")
  +"</div>"
  +'<h4 style="margin:16px 0 8px">My Orders & Commission</h4>'
  +tbl(["Order","Customer","Date","#Order Value","#Paid","Commission %","#Commission Earned"],
   st.orders.slice(0,20).map(function(o){return "<tr><td><b>"+esc(o.id)+"</b></td><td>"+esc(o.customer||o.customerName||"—")+"</td><td>"+esc(fmtDate(o.created||o.createdAt||o.orderDate))+'</td><td class="num">'+money(o.price)+'</td><td class="num">'+money(o.paid)+"</td><td>"+esc(num(o.salespersonCommissionPct))+'%</td><td class="num"><b>'+money(o.salespersonCommissionAmount!=null?o.salespersonCommissionAmount:(o.costing?o.costing.salespersonCommission:0))+"</b></td></tr>"}).join(""),
   "No orders assigned to you yet.")
  +'<h4 style="margin:16px 0 8px">My Commission Payout History</h4>'
  +tbl(["Date","#Amount","Method","Reference","Status"],
   payouts.slice(0,20).map(function(x){return "<tr><td>"+esc(fmtDate(x.date))+'</td><td class="num"><b>'+money(x.amount)+"</b></td><td>"+esc(x.method)+"</td><td>"+esc(x.reference||"—")+"</td><td>"+pill(x.status)+"</td></tr>"}).join(""),
   "No commission payout recorded yet.")
  +"</section>";
 return h}
function employeeCommissionCardHtml(){
 if(["Super Admin","Sales Manager","Finance Manager"].indexOf(currentRole)<0)return "";
 var stats=salespersonTeamStats();
 var h='<div class="card"><h3>Employee / Salesperson Commission Dashboard</h3>'
  +'<p class="muted">Commission % is set in Settings / Users, locked on each new order and calculated on paid ex-VAT value. It is included as a cost in order profit. Payout is recorded by the Super Admin only.</p>'
  +tbl(["Salesperson","Commission %","Monthly Target","Sales This Month","Target Achieved","#Orders","#Total Sales","#Earned","#Paid","#Balance","Admin Payout"],
   stats.map(function(st){var sp=st.sp;
    var payout=currentRole==="Super Admin"
     ?'<div style="min-width:230px"><input id="sp-payout-amount-'+esc(sp.id)+'" type="number" min="0" step="1" value="'+esc(Math.round(st.balance))+'" aria-label="Payout amount" style="width:92px"> '
      +'<select id="sp-payout-method-'+esc(sp.id)+'" aria-label="Payout method">'+opts(["Bank Transfer","Cash","UPI","PayPal"], "Bank Transfer")+'</select> '
      +'<input id="sp-payout-ref-'+esc(sp.id)+'" placeholder="Reference" aria-label="Payout reference" style="width:110px"> '
      +'<button class="btn sm" data-act="salesperson-payout" data-id="'+esc(sp.id)+'"'+(st.balance<=0?" disabled":"")+'>Pay Commission</button></div>'
     :'<span class="muted small">Super Admin payout only</span>';
    return "<tr><td><b>"+esc(sp.name)+"</b>"+(sp.active===false?' <span class="muted">(inactive)</span>':"")+"<br><span class='muted'>"+esc(sp.email||"")+"</span></td>"
     +"<td>"+esc(num(sp.commissionPct))+"%</td><td>"+(st.target?money(st.target):"Not set")+"</td><td>"+money(st.salesMonth)+"</td>"
     +"<td>"+(st.achievement==null?"—":pill(st.achievement+"%"))+"</td>"
     +'<td class="num">'+st.orders.length+'</td><td class="num">'+money(st.sales)+'</td>'
     +'<td class="num"><b>'+money(st.earned)+'</b></td><td class="num">'+money(st.paidOut)+'</td>'
     +'<td class="num"><b>'+money(st.balance)+'</b></td><td>'+payout+"</td></tr>"}).join(""),
   "No salespeople yet — add them in Settings / Users.")
  +'<h4 style="margin:16px 0 8px">Commission Payout History</h4>'
  +tbl(["Date","Salesperson","#Amount","Method","Reference","Status"],
   arr(S.salespersonPayouts).slice(0,20).map(function(x){return "<tr><td>"+esc(fmtDate(x.date))+"</td><td><b>"+esc(x.salespersonName)+'</b></td><td class="num">'+money(x.amount)+"</td><td>"+esc(x.method)+"</td><td>"+esc(x.reference||"—")+"</td><td>"+pill(x.status)+"</td></tr>"}).join(""),
   "No salesperson commission payout recorded yet.")
  +"</div>";
 return h}
function salesManagerDashboardHtml(){
 if(["Super Admin","Sales Manager"].indexOf(currentRole)<0)return "";
 var stats=salespersonTeamStats();
 var teamSales=sum(stats,function(st){return st.sales});
 var teamMonth=sum(stats,function(st){return st.salesMonth});
 var teamTarget=sum(stats,function(st){return st.target});
 var earned=sum(stats,function(st){return st.earned});
 var paidOut=sum(stats,function(st){return st.paidOut});
 var balance=sum(stats,function(st){return st.balance});
 var pending=pendingApprovalData();
 var h='<section class="dash-card"><div class="dash-card-head"><div><h3>Sales Manager Dashboard — Team Sales & Approvals</h3>'
  +'<p class="muted" style="margin:3px 0 0">Team sales, salesperson commission, monthly target achievement and pending quote/order approvals.</p></div>'
  +'<button class="btn outline sm" data-act="goto" data-id="Sales Partners">Open Commission Dashboard</button></div>'
  +'<div class="kpis">'
  +kpi("Team Sales",money(teamSales),stats.reduce(function(a,st){return a+st.orders.length},0)+" orders","gold")
  +kpi("Sales This Month",money(teamMonth),teamTarget?("target "+money(teamTarget)):"target not set","")
  +kpi("Target Achieved",teamTarget?Math.round(teamMonth/teamTarget*1000)/10+"%":"—",teamTarget?"monthly team target":"set targets in Settings / Users",teamTarget&&teamMonth>=teamTarget?"green":"amber")
  +kpi("Commission Earned",money(earned),"paid ex-VAT basis","green")
  +kpi("Commission Paid",money(paidOut),"admin payouts","")
  +kpi("Commission Balance",money(balance),"payable to team",balance?"amber":"green")
  +kpi("Pending Approvals",pending.total,pending.quotes.length+" quotes · "+pending.cad.length+" CAD orders · "+pending.designs.length+" ring quotes",pending.total?"amber":"green")
  +"</div>"
  +tbl(["Salesperson","Commission %","Monthly Target","Sales This Month","Achieved","#Orders","#Team Sales","#Commission Earned","#Paid","#Balance"],
   stats.map(function(st){return "<tr><td><b>"+esc(st.sp.name)+"</b>"+(st.sp.active===false?' <span class="muted">(inactive)</span>':"")+"</td>"
    +"<td>"+esc(num(st.sp.commissionPct))+"%</td><td>"+(st.target?money(st.target):"Not set")+"</td><td>"+money(st.salesMonth)+"</td>"
    +"<td>"+(st.achievement==null?"—":pill(st.achievement+"%"))+'</td><td class="num">'+st.orders.length+'</td>'
    +'<td class="num">'+money(st.sales)+'</td><td class="num"><b>'+money(st.earned)+'</b></td>'
    +'<td class="num">'+money(st.paidOut)+'</td><td class="num"><b>'+money(st.balance)+"</b></td></tr>"}).join(""),
   "No salespeople yet — Super Admin can add them in Settings / Users.")
  +'<div class="dash-grid" style="margin-top:14px"><section class="dash-card"><h3>Pending Quote Approvals ('+(pending.quotes.length+pending.designs.length)+')</h3>'
  +(pending.quotes.length||pending.designs.length?tbl(["Quote","Customer / Partner","#Value","Expiry / Status",""],
     pending.quotes.map(function(q){return "<tr><td><b>"+esc(q.id)+"</b></td><td>"+esc(q.customerName)+"<br><span class='muted'>"+esc(q.partnerName||q.partnerId)+'</span></td><td class="num">'+money(q.total)+"</td><td>"+esc(q.expiryDate||"")+"<br>"+pill(q.status)+'</td><td><button class="btn outline sm" data-act="goto" data-id="Sales Partners">View</button></td></tr>'}).join("")
     +pending.designs.map(function(d){return "<tr><td><b>"+esc(d.designCode||d.id)+"</b></td><td>"+esc(d.customerName||d.customerId||"Ring Builder")+'<br><span class="muted">Ring Builder quote</span></td><td class="num">'+money(d.price)+"</td><td>"+pill(d.status)+'</td><td><button class="btn outline sm" data-act="goto" data-id="Ring Builder">View</button></td></tr>'}).join(""),"")
    :'<p class="muted">No quote approval pending. ✓</p>')
  +'</section><section class="dash-card"><h3>Pending Order / CAD Approvals ('+pending.cad.length+')</h3>'
  +(pending.cad.length?tbl(["Order","Customer","Salesperson","Status",""],
     pending.cad.map(function(j){var o=byId(S.orders,j.orderId)||{};return "<tr><td><b>"+esc(j.orderId)+"</b></td><td>"+esc(o.customer||o.customerName||"—")+"</td><td>"+esc(o.salesperson||"—")+"</td><td>"+pill("Waiting for Customer Approval")+'</td><td><button class="btn outline sm" data-act="open-order" data-id="'+esc(j.orderId)+'">Open Order</button></td></tr>'}).join(""),"")
    :'<p class="muted">No order CAD approval pending. ✓</p>')
  +"</section></div></section>";
 return h}

/* ---------- Dashboard ---------- */
function vDashboard(){
 var o=S.orders;
 var inProd=o.filter(function(x){var n=low(stageName(x));return !isDelivered(x)&&!/qc|quality|dispatch|ready|deliver/.test(n)}).length;
 var qcPend=o.filter(function(x){return /qc|quality/.test(low(stageName(x)))}).length+
   S.qc.filter(function(x){return /pending|awaiting|open/.test(low(pick(x,["status","result"],"")))}).length;
 var ready=o.filter(function(x){return /dispatch|ready/.test(low(stageName(x)))||/ready/.test(low(orderStatus(x)))}).length;
 var overdue=o.filter(isOverdue);
 var revenue=sum(o,function(x){return x.price});
 var profit=sum(o,function(x){return num(x.price)-num(pick(x,["estCost","estimatedCost"],0))});
 var netProfit=sum(o,function(x){return x.costing?num(x.costing.netProfit):0});
 var netRevenue=sum(o,function(x){return x.costing?num(x.costing.netRevenue):0});
 var lossOrders=o.filter(function(x){return x.costing&&x.costing.loss});
 var lowMarginOrders=o.filter(function(x){return x.costing&&x.costing.lowMargin});
 var outstanding=sum(o,balance);
 var urgent=o.filter(function(x){return /urgent|high/.test(low(x.priority))&&!isDelivered(x)});
 var openNc=S.nc.filter(function(x){return !/closed|resolved|done/.test(low(x.status))});
 var h=pageHead("Dashboard","DETARA made-to-order operations at a glance · "+todayStr(),
   '<button class="btn outline" data-act="goto" data-id="Today">Today Alerts</button><button class="btn outline" data-act="goto" data-id="Reports">Reports</button><button class="btn" data-act="goto-new-order">+ New Order</button>');
 h+='<section class="dash-hero"><div><small>DETARA Operations</small><h2>Revenue, production and delivery — one clear view.</h2><p>Canvas, ink and gold. Live order, stage, country and profit signals for the team.</p></div>'
  +'<div class="dash-hero-stat"><small>Revenue</small><b>'+money(revenue)+'</b><span>order value</span></div>'
  +(canProfit()?'<div class="dash-hero-stat"><small>Net Profit</small><b>'+money(netProfit)+'</b><span>'+(netRevenue?Math.round(netProfit/netRevenue*1000)/10+"% net margin":"admin only")+'</span></div>'
    :'<div class="dash-hero-stat"><small>Active Orders</small><b>'+o.filter(function(x){return !isDelivered(x)}).length+'</b><span>in progress</span></div>')
  +'<div class="dash-hero-stat"><small>Outstanding</small><b>'+money(outstanding)+'</b><span>customer balance</span></div></section>';
 h+='<div class="kpis dash-kpis">'
  +kpiLink("Total Orders",o.length,S.customers.length+" customers","gold","Orders")
  +kpiLink("Customers",S.customers.length,"total customers","","Customers")
  +kpiLink("In Production",inProd,"CAD → Polishing","","Production")
  +kpiLink("QC Pending",qcPend,"awaiting inspection","gold","QC")
  +kpiLink("Ready / Dispatch",ready,"ready to ship","green","Shipping")
  +kpiLink("Overdue",overdue.length,overdue.length?"needs attention":"on schedule",overdue.length?"red":"green","Orders","overdue")
  +kpiLink("Revenue",money(revenue),"order value","gold","Finance")
  +(canProfit()?kpiLink("Est. Profit",money(profit),revenue?Math.round(profit/revenue*100)+"% margin":"","Finance")
  +kpiLink("Net Profit (Admin)",money(netProfit),(netRevenue?Math.round(netProfit/netRevenue*1000)/10+"% net margin":"")+" · admin only",netProfit<0?"red":"green","Profit & Costing")
  +kpi("Loss / Low-Margin Orders",lossOrders.length+" / "+lowMarginOrders.length,"margin <30% alert",lossOrders.length?"red":"gold"):"")
  +kpiLink("Products",arr(S.products).length,arr(S.products).filter(function(p){return p.status==="Live"}).length+" live · "+arr(S.categories).length+" categories","gold","Products")
  +kpiLink("Outstanding",money(outstanding),"customer balance",outstanding?"red":"green","Finance")
  +kpiLink("Buyback Receivable",money(sum(arr(S.buybacks).filter(function(b){return b.receiptStatus==="Awaiting Payment"}),function(b){return b.resaleValue})),"payment due from vendor",arr(S.buybacks).some(function(b){return b.receiptStatus==="Awaiting Payment"})?"red":"green","Finance")
  +kpiLink("Buyback Profit",money(sum(arr(S.buybacks).filter(function(b){return b.status==="Closed"}),function(b){return b.profitLoss})),"closed buyback P/L","green","Reports")
  +kpiLink("Shipping Delays",arr(S.shipments).filter(function(x){return x.trackingStatus==="Delay"||x.delayed}).length,arr(S.shipments).some(function(x){return x.trackingStatus==="Delay"||x.delayed})?"follow up with courier today":"no parcel delayed",arr(S.shipments).some(function(x){return x.trackingStatus==="Delay"||x.delayed})?"red":"green","Shipping")
  +"</div>";
 h+=myCommissionDashboardHtml();
 h+=salesManagerDashboardHtml();
 h+=dashCharts(o);
 var alerts="";
 overdue.slice(0,6).forEach(function(x){alerts+='<div class="alert red"><span>⚠</span><span><b>'+esc(x.id)+"</b> overdue — delivery was "+esc(fmtDate(x.delivery))+" · "+esc(spec(x))+' <a href="#" data-act="open-order" data-id="'+esc(x.id)+'">Open</a></span></div>'});
 urgent.slice(0,6).forEach(function(x){if(isOverdue(x))return;alerts+='<div class="alert amber"><span>◆</span><span><b>'+esc(x.id)+"</b> "+esc(str(x.priority))+" priority · "+esc(stageName(x))+" · due "+esc(fmtDate(x.delivery))+' <a href="#" data-act="open-order" data-id="'+esc(x.id)+'">Open</a></span></div>'});
 openNc.slice(0,6).forEach(function(x){alerts+='<div class="alert red"><span>✕</span><span>Non-conformance <b>'+esc(str(pick(x,["id"],"NC")))+"</b> "+esc(str(pick(x,["issue","type","description","title"],"")))+" · order "+esc(str(pick(x,["orderId","order"],"—")))+" · "+pill(x.status)+"</span></div>"});
 arr(S.certificates).filter(function(c){return c.mismatch}).slice(0,3).forEach(function(c){alerts+='<div class="alert red"><span>⚠</span><span>Certificate mismatch <b>'+esc(c.certNo)+"</b> vs D–G/VVS claim · order "+esc(c.orderId)+' <a href="#" data-act="goto" data-id="Certificates">Certificates</a></span></div>'});
 arr(S.hallmarks).filter(function(x){return x.required&&x.status!=="Hallmarked"}).slice(0,3).forEach(function(x){alerts+='<div class="alert amber"><span>⬣</span><span>Hallmark pending <b>'+esc(x.id)+"</b> ("+esc(x.status)+") — dispatch blocked · order "+esc(x.orderId)+' <a href="#" data-act="goto" data-id="Hallmarking">Hallmarking</a></span></div>'});
 S.orders.filter(function(o){var r=typeof proposalRisk==="function"?proposalRisk(o):null;return r&&r.level!=="green"}).slice(0,4).forEach(function(o){var r=proposalRisk(o);alerts+='<div class="alert '+(r.level==="red"?"red":"amber")+'"><span>♥</span><span><b>'+esc(o.id)+"</b> "+esc(r.label)+" — proposal "+esc(fmtDate(o.proposalDate))+' <a href="#" data-act="goto" data-id="Proposal Deadlines">Proposal Deadlines</a></span></div>'});
 arr(S.meleeParcels).filter(function(m){return m.lowStock}).slice(0,2).forEach(function(m){alerts+='<div class="alert amber"><span>◆</span><span>Low melee stock <b>'+esc(m.origin)+" "+fmtN(m.sizeMm,1)+"mm</b> — "+fmtN(m.weightCt,1)+'ct left <a href="#" data-act="goto" data-id="Diamond Inventory">Diamond Inventory</a></span></div>'});
 if(canProfit())lossOrders.slice(0,4).forEach(function(x){alerts+='<div class="alert red"><span>£</span><span>Loss order <b>'+esc(x.id)+"</b> net "+money(x.costing.netProfit)+" ("+esc(x.costing.marginPct)+"%) · Model "+esc(x.costing.routeModel)+' <a href="#" data-act="goto" data-id="Profit & Costing">Profit & Costing</a></span></div>'});
 if(canProfit())lowMarginOrders.filter(function(x){return !x.costing.loss}).slice(0,3).forEach(function(x){alerts+='<div class="alert amber"><span>£</span><span>Low margin <b>'+esc(x.id)+"</b> "+esc(x.costing.marginPct)+"% (floor 30%) · net "+money(x.costing.netProfit)+"</span></div>"});
 if(S.goldAlert&&S.goldAlert.alert)alerts+='<div class="alert amber"><span>◆</span><span><b>Gold rate alert:</b> '+esc(S.goldAlert.message)+' Current £'+esc(S.goldAlert.current)+'/g <a href="#" data-act="goto" data-id="Settings / Rate Card">Settings</a></span></div>';
 arr(S.consultations).filter(function(c){return c.status==="Requested"||(c.status==="Confirmed"&&c.date<=todayStr())}).slice(0,3).forEach(function(c){alerts+='<div class="alert blue"><span>◉</span><span>Consultation <b>'+esc(c.customerName)+'</b> — '+esc(c.channel)+' · '+esc(c.topic)+' · '+esc(fmtDate(c.date))+' '+esc(c.time)+' · '+pill(c.status)+' <a href="#" data-act="goto" data-id="Consultations">Consultations</a></span></div>'});
 if(typeof anniversaryList==="function")anniversaryList().slice(0,3).forEach(function(x){alerts+='<div class="alert blue"><span>♥</span><span>Anniversary in '+x.days+' days — <b>'+esc(x.customer.name)+'</b> ('+esc(fmtDate(x.customer.anniversary))+') — send a greeting / next-piece suggestion <a href="#" data-act="goto" data-id="Growth">Growth</a></span></div>'});
 arr(S.buybacks).filter(function(b){return b.receiptStatus==="Awaiting Payment"}).slice(0,3).forEach(function(b){alerts+='<div class="alert amber"><span>£</span><span><b>'+esc(b.id)+'</b> buyback payment awaited — '+money(b.resaleValue)+' from '+esc(str(b.resaleParty||"vendor"))+' <a href="#" data-act="goto" data-id="Returns & Buyback">Returns & Buyback</a></span></div>'});
 arr(S.shipments).filter(function(x){return x.trackingStatus==="Delay"||x.delayed}).slice(0,4).forEach(function(x){alerts+='<div class="alert red"><span>⚠</span><span><b>Shipping delay '+esc(x.orderId)+'</b> · '+esc(str(x.courier||"Courier"))+" "+esc(str(x.trackingNumber||"tracking pending"))+" — "+esc(str(x.delayReason||"Courier delay — follow up with the carrier."))+' <a href="#" data-act="goto" data-id="Shipping">Shipping</a></span></div>'});
 if(!alerts)alerts='<div class="alert blue"><span>✓</span><span>No overdue orders, urgent jobs or open non-conformances. All clear.</span></div>';
 var feed=S.activity.slice(0,10).map(function(a){
   return '<li><span class="dot"></span><span style="flex:1">'+esc(str(pick(a,["text","message","action","description","event"],"Activity")))
    +(pick(a,["orderId","order"],"")?' <span class="muted">· '+esc(str(pick(a,["orderId","order"],"")))+"</span>":"")
    +(pick(a,["user","actor","by"],"")?' <span class="muted">· '+esc(str(pick(a,["user","actor","by"],"")))+"</span>":"")
    +"</span><time>"+esc(fmtDate(pick(a,["at","time","date","created"],"")))+"</time></li>"}).join("");
 h+='<div class="dash-grid"><section class="dash-card"><h3>Alerts</h3>'+alerts+'</section>'
  +'<section class="dash-card"><h3>Recent Activity</h3>'+(feed?'<ul class="feed">'+feed+"</ul>":'<p class="muted">No activity recorded yet.</p>')+"</section></div>";
 var stuck=o.filter(function(x){return x.stuck}).sort(function(a,b){return num(b.daysInStage)-num(a.daysInStage)});
 h+='<section class="dash-card"><h3>Stuck Orders — 2+ days in stage ('+stuck.length+')</h3>'
  +(stuck.length?tbl(["Order","Customer","Stage","#Days in Stage","Entered","Delivery",""],stuck.slice(0,10).map(function(x){
     return "<tr><td><span class='strong'>"+esc(x.id)+"</span></td><td>"+esc(str(x.customer||x.customerName))+"</td><td>"+pill(stageName(x))
     +'</td><td class="num"><b style="color:var(--red)">'+esc(str(x.daysInStage))+" days</b></td><td>"+esc(fmtDate(x.stageEnteredAt))+"</td><td>"+esc(fmtDate(x.delivery))
     +'</td><td><button class="btn outline sm" data-act="open-order" data-id="'+esc(x.id)+'">Open</button></td></tr>'}).join(""),"")
   :'<p class="muted">No order has been in the same stage for more than 2 days. ✓</p>')+"</section>";
 h+='<section class="dash-card"><h3>Latest Orders</h3></section>'+orderTable(o.slice(0,6));
 return h}
/* ---------- Orders ---------- */
var jobSheetOrderId=null,jobSheetBack="Orders";
function orderImages(o){
 var out=[],seen={};
 function push(src,label){src=str(src);if(src&&!seen[src]){seen[src]=1;out.push({src:src,label:label})}}
 related(S.cadJobs,o.id).forEach(function(j){arr(j.renders).forEach(function(r){push(r.src||r.url||r,"CAD Render")})});
 var prods=arr(S.products).filter(function(p){return arr(p.images).length||p.imageUrl});
 var item=arr(o.items)[0]||{};
 var match=prods.filter(function(p){return String(p.id)===String(o.productId||item.productId)||String(p.sku)===String(o.sku||item.sku)})[0]
  ||prods.filter(function(p){return str(p.setting)===str(o.setting)&&str(p.shape)===str(o.shape)})[0]
  ||prods.filter(function(p){return str(p.setting)===str(o.setting)})[0];
 if(match)arr(match.images).forEach(function(src){push(src,"Product Photo")});
 if(match&&match.imageUrl)push(match.imageUrl,"Product Photo");
 arr(o.images).forEach(function(src){push(src,"Product Photo")});
 arr(o.routePhotos).forEach(function(ph){push(ph.src||ph,"Production Photo"+(ph.step?" — "+ph.step:""))});
 if(!out.some(function(i){return i.label==="Product Photo"})&&typeof FIG!=="undefined"&&FIG){
  var keys=["prod0","prod1","prod2","prod3"],hsh=0,seed=str(o.setting)+str(o.shape);
  for(var i=0;i<seed.length;i++)hsh=(hsh+seed.charCodeAt(i))%keys.length;
  if(FIG[keys[hsh]])push(FIG[keys[hsh]],"Product Photo")}
 return out}
function orderThumb(o,size){
 size=size||52;var imgs=orderImages(o);
 if(imgs.length)return '<img src="'+esc(imgs[0].src)+'" alt="'+esc(imgs[0].label)+'" title="'+esc(imgs[0].label)+'" style="width:'+size+'px;height:'+size+'px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#111;flex:none">';
 return '<span title="No photo yet" style="width:'+size+'px;height:'+size+'px;border-radius:10px;border:1px solid var(--line);background:var(--stone);display:inline-flex;align-items:center;justify-content:center;color:var(--gold-d);font-size:20px;flex:none">◆</span>'}
function orderGallery(o){
 var imgs=orderImages(o);
 if(!imgs.length)return '<div class="card"><h3>Product Photos & CAD Renders</h3><p class="muted">No product photo or CAD render yet. Upload renders in the CAD tab.</p></div>';
 return '<div class="card"><h3>Product Photos & CAD Renders</h3>'
  +'<img src="'+esc(imgs[0].src)+'" alt="'+esc(imgs[0].label)+'" style="width:100%;max-height:340px;object-fit:cover;border-radius:12px;border:1px solid var(--line);background:#111">'
  +'<p class="muted" style="margin:6px 0">'+esc(imgs[0].label)+' — primary image'+(imgs[0].label==="CAD Render"?" (custom design)":"")+'</p>'
  +(imgs.length>1?'<div style="display:flex;gap:8px;flex-wrap:wrap">'+imgs.map(function(im){return '<span style="text-align:center"><img src="'+esc(im.src)+'" alt="'+esc(im.label)+'" style="width:76px;height:76px;object-fit:cover;border-radius:9px;border:1px solid var(--line);background:#111;display:block"><small class="muted">'+esc(im.label)+"</small></span>"}).join("")+"</div>":"")
  +"</div>"}
function docHead(title,sub){return '<div class="dochead"><div class="doclogo"><div><svg xmlns="http://www.w3.org/2000/svg" viewBox="121 388 1296 295" class="doc-logo-svg" role="img" aria-label="DETARA"><title>DETARA</title><path fill="#000" fill-rule="evenodd" d="M122 393H233.4C300.4 394.8 351.1 438.3 351 504.9C350.8 572.5 299.2 617.4 224.2 618H123.4V615.6C139.5 613.8 146.5 604.1 146.1 589.7V420.2C145.3 403.6 138.4 398.5 121.7 395.9ZM186.7 401.4H221.3C267.5 404.3 304.9 444 306.9 506.1C306.3 569.8 267.8 611 218.5 610H192Q186.9 609.2 186.8 602.8ZM358.9 393H512.2L518.1 436.8H514.4C504.1 411.3 487.1 400 455.8 401.3H428Q419.8 399.9 421.1 408.1V602.9Q421.2 610.6 428 609.9H477.3C511.3 604.8 524.6 594.6 542.6 567.5L546.1 568.4L534.7 618.1H358.8V615.4C375.9 613.1 381.5 603.2 381.5 589.8V420.3C381.7 402.9 375 398.3 359.2 395.8ZM424.1 496.8H458.7C477.8 494.9 488.1 486.3 491 471.8H494V527H490.8C486 511.9 479.1 506.7 458.5 505H424.1ZM546.2 393H731.5L741.8 438.7L738.1 439.8C720.3 414 706 400.7 681.9 401.4H661.3V590.2C661.3 605.1 667.5 613.5 683.6 615.3V618H597.1V615.4C612.9 612.9 619.2 604.9 619.3 590.1V401.3H595.2C573.1 401.3 554.7 412.7 539.6 439.8L535.4 438.7ZM816.7 388.4L915.9 595.6C921.3 610 930.6 613.4 938.7 615.2V618H852.9V615.5C865.7 613.4 868.7 607.1 869.2 601.8C870.4 596 867.3 589.6 865.6 585.8L846.8 543.7H760.3L742 584.5C740.6 588.7 739.2 594 739.9 598.8C740.2 607.7 748 614.1 759.7 615.5V618H698.6V615.3C710.3 613.9 717.5 604.2 724.6 589.9ZM803.1 448.2L764.4 534.4H842.6ZM938.5 393H1059.8C1103.5 397.8 1133.6 416.6 1133.9 451.9C1134.5 485.4 1106.9 505.6 1068.5 511.9C1080 520.1 1090.1 532 1111.3 558.5L1163.5 619.7C1198.6 657.2 1230.7 672.6 1263.4 676H1283.8V677.9C1272 681 1262.1 682 1251.9 682.3C1209.5 683.1 1175.9 667.2 1144.9 642.4C1126.8 628.1 1109 608.3 1088.3 584.2L1045.7 530.8C1035.5 517 1029.4 513.3 1016.3 512.4V507.8H1030.1C1066.5 509.1 1089.2 489.3 1090 454.8C1090 420 1067.7 403.3 1039.4 401.4H1000.1V590.2C1000.2 604.8 1007.4 613.8 1023.8 615.3V618H943.1V615.3C956.4 613.5 961.8 603.2 961.2 589.8V420.2C961.4 403.1 953.9 398.3 938.5 395.5ZM1293.2 389.1L1391.1 596.1C1398.3 610.7 1406.6 613.6 1416.6 615.4V618H1327.9V615.6C1340.8 613.2 1343.6 606.5 1343.9 601.6C1344.7 596.1 1342.5 590.6 1340.7 586.6L1320.8 543.7H1233.9L1216 583.2C1213.9 589.2 1212.4 593.9 1213.2 598.8C1214.3 607.4 1220.3 613.7 1233.4 615.4V618H1172.4V615.7C1185.5 613.1 1191.1 603.7 1198.7 589.4ZM1277.6 448.7L1238 534.4H1316.8Z"/></svg><div class="docsub">Fine Diamond Jewellery</div></div></div><div class="doctitle"><h2>'+esc(title)+'</h2><div>'+esc(sub||"")+'</div></div></div>'}
function docFoot(note){return '<div class="docfoot"><span>'+esc(note||"Thank you for choosing DETARA.")+'</span><span>www.detara.store · Made to order</span></div>'}
function stageCheckBtn(o,r){
`;
