export const HTML1 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DETARA ERP</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Libre+Caslon+Display&display=swap" rel="stylesheet">
<style>
:root{--canvas:#F9F7F4;--ink:#1A1918;--char:#25231F;--stone:#EFECE6;--sand:#E6DED2;--gold:#B49C71;--gold-d:#967F56;--muted:#6E675D;--line:#DDD6C9;--white:#FFFDF9;--green:#3E7A4E;--green-bg:#E2EEE3;--red:#A83A32;--red-bg:#F6E0DD;--amber:#96690F;--amber-bg:#F5EAD2;--blue:#3D5A78;--blue-bg:#E1E9F1}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;background:var(--canvas);color:var(--ink);font-size:14px;line-height:1.45}
h1,h2,h3,.serif{font-family:Georgia,"Times New Roman",serif;font-weight:500;letter-spacing:.02em}
h1{font-size:27px;margin:0}h2{font-size:21px;margin:0 0 4px}h3{font-size:16px;margin:0 0 10px}
a{color:var(--gold-d)}button{font-family:inherit;cursor:pointer}
.layout{display:flex;min-height:100vh}
/* Sidebar */
.side{width:234px;flex:0 0 234px;background:var(--char);color:#EDE8DE;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow-y:auto}
.brand{padding:24px 20px 16px;border-bottom:1px solid #3A372F}
.brand .logo{display:block}.brand-logo-svg{display:block;width:168px;max-width:100%;height:auto}.login-logo-svg{display:block;width:210px;max-width:80%;height:auto;margin:0 auto}
.brand .sub{font-size:10px;letter-spacing:3px;color:var(--gold);margin-top:5px;text-transform:uppercase}
.nav{padding:12px 10px;display:flex;flex-direction:column;gap:2px}
.nav button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;color:#CFC8B9;padding:9px 11px;border-radius:8px;font-size:13.5px}
.nav button:hover{background:#322F28;color:#fff}
.nav button.on{background:var(--gold);color:#fff}
.nav .ic{width:18px;text-align:center;font-size:13px;flex:0 0 18px}
.nav .ct{margin-left:auto;background:#3A372F;color:#D8D0BF;font-size:11px;padding:1px 7px;border-radius:10px}
.nav button.on .ct{background:rgba(255,255,255,.25);color:#fff}
.nav .grp{font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:#8A8271;padding:14px 11px 4px}
.side .foot{margin-top:auto;padding:16px 20px;border-top:1px solid #3A372F;font-size:11.5px;color:#9A937F;line-height:1.6}
/* Main */
.mainwrap{flex:1;min-width:0;display:flex;flex-direction:column}
.topbar{position:sticky;top:0;z-index:30;background:rgba(249,247,244,.96);backdrop-filter:blur(10px);border-bottom:1px solid var(--line);box-shadow:0 1px 0 rgba(180,156,113,.12);padding:11px 22px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.topbar .ttl{min-width:150px}.topbar .ttl small{display:block;color:var(--gold);font-size:10px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase}
.search{flex:1;min-width:220px;max-width:520px;position:relative}
.search svg{position:absolute;left:14px;top:50%;width:17px;height:17px;transform:translateY(-50%);color:var(--muted);pointer-events:none}
.topbar .search input{width:100%;height:42px;padding:10px 42px 10px 42px;border:1px solid var(--sand);border-radius:999px;background:var(--white);font-size:13.5px;color:var(--ink);box-shadow:0 1px 3px rgba(26,25,24,.05);outline:none;transition:border-color .15s,box-shadow .15s}
.search input::placeholder{color:#9A948B}
.search input:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(180,156,113,.18),0 2px 8px rgba(26,25,24,.06)}
.search kbd{position:absolute;right:12px;top:50%;transform:translateY(-50%);min-width:22px;height:22px;padding:0 6px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;background:var(--canvas);color:var(--muted);font:600 11px "DM Sans",sans-serif;pointer-events:none}
.badge-live{background:var(--green);color:#fff;font-size:10.5px;font-weight:800;letter-spacing:2px;padding:4px 10px;border-radius:12px}
.user-chip{background:transparent;border:0;color:var(--muted);font-size:12.5px;font-weight:600;padding:4px 2px;white-space:nowrap}
.topbar #roleSwitchWrap{color:var(--muted);font-size:12px;font-weight:600;white-space:nowrap}
.topbar #roleSwitch{height:38px;border:1px solid var(--line);border-radius:10px;background:var(--white);padding:0 30px 0 10px}
main{padding:22px;max-width:1440px;width:100%;margin:0 auto}
.pagehead{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.pagehead p{margin:2px 0 0;color:var(--muted);font-size:13px}
/* Cards, KPIs, bars */
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:var(--white);border:1px solid var(--line);border-top:3px solid var(--sand);border-radius:12px;padding:14px 16px}
.kpi.gold{border-top-color:var(--gold)}.kpi.red{border-top-color:var(--red)}.kpi.green{border-top-color:var(--green)}
.kpi b{font-family:Georgia,serif;font-size:25px;font-weight:500;display:block;line-height:1.15}
.kpi span{color:var(--muted);font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase}
.kpi small{display:block;color:var(--muted);margin-top:3px;font-size:11.5px}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;margin-bottom:14px}
.grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;margin-bottom:14px}
.card{background:var(--white);border:1px solid var(--line);border-radius:12px;padding:16px;margin-bottom:14px}
.card.flush{padding:0;overflow:hidden}
.card h3{padding-bottom:8px;border-bottom:1px solid var(--stone)}
.barrow{display:flex;align-items:center;gap:10px;margin:8px 0;font-size:12.5px}
.barrow .bl{flex:0 0 128px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.barrow .bt{flex:1;background:var(--stone);border-radius:6px;height:15px;overflow:hidden}
.barrow .bf{height:100%;background:linear-gradient(90deg,var(--gold),#CDBA93);border-radius:6px;min-width:2px;transition:width .4s}
.barrow .bf.dark{background:linear-gradient(90deg,#4A463E,var(--char))}
.barrow .bf.red{background:linear-gradient(90deg,#C05A50,var(--red))}
.barrow .bf.green{background:linear-gradient(90deg,#6FA37E,var(--green))}
.barrow .bv{flex:0 0 44px;text-align:right;font-weight:600}
/* Tables */
.tblwrap{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--white);margin-bottom:14px}
.tblwrap .card,.card .tblwrap{border:0;margin:0}
table{width:100%;border-collapse:collapse;min-width:640px}
th,td{padding:9px 12px;text-align:left;border-bottom:1px solid var(--stone);vertical-align:top;font-size:13px}
th{background:var(--stone);font-size:10.5px;letter-spacing:1.4px;text-transform:uppercase;color:var(--muted);white-space:nowrap}
tr.click{cursor:pointer}tr.click:hover td{background:#FBF8F1}
tr:last-child td{border-bottom:0}
td.num,th.num{text-align:right}.muted{color:var(--muted);font-size:12px}.small{font-size:12px}
.strong{font-weight:600}.nowrap{white-space:nowrap}.empty{padding:26px;text-align:center;color:var(--muted)}
/* Pills + buttons */
.pill{display:inline-block;padding:2px 9px;border-radius:12px;background:var(--sand);color:#5C5342;font-size:11.5px;font-weight:600;white-space:nowrap}
.pill.green{background:var(--green-bg);color:var(--green)}.pill.red{background:var(--red-bg);color:var(--red)}
.pill.amber{background:var(--amber-bg);color:var(--amber)}.pill.blue{background:var(--blue-bg);color:var(--blue)}
.pill.gold{background:#EFE6D2;color:var(--gold-d)}.pill.dark{background:var(--char);color:#fff}
.btn{background:var(--gold);color:#fff;border:1px solid var(--gold);padding:8px 16px;border-radius:22px;font-size:13px;font-weight:600;letter-spacing:.3px}
.btn:hover{background:var(--gold-d)}
.btn.outline{background:transparent;color:var(--ink);border-color:#C9C0AC}.btn.outline:hover{background:var(--stone)}
.btn.dark{background:var(--char);border-color:var(--char)}.btn.danger{background:transparent;color:var(--red);border-color:#D9A49E}
.btn.sm{padding:4px 11px;font-size:12px}.btn:disabled{opacity:.45;cursor:not-allowed}
.btnrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
/* Forms */
.toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:14px}
.field{display:flex;flex-direction:column;gap:4px;min-width:140px}
.field.grow{flex:1}
label{font-size:10.5px;letter-spacing:1.4px;text-transform:uppercase;color:var(--muted);font-weight:600}
select,input[type=text],input[type=number],input[type=search],input[type=email],input[type=date],input[type=time],input[type=tel],textarea{padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:var(--white);font-family:inherit;font-size:13.5px;color:var(--ink)}
input[type=date],input[type=time]{cursor:pointer;color-scheme:light;min-height:40px}
input[type=date]::-webkit-calendar-picker-indicator,input[type=time]::-webkit-calendar-picker-indicator{cursor:pointer;opacity:.8;padding:2px}
select:focus,input:focus{outline:2px solid var(--sand);border-color:var(--gold)}
.formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.addrblock{border:1px solid var(--line);border-radius:12px;padding:14px;margin-top:14px;background:#FCFAF5}
.addrblock>h4{margin:0 0 10px;font-size:14px}
.checkrow{display:flex;gap:10px;align-items:center;min-height:44px;margin-top:12px;cursor:pointer;font-size:13.5px;color:var(--ink);letter-spacing:0;text-transform:none;font-weight:600}
.checkrow input[type=checkbox]{width:20px;height:20px;flex:0 0 20px;accent-color:var(--gold-d,#967F56);margin:0}
.addrview{line-height:1.55;overflow-wrap:anywhere}
.pricebox{background:var(--char);color:#F3EEE2;border-radius:12px;padding:16px 18px;display:flex;gap:22px;flex-wrap:wrap;align-items:center;margin:14px 0}
.pricebox .total{font-family:Georgia,serif;font-size:32px;color:#fff}
.pricebox small{color:#B9B09A;letter-spacing:1.5px;text-transform:uppercase;font-size:10px;display:block}
.pricebox .part b{font-size:16px}
/* Alerts + feed */
.alert{display:flex;gap:10px;padding:10px 12px;border-radius:9px;margin-bottom:8px;font-size:13px;align-items:flex-start}
.alert.red{background:var(--red-bg)}.alert.amber{background:var(--amber-bg)}.alert.blue{background:var(--blue-bg)}
.feed{list-style:none;margin:0;padding:0}
.feed li{padding:9px 2px;border-bottom:1px solid var(--stone);font-size:13px;display:flex;gap:10px}
.feed li:last-child{border-bottom:0}
.feed .dot{flex:0 0 8px;width:8px;height:8px;border-radius:50%;background:var(--gold);margin-top:6px}
.feed time{color:var(--muted);font-size:11.5px;white-space:nowrap}
/* Board */
.board{display:flex;gap:12px;overflow-x:auto;padding-bottom:10px;align-items:flex-start}
.col{flex:0 0 238px;background:var(--stone);border:1px solid var(--line);border-radius:12px;padding:10px;min-height:120px}
.col h4{margin:2px 2px 10px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:var(--muted);display:flex;justify-content:space-between}
.ocard{background:var(--white);border:1px solid var(--line);border-radius:10px;padding:11px 12px;margin-bottom:9px;box-shadow:0 1px 3px rgba(37,35,31,.06)}
.ocard.late{border-color:#D9A49E;background:#FDF4F2}
.ocard .oid{font-weight:700;font-size:12.5px;cursor:pointer;color:var(--gold-d)}
.ocard p{margin:3px 0;font-size:12.5px}
/* Drawer + tabs */
.scrim{position:fixed;inset:0;background:rgba(26,25,24,.45);z-index:50;display:none}
.scrim.open{display:block}
.drawer{position:fixed;top:0;right:0;height:100dvh;width:min(680px,96vw);background:var(--canvas);z-index:51;box-shadow:-8px 0 30px rgba(0,0,0,.2);transform:translateX(105%);transition:transform .25s;display:flex;flex-direction:column}
.drawer.open{transform:none}
.drawer .dhead{background:var(--char);color:#fff;padding:18px 20px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
.drawer .dhead h2{color:#fff;margin:0}
.drawer .dhead .muted{color:#B9B09A}
.xbtn{background:transparent;border:1px solid #55514A;color:#fff;border-radius:50%;width:32px;height:32px;font-size:15px;flex:0 0 32px}
.tabs{display:flex;gap:4px;overflow-x:auto;padding:10px 16px 0;border-bottom:1px solid var(--line);background:var(--white)}
.tabs button{background:transparent;border:0;border-bottom:2px solid transparent;padding:8px 11px;font-size:13px;color:var(--muted);white-space:nowrap}
.tabs button.on{color:var(--ink);border-bottom-color:var(--gold);font-weight:700}
.dbody{overflow-y:auto;padding:18px 20px;flex:1}
.dfoot{padding:14px 20px;border-top:1px solid var(--line);background:var(--white);display:flex;gap:10px;flex-wrap:wrap}
.next-action{width:100%;min-height:58px;font-size:17px;font-weight:800;border-radius:14px}
.ship-card{padding:18px}.ship-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;flex-wrap:wrap}
.ship-head h3{border:0!important;padding:0!important;margin:0;font-size:19px}.ship-head p{margin:3px 0 0;color:var(--muted)}
.ship-steps{margin:14px 0 4px}.ship-main{display:grid;grid-template-columns:minmax(150px,.65fr) minmax(240px,1.35fr);gap:12px;margin-top:12px}
.ship-main .field{margin:0}.ship-main select,.ship-main input{width:100%;min-height:52px;font-size:16px}
.ship-actions{display:flex;gap:10px;align-items:stretch;margin-top:14px}.ship-actions .next-action{flex:1;width:auto}
.ship-delay{min-height:58px;padding:10px 18px;border-radius:14px;font-size:15px;font-weight:800;white-space:nowrap}
.ship-track-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px}.ship-track-row .btn{min-height:44px}
.ship-link-note{color:var(--muted);font-size:13px}.ship-more{margin:14px 0 0}.ship-more-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
.ship-more-grid .field{margin:0}.ship-checks{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.gate-groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
.gate-group{border:1px solid var(--line);border-radius:12px;padding:13px;background:var(--canvas)}
.gate-group h4{margin:0 0 8px;font-size:15px}.gate-bar{height:9px;background:var(--stone);border-radius:99px;overflow:hidden;margin:8px 0 10px}
.gate-bar i{display:block;height:100%;background:var(--gold)}.gate-list{list-style:none;margin:0;padding:0;font-size:13px}
.gate-list li{padding:4px 0}.gate-list .done{color:var(--green);font-weight:700}.gate-list .pending{color:var(--muted)}
.gate-checks{display:flex;flex-direction:column;gap:7px}.gate-checks .btn{justify-content:flex-start;text-align:left;min-height:42px}
@media(max-width:900px){.gate-groups{grid-template-columns:1fr}}
@media(max-width:700px){.ship-main{grid-template-columns:1fr}.ship-actions{flex-direction:column}.ship-delay{width:100%}.ship-track-row .btn{flex:1}}

/* Ring Builder premium process */
.rb-layout{display:grid;grid-template-columns:minmax(0,1fr) 370px;gap:18px;align-items:start}
.rb-main{display:flex;flex-direction:column;gap:16px;min-width:0}
.rb-step{background:linear-gradient(180deg,#FFFDF9,#FBF7EE);border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:0 10px 30px rgba(37,35,31,.05)}
.rb-step-head{display:flex;gap:14px;align-items:flex-start;margin-bottom:16px}
.rb-num{width:44px;height:44px;flex:0 0 44px;border-radius:50%;background:var(--char);color:#E9D9B8;border:1px solid var(--gold);display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:20px}
.rb-step-head h2{font-size:25px;margin:0}.rb-step-head p{margin:3px 0 0;color:var(--muted)}
.rb-label{font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:var(--gold-d);font-weight:800;margin:18px 0 9px}
.rb-label:first-of-type{margin-top:0}
.rb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.rb-grid.compact{grid-template-columns:repeat(auto-fit,minmax(104px,1fr))}
.rb-choice{min-height:76px;text-align:left;background:var(--white);border:1.5px solid var(--line);border-radius:15px;padding:13px 14px;color:var(--ink);display:flex;flex-direction:column;justify-content:center;gap:3px;transition:.15s}
.rb-choice:hover{border-color:var(--gold);transform:translateY(-1px)}
.rb-choice b{font-size:15px;line-height:1.25}.rb-choice small{color:var(--muted);font-size:12px;line-height:1.3}
.rb-choice.on{border-color:var(--gold);background:#F6ECD8;box-shadow:inset 0 0 0 1px var(--gold)}
.rb-choice.on b:before{content:"✓ ";color:var(--gold-d)}
.rb-choice .rb-glyph{font-family:Georgia,serif;font-size:22px;color:var(--gold-d);line-height:1}
.rb-swatch{width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,.18);display:inline-block;margin-bottom:5px}
.rb-aside{position:sticky;top:82px;order:2}
.rb-price-card{background:var(--char);color:#F5EFE1;border:1px solid #4A4438;border-radius:22px;overflow:hidden;box-shadow:0 18px 42px rgba(37,35,31,.18)}
.rb-render{min-height:245px;background:radial-gradient(circle at 50% 38%,#FFFDF9 0,#F3E9D6 34%,#E6DED2 68%,#D8C9AE 100%);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px 20px}
.rb-ring{width:118px;height:118px;border:10px solid var(--gold);border-radius:50%;position:relative;box-shadow:inset 0 0 0 2px rgba(255,255,255,.65),0 14px 28px rgba(120,92,45,.24);margin-bottom:18px}
.rb-ring:before{content:"◆";position:absolute;top:-34px;left:50%;transform:translateX(-50%);font-size:34px;color:#FFFDF9;text-shadow:0 2px 8px rgba(120,92,45,.45)}
.rb-render h3{border:0!important;padding:0!important;margin:0;font-size:23px}.rb-render p{margin:5px 0 0;color:#6E675D}
.rb-price-body{padding:20px}
.rb-price-body small{letter-spacing:1.8px;text-transform:uppercase;color:#B9B09A;font-size:10.5px;display:block}
.rb-total{font-family:Georgia,serif;font-size:44px;line-height:1.05;color:#fff;margin:4px 0 14px}
.rb-code{background:rgba(255,255,255,.07);border:1px solid rgba(233,217,184,.35);border-radius:13px;padding:12px 14px}
.rb-code b{font-size:17px;letter-spacing:.4px;color:#E9D9B8;overflow-wrap:anywhere}
.rb-break{color:#D8D0BF;font-size:13px;line-height:1.55;margin:14px 0 0}
.rb-summary{display:grid;gap:0;margin-top:8px}
.rb-summary div{display:flex;justify-content:space-between;gap:18px;padding:10px 0;border-bottom:1px solid var(--stone)}
.rb-summary span{color:var(--muted)}.rb-summary b{text-align:right}
.rb-save{width:100%;min-height:62px;font-size:17px;font-weight:800;border-radius:15px;margin-top:16px}
.rb-step select,.rb-step input{min-height:52px;font-size:15px;width:100%}
.rb-hidden-select{display:none!important}
@media(max-width:1050px){.rb-layout{grid-template-columns:1fr}.rb-aside{order:-1;top:66px;z-index:12}.rb-render{min-height:0;padding:16px}.rb-ring{display:none}.rb-total{font-size:34px;margin-bottom:8px}.rb-break{display:none}}
@media(max-width:620px){.rb-step{padding:17px}.rb-grid,.rb-grid.compact{grid-template-columns:repeat(2,minmax(0,1fr))}.rb-choice{min-height:70px;padding:11px}.rb-step-head h2{font-size:22px}}
/* Production easy cards */
.prod-summary{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.prod-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:14px}
.prod-card{background:linear-gradient(180deg,#FFFDF9,#FCF8F0);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 10px 28px rgba(37,35,31,.05)}
.prod-card.late{border-color:#D9A49E}.prod-card.stuck{box-shadow:inset 4px 0 0 var(--red),0 10px 28px rgba(37,35,31,.05)}
.prod-top{display:flex;gap:14px;align-items:flex-start}
.prod-photo{width:92px;height:92px;flex:0 0 92px;border-radius:16px;overflow:hidden;border:1px solid var(--line);background:var(--stone);display:flex;align-items:center;justify-content:center;color:var(--gold-d);font-size:30px}
.prod-photo img{width:100%;height:100%;object-fit:cover;display:block}
.prod-main{flex:1;min-width:0}.prod-id{font-size:19px;font-weight:800;cursor:pointer;color:var(--ink)}
.prod-spec{font-family:Georgia,serif;font-size:19px;line-height:1.25;margin-top:3px}
.prod-sub{color:var(--muted);margin-top:3px}.prod-badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}
.prod-stage-line{display:flex;align-items:flex-start;margin:18px 2px 8px}
.prod-stage{flex:1;text-align:center;position:relative;color:var(--muted);font-size:10.5px;line-height:1.2;padding-top:18px}
.prod-stage:before{content:"";position:absolute;top:5px;left:0;right:0;height:2px;background:var(--line)}
.prod-stage:first-child:before{left:50%}.prod-stage:last-child:before{right:50%}
.prod-stage i{position:absolute;top:0;left:50%;transform:translateX(-50%);width:12px;height:12px;border-radius:50%;background:var(--white);border:2px solid var(--line);z-index:1}
.prod-stage.done{color:var(--green);font-weight:700}.prod-stage.done i{background:var(--green);border-color:var(--green)}
.prod-stage.now{color:var(--ink);font-weight:800}.prod-stage.now i{width:16px;height:16px;top:-2px;background:var(--gold);border-color:var(--gold-d);box-shadow:0 0 0 4px #F1E5CC}
.prod-current{display:flex;justify-content:space-between;gap:12px;align-items:center;background:var(--canvas);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-top:10px}
.prod-current small{display:block;color:var(--muted);letter-spacing:1.4px;text-transform:uppercase;font-size:10px}
.prod-current b{font-size:17px}.prod-next{width:100%;min-height:60px;font-size:17px;font-weight:800;border-radius:15px;margin-top:12px}
.prod-photo-btn{width:100%;min-height:52px;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:9px;border-radius:14px;font-size:15px;font-weight:700;cursor:pointer}
.prod-card details.fold{margin:12px 0 0}.prod-route{list-style:none;margin:0;padding:0}
.prod-route li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--stone)}
.prod-route li:last-child{border-bottom:0}
@media(max-width:560px){.prod-photo{width:72px;height:72px;flex-basis:72px}.prod-card{padding:15px}.prod-stage{font-size:9px}.prod-current{align-items:flex-start;flex-direction:column}}


/* Dashboard + Today premium */
.dash-hero{background:linear-gradient(135deg,#25231F,#3A3428 62%,#6E5A35);color:#F7F0DF;border:1px solid #4A4438;border-radius:22px;padding:24px;margin-bottom:16px;box-shadow:0 18px 42px rgba(37,35,31,.16);display:grid;grid-template-columns:minmax(0,1.25fr) repeat(3,minmax(130px,.55fr));gap:18px;align-items:end}
.dash-hero small{letter-spacing:2px;text-transform:uppercase;color:#D8C9A3;font-size:10.5px}
.dash-hero h2{color:#fff;font-size:30px;margin:5px 0 6px}.dash-hero p{margin:0;color:#D8D0BF}
.dash-hero-stat{border-left:1px solid rgba(233,217,184,.3);padding-left:16px}
.dash-hero-stat b{font-family:Georgia,serif;font-size:28px;color:#fff;display:block;line-height:1.1}
.dash-kpis{grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:14px}
.dash-kpis .kpi,.today-kpis .kpi{background:linear-gradient(180deg,#FFFDF9,#FBF7EE);border-radius:17px;padding:17px;box-shadow:0 8px 24px rgba(37,35,31,.05);transition:.15s}
.dash-kpis .kpi:hover,.today-kpis .kpi:hover{transform:translateY(-2px);border-color:var(--gold)}
.dash-kpis .kpi b,.today-kpis .kpi b{font-size:28px;margin-bottom:3px}
.dash-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:16px}
.dash-card{background:linear-gradient(180deg,#FFFDF9,#FCF8F0);border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 10px 28px rgba(37,35,31,.05);margin-bottom:16px}
.dash-grid .dash-card{margin-bottom:0}
.dash-card h3{border:0!important;padding:0!important;font-size:19px;margin:0 0 14px}
.dash-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:8px}
.dash-card-head h3{margin:0}.dash-legend{display:flex;gap:14px;flex-wrap:wrap;color:var(--muted);font-size:12px}
.dash-legend i{width:10px;height:10px;border-radius:3px;display:inline-block;margin-right:5px}
.combo-chart{display:flex;align-items:flex-end;gap:10px;height:210px;border-bottom:2px solid var(--line);padding-top:18px}
.combo-col{flex:1;min-width:0;text-align:center}
.combo-bars{height:150px;display:flex;align-items:flex-end;justify-content:center;gap:4px}
.combo-bar{width:min(22px,42%);border-radius:6px 6px 0 0;min-height:3px}
.combo-bar.rev{background:linear-gradient(180deg,#CDBA93,var(--gold))}
.combo-bar.prof{background:linear-gradient(180deg,#4A463E,var(--char))}
.combo-val{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.combo-label{color:var(--muted);font-size:10.5px;margin-top:6px;white-space:nowrap}
.donut-wrap{display:flex;gap:20px;align-items:center;flex-wrap:wrap}
.donut-ring{width:154px;height:154px;flex:0 0 154px;border-radius:50%;position:relative}
.donut-ring:after{content:"";position:absolute;inset:27px;background:#FCF8F0;border-radius:50%}
.donut-center{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center}
.donut-center b{font-family:Georgia,serif;font-size:30px;line-height:1}.donut-center span{color:var(--muted);font-size:10px;letter-spacing:1.5px;text-transform:uppercase}
.donut-legend{display:grid;gap:7px;flex:1;min-width:170px}
.today-summary{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.today-kpis{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.today-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:14px}
.today-card{background:linear-gradient(180deg,#FFFDF9,#FCF8F0);border:1px solid var(--line);border-radius:19px;padding:18px;box-shadow:0 9px 26px rgba(37,35,31,.05)}
.today-card.urgent{box-shadow:inset 4px 0 0 var(--red),0 9px 26px rgba(37,35,31,.05)}
.today-card.action{box-shadow:inset 4px 0 0 var(--gold),0 9px 26px rgba(37,35,31,.05)}
.today-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:10px}
.today-head h3{border:0!important;padding:0!important;margin:0;font-size:18px}
.today-count{width:38px;height:38px;flex:0 0 38px;border-radius:50%;background:var(--char);color:#E9D9B8;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:18px}
.today-line{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--stone)}
.today-line:last-of-type{border-bottom:0}.today-line-main{min-width:0}.today-line-main b{display:block}
.today-line-main span{color:var(--muted);font-size:12px}
@media(max-width:980px){.dash-hero{grid-template-columns:1fr 1fr}.dash-grid{grid-template-columns:1fr}}
@media(max-width:620px){.dash-hero{grid-template-columns:1fr;padding:19px}.dash-hero h2{font-size:25px}.dash-hero-stat{border-left:0;border-top:1px solid rgba(233,217,184,.25);padding:12px 0 0}.dash-kpis,.today-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dash-kpis .kpi,.today-kpis .kpi{padding:14px}.dash-kpis .kpi b,.today-kpis .kpi b{font-size:23px}.dash-card{padding:16px;border-radius:17px}.combo-chart{gap:5px;height:190px}.combo-val{display:none}.donut-wrap{justify-content:center}.today-card{padding:15px}}

.stage-line{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:15px}
.profit-one{font-size:22px;font-weight:800;margin-top:8px}
.profit-one small{font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#B9B09A;display:block}
details.fold{background:var(--white);border:1px solid var(--line);border-radius:12px;margin:12px 0;padding:0 14px}
details.fold>summary{cursor:pointer;min-height:52px;display:flex;align-items:center;font-weight:700;font-size:15px;list-style:none}
details.fold>summary::-webkit-details-marker{display:none}
details.fold>summary:after{content:"▾";margin-left:auto;color:var(--muted)}
details.fold[open]>summary:after{content:"▴"}
details.fold .fold-body{padding:0 0 14px}
.more-actions{width:100%}
.more-actions .btnrow{padding-bottom:4px}
.kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:14px}
.kv div{background:var(--white);border:1px solid var(--line);border-radius:10px;padding:11px 13px}
.kv small{display:block;color:var(--muted);font-size:10px;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:3px}
.kv b{font-size:14.5px}
/* Timeline / milestones */
.miles{display:flex;flex-wrap:wrap;margin:16px 0}
.mile{flex:1;min-width:96px;text-align:center;padding:13px 6px;border:1px solid var(--line);background:var(--white);font-size:12px;color:var(--muted);position:relative}
.mile:first-child{border-radius:10px 0 0 10px}.mile:last-child{border-radius:0 10px 10px 0}
.mile .tick{display:block;font-size:15px;margin-bottom:3px}
.mile.done{background:var(--stone);color:var(--ink)}
.mile.now{background:#EFE6D2;border-color:var(--gold);color:var(--ink);font-weight:700}
/* Checklist + recon */
.check{list-style:none;margin:0;padding:0;font-size:12.5px}
.check li{padding:3px 0}.check .yes{color:var(--green);font-weight:700}.check .no{color:#B9B0A0}
.recon{display:flex;height:13px;border-radius:7px;overflow:hidden;background:var(--stone);min-width:130px}
.recon i{display:block;height:100%}
.recon .c1{background:var(--gold)}.recon .c2{background:var(--green)}.recon .c3{background:var(--red)}
.legend{font-size:11px;color:var(--muted);margin-top:4px}
.toast{position:fixed;bottom:20px;left:50%;transform:translate(-50%,80px);background:var(--char);color:#fff;padding:12px 20px;border-radius:26px;z-index:80;transition:transform .3s;font-size:13.5px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:92vw;text-align:center}
.toast.show{transform:translate(-50%,0)}
.loading{padding:70px 20px;text-align:center;color:var(--muted)}
.loading .serif{font-size:24px;letter-spacing:6px;color:var(--ink)}
@media(max-width:920px){
 .layout{flex-direction:column}
 .side{width:100%;flex:none;height:auto;position:static}
 .brand{display:flex;align-items:baseline;gap:14px;padding:14px 18px 10px}
 .nav{flex-direction:row;overflow-x:auto;padding:8px 10px}
 .nav button{width:auto;white-space:nowrap}.nav .ct{display:none}.side .foot{display:none}
 main{padding:16px 14px}.topbar{padding:10px 14px}
 .barrow .bl{flex-basis:96px}
}
.pmotif{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFFDF9,var(--sand));border:1px solid var(--gold);color:var(--gold-d);font-size:20px;position:relative;flex:0 0 44px}.pmotif i{position:absolute;top:-4px;font-size:10px;color:var(--gold);font-style:normal}

.menubtn{display:none}
.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin:12px 0 18px}
.modcard{background:var(--white);border:1px solid var(--line);border-radius:12px;padding:14px;text-align:left;width:100%}
.modcard:hover{border-color:var(--gold)}
.modcard b{display:block;font-size:14px;margin:4px 0 2px}
.modcard span{color:var(--muted);font-size:12px}
.modcard .ic{color:var(--gold-d);font-size:17px}
.quickrow{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}
@media(max-width:920px){
 .menubtn{display:inline-block}
 .side{position:fixed;inset:0 auto 0 0;width:272px;flex:none;height:100dvh;z-index:80;transform:translateX(-105%);transition:transform .25s;box-shadow:0 0 40px rgba(0,0,0,.35)}
 .side.open{transform:none}
 .nav{flex-direction:column;overflow-y:auto}
 .nav .ct{display:inline-block}
 .side .foot{display:block}
 .topbar .search{order:5;flex-basis:100%;max-width:none}
 table{min-width:640px}
}
@media(min-width:921px){main{max-width:1440px}.menubtn{display:none!important}select,input,textarea{min-height:40px;font-size:14px}.btn{min-height:40px;cursor:pointer}.btn.sm{min-height:36px}table{font-size:13.5px}.board .col{min-width:210px}.drawer{width:min(760px,60vw)}}
.imgdrop{border:2px dashed var(--gold);background:#FBF6EA;border-radius:14px;padding:22px;text-align:center}
.imgdrop input[type=file]{display:block;margin:12px auto 4px;font-size:15px;padding:12px;background:#fff;border:1px solid var(--line);border-radius:10px;width:min(520px,100%)}
.imgthumb{position:relative;display:inline-block}.imgthumb img{width:104px;height:104px;object-fit:cover;border-radius:12px}
.imgthumb .prim{position:absolute;left:6px;top:6px;background:var(--gold);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px}
button,select,input{cursor:pointer}select{background:#fff;border:1px solid var(--line);border-radius:8px;padding:6px 8px}

/* ===== Mobile polish (<=920px) — desktop unchanged ===== */
.side-account{display:none}
.figscroll{overflow:visible}
@media(max-width:920px){
 html,body{overflow-x:hidden;max-width:100vw}
 body{font-size:14.5px;-webkit-text-size-adjust:100%}
 img,video{max-width:100%}
 /* Compact sticky header: 2 neat rows */
 .topbar{display:grid;grid-template-columns:44px minmax(0,1fr) auto auto;grid-template-areas:"menu title live new" "search search search search";gap:8px 10px;padding:10px 14px 12px;align-items:center}
 header.topbar button.menubtn{grid-area:menu;width:44px;height:44px;min-height:44px;padding:0;font-size:19px;line-height:1;border-radius:12px;white-space:nowrap;overflow:hidden;flex:none;display:inline-flex;align-items:center;justify-content:center}
 .topbar .ttl{grid-area:title;min-width:0}
 .topbar .ttl small{font-size:9px;letter-spacing:1.8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .topbar .ttl .serif,#topTitle{font-size:18px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;line-height:1.2}
 .badge-live{grid-area:live;padding:3px 8px;font-size:9.5px}
 .tb-new{grid-area:new;min-height:44px;padding:0 14px;white-space:nowrap}
 .topbar .search{grid-area:search;min-width:0;max-width:none;width:100%}
 .topbar .search input{height:44px;font-size:16px;border-radius:14px;padding-left:42px;padding-right:14px}
 .search svg{left:14px}
 .search kbd{display:none}
 #userChip,#logoutBtn,#roleSwitchWrap,.tb-refresh{display:none!important}
 main{padding:16px 14px calc(28px + env(safe-area-inset-bottom));width:100%}
 h1{font-size:23px;line-height:1.2}h2{font-size:19px}h3{font-size:15.5px}
 .pagehead{gap:10px;margin-bottom:14px}
 .pagehead>div:first-child{min-width:0;flex:1 1 100%}
 .pagehead p{font-size:13px}
 .pagehead .btnrow{width:100%}
 .pagehead .btnrow .btn{flex:1 1 auto}
 /* Tap targets + readable inputs (16px stops iOS zoom) */
 .btn{min-height:44px;padding:10px 16px;font-size:13.5px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
 .btn.sm{min-height:40px;padding:8px 13px;font-size:12.5px}
 select,input[type=text],input[type=number],input[type=search],input[type=email],input[type=password],input[type=date],input[type=time],input[type=tel],input[type=file],textarea{min-height:44px;font-size:16px;width:100%;max-width:100%}
 textarea{min-height:76px}
 label{font-size:11px}
 /* Cards / KPIs / grids */
 .kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px}
 .kpi{padding:13px 14px;border-radius:14px;min-width:0}
 .kpi b{font-size:21px;overflow-wrap:anywhere}
 .kpi span{font-size:10px;letter-spacing:1.2px}
 .kpi small{font-size:11.5px}
 .grid2,.grid3{grid-template-columns:minmax(0,1fr);gap:12px}
 .card{padding:15px 14px;border-radius:14px;margin-bottom:12px;min-width:0}
 .modgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .modcard{padding:14px 12px;border-radius:14px;min-height:84px}
 .modcard b{font-size:13.5px;overflow-wrap:anywhere}
 .quickrow{gap:8px}
 .quickrow .btn{flex:1 1 30%;padding:10px 8px}
 .btnrow{gap:8px}
 .btnrow .btn,.btnrow select{flex:1 1 auto}
 /* Forms */
 .toolbar{gap:10px}
 .toolbar .field{flex:1 1 44%;min-width:0}
 .toolbar .field.grow{flex:1 1 100%}
 .field{min-width:0}
 .formgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px 10px}
 .pricebox{flex-direction:column;align-items:flex-start;gap:10px;padding:16px}
 .pricebox .total{font-size:28px}
 .imgdrop{padding:16px 12px}
 .imgthumb img{width:84px;height:84px}
 /* Tables become labelled cards — no horizontal scroll */
 .tblwrap{overflow:visible;border:0;background:transparent;border-radius:0}
 table{min-width:0;width:100%;display:block}
 thead{display:none}
 tbody{display:block}
 tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 14px;background:var(--white);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px}
 tr.click:active{background:#FBF8F1}
 td{display:block;border:0;padding:5px 0;font-size:13.5px;min-width:0;overflow-wrap:anywhere}
 td.num{text-align:left}
 td:before{content:attr(data-label);display:block;color:var(--muted);font-size:9.5px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;margin-bottom:2px}
 td:first-child{grid-column:1/-1;font-size:14.5px;padding-bottom:7px;border-bottom:1px solid var(--stone);margin-bottom:3px}
 td:first-child:before{display:none}
 td .btn,td select{width:100%;margin-top:4px}
 .empty{padding:22px 14px}
 /* Board stacks vertically */
 .board{flex-direction:column;overflow:visible;gap:12px}
 .col{flex:none;width:100%}
 .ocard{padding:13px}
 .ocard .btn,.ocard select{width:100%}
 /* Drawer full screen */
 .drawer{width:100vw;max-width:100vw}
 .drawer .dhead{padding:16px}
 .xbtn{width:44px;height:44px;flex:0 0 44px}
 .tabs{padding:8px 12px 0;scrollbar-width:none}
 .tabs::-webkit-scrollbar{display:none}
 .tabs button{min-height:44px;padding:10px 12px;font-size:13.5px}
 .dbody{padding:16px 14px}
 .dfoot{padding:12px 14px calc(12px + env(safe-area-inset-bottom))}
 .dfoot .btn{flex:1 1 auto}
 .kv{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .kv div{padding:11px 12px;min-width:0;overflow-wrap:anywhere}
 .miles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .mile{min-width:0;border-radius:10px!important;padding:11px 4px;font-size:11.5px}
 /* Sidebar drawer + account */
 .side{width:min(304px,88vw)}
 .brand{padding:20px 18px 14px;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
 .brand .logo{font-size:22px;letter-spacing:5px;line-height:1.1;white-space:nowrap}
 .brand .sub{font-size:9px;letter-spacing:2px;margin-top:0;white-space:nowrap}
 .nav{padding:10px}
 .nav button{min-height:46px;font-size:14.5px;padding:11px 12px;border-radius:10px}
 .nav .grp{padding:16px 12px 5px}
 .side .foot{padding:14px 18px calc(14px + env(safe-area-inset-bottom))}
 .side-account{display:block;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #3A372F}
 .side-account .who{color:#fff;font-size:13.5px;font-weight:600;overflow-wrap:anywhere}
 .side-account label{color:#9A937F;display:block;margin:12px 0 5px}
 .side-account select{background:#322F28;color:#fff;border-color:#55514A}
 .side-account .row{display:flex;gap:8px;margin-top:12px}
 .side-account .row .btn{flex:1;color:#EDE8DE;border-color:#6B6557;background:transparent}
 .side-account .row .btn:hover{background:#322F28;color:#fff;border-color:#8A8271}
 /* Login */
 .logincard{max-width:440px!important;margin:5vh auto!important;padding:26px 22px!important;width:100%}
 .logincard .field{margin-top:14px}
 .logincard .btn{min-height:50px;font-size:15px}
 /* Charts / bars / feed */
 .barrow{gap:8px;font-size:12.5px}
 .barrow .bl{flex-basis:88px}
 .barrow .bv{flex-basis:52px;overflow-wrap:anywhere}
 .feed li{gap:8px}
 .feed time{white-space:normal;text-align:right}
 .alert{padding:12px;font-size:13.5px}
 .pill{white-space:normal;text-align:center;line-height:1.35}
 .toast{bottom:calc(16px + env(safe-area-inset-bottom));width:calc(100vw - 28px);max-width:440px;border-radius:16px;padding:14px 16px}
 .recon{min-width:0;width:100%}
 /* Frontend Preview: swipeable full design, readable scale */
 .figscroll{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:12px;scrollbar-width:none}
 .figscroll::-webkit-scrollbar{display:none}
 .figwrap{width:860px;max-width:none}
 .toolbar .field{min-width:0!important}
 .qcrow{flex-direction:column;align-items:stretch!important;gap:8px;padding:11px 0!important}
 .qcbtns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%}
 .qcbtns .btn{min-width:0!important;width:100%}

}
/* Premium A4 print documents — DETARA palette, serif D */
.certdoc{border:2px solid #B49C71;outline:1px solid #D5D0C7;outline-offset:-12px;text-align:center;padding:46px 52px}.certlogo{width:300px;max-width:82%;height:auto}.certsub{letter-spacing:4px;text-transform:uppercase;color:#66615B;font-size:11px;margin-top:8px}.certtitle{font-size:42px;margin:28px 0 8px}.certgold{width:110px;height:2px;background:#B49C71;margin:18px auto}.certcustomer{font-family:Georgia,serif;font-size:30px;margin:8px 0 22px}.certrows{display:grid;grid-template-columns:1fr 1fr;gap:0 34px;text-align:left;margin:24px 0}.certrow{display:flex;justify-content:space-between;gap:18px;padding:10px 0;border-bottom:1px solid #D5D0C7;font-size:14px}.certrow span{color:#66615B}.certrow b{text-align:right}.certfoot{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;text-align:left;margin-top:26px}.certsign{font-family:Georgia,serif;font-size:34px;font-style:italic;text-align:right}.certline{border-top:1px solid #B49C71;padding-top:8px;text-align:right}@media(max-width:700px){.certdoc{padding:34px 24px}.certrows{grid-template-columns:1fr}.certtitle{font-size:32px}.certfoot{flex-direction:column;align-items:center}.certsign,.certline{text-align:center}}
.printdoc{background:#F9F7F4;color:#1A1918;border:1px solid #D5D0C7;border-radius:4px;padding:34px 38px;max-width:820px;margin:0 auto 18px;box-shadow:0 10px 34px rgba(26,25,24,.08);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.printdoc h2,.printdoc h3{font-family:Georgia,'Libre Caslon Display',serif;font-weight:500;color:#1A1918}
.printdoc table{width:100%;border-collapse:collapse}
.printdoc th{background:#EFECE6;color:#66615B;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;text-align:left;padding:9px 10px;border-bottom:2px solid #B49C71}
.printdoc td{padding:10px;border-bottom:1px solid #D5D0C7;vertical-align:middle}
.dochead{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;border-bottom:2px solid #B49C71;padding-bottom:16px;margin-bottom:20px}
.doclogo{display:flex;align-items:center;gap:14px}.doc-logo-svg{display:block;width:170px;height:auto}
.docD{font-family:Georgia,'Libre Caslon Display',serif;font-size:44px;line-height:1;color:#1A1918;border:1px solid #B49C71;width:58px;height:58px;display:flex;align-items:center;justify-content:center;background:#fff}
.docword{font-family:Georgia,'Libre Caslon Display',serif;letter-spacing:6px;font-size:22px;color:#1A1918}
.docsub{color:#66615B;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-top:4px}
.doctitle{text-align:right}.doctitle h2{margin:0;font-size:26px}.doctitle div{color:#66615B;margin-top:4px}
.docfoot{border-top:1px solid #D5D0C7;margin-top:24px;padding-top:12px;color:#66615B;font-size:12px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.doctotals{margin-left:auto;max-width:340px;background:#EFECE6;border:1px solid #D5D0C7;padding:14px 16px}
@media print{@page{size:A4;margin:13mm}body *{visibility:hidden}#jobSheet,#jobSheet *,#docSheet,#docSheet *,#quoteSheet,#quoteSheet *,#commissionInvoice,#commissionInvoice *{visibility:visible}#jobSheet,#docSheet,#quoteSheet,#commissionInvoice{position:absolute;left:0;top:0;width:100%;max-width:none;box-shadow:none;border:none;margin:0;padding:0}.no-print,.printdoc button{display:none!important}body.print-docs .certpage{display:none!important}body.print-cert #docSheet>.docpage:not(.certpage){display:none!important}.docpage{page-break-after:always;box-shadow:none;border:none;margin:0;padding:0 0 10px}.printdoc{box-shadow:none}}
@media(max-width:420px){
 .formgrid{grid-template-columns:minmax(0,1fr)}
 .kpi b{font-size:19px}
 .tb-new{padding:0 11px;font-size:12.5px}
 .topbar{grid-template-columns:44px minmax(0,1fr) auto;grid-template-areas:"menu title new" "search search search"}
}


/* ===== Add Product premium steps ===== */
.np-card{padding:0;overflow:hidden;border-radius:18px;box-shadow:0 14px 40px rgba(37,35,31,.08)}
.np-head{background:linear-gradient(135deg,var(--char),#3A352B);color:#F3EDE0;padding:22px 24px 18px}
.np-head h3{border:0;padding:0;margin:0;font-size:23px;color:#FFFDF9}
.np-head p{margin:5px 0 0;color:#CFC4AC;font-size:13px}
.np-steps{display:flex;gap:7px;flex-wrap:wrap;padding:16px 20px 4px}
.np-pill{display:flex;align-items:center;gap:7px;border:1.5px solid var(--line);background:var(--white);color:var(--muted);border-radius:999px;padding:8px 13px;font-size:12.5px;font-weight:700;min-height:40px;transition:.15s}
.np-pill i{width:22px;height:22px;border-radius:50%;background:var(--stone);color:var(--muted);display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:11.5px;flex:0 0 22px}
.np-pill:hover{border-color:var(--gold)}
.np-pill.on{border-color:var(--gold);background:#F6ECD8;color:var(--ink);box-shadow:inset 0 0 0 1px var(--gold)}
.np-pill.on i{background:var(--char);color:#E9D9B8}
.np-pill.done{color:var(--gold-d)}
.np-pill.done i{background:var(--gold);color:#fff}
.np-progress{height:5px;background:var(--stone);margin:14px 20px 0;border-radius:4px;overflow:hidden}
.np-progress i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),#CDBA93);border-radius:4px;transition:width .3s}
.np-step{display:none;padding:20px 24px 8px}
.np-step.on{display:block;animation:npIn .25s ease}
@keyframes npIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.np-step h4{font-family:Georgia,serif;font-size:20px;font-weight:500;margin:0 0 4px}
.np-step .np-sub{color:var(--muted);margin:0 0 16px;font-size:13px}
.np-label{font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:var(--gold-d);font-weight:800;margin:16px 0 9px}
.np-label:first-of-type{margin-top:0}
.np-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.np-choice{min-height:64px;text-align:left;background:var(--white);border:1.5px solid var(--line);border-radius:15px;padding:12px 15px;color:var(--ink);font-size:14.5px;font-weight:600;display:flex;align-items:center;gap:9px;transition:.15s}
.np-choice:hover{border-color:var(--gold);transform:translateY(-1px)}
.np-choice.on{border-color:var(--gold);background:#F6ECD8;box-shadow:inset 0 0 0 1px var(--gold)}
.np-choice.on:before{content:"✓";color:var(--gold-d);font-weight:800}
.np-step .formgrid{grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}
.np-step .field input,.np-step .field select{min-height:48px;font-size:14.5px;width:100%}
.np-nav{display:flex;gap:12px;align-items:center;padding:18px 24px 24px}
.np-nav .spacer{flex:1}
.np-big{min-height:56px;padding:14px 30px;font-size:15.5px;font-weight:700;border-radius:999px}
.np-preview{background:linear-gradient(160deg,#FFFDF9,#F6ECD8);border:1.5px solid var(--gold);border-radius:18px;padding:24px;margin-bottom:18px;text-align:center}
.np-preview .np-brand{font-size:10.5px;letter-spacing:3.5px;text-transform:uppercase;color:var(--gold-d);font-weight:800}
.np-preview h5{font-family:Georgia,serif;font-size:26px;font-weight:500;margin:8px 0 6px;line-height:1.25}
.np-preview .np-slug{color:var(--muted);font-size:12.5px;word-break:break-all}
.np-preview .np-desc{max-width:640px;margin:12px auto 0;color:#4A453C;font-size:13.5px}
.np-chips{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-top:14px}
.np-dup{background:var(--red-bg);border:1.5px solid var(--red);border-radius:15px;padding:16px 18px;margin-bottom:18px}
.np-dup b{color:var(--red)}
.np-dup .btn{margin-top:10px}
.np-ok{background:var(--green-bg);border:1px solid var(--green);border-radius:15px;padding:13px 18px;margin-bottom:18px;color:var(--green);font-weight:700}
.np-summary{background:var(--canvas);border:1px solid var(--line);border-radius:15px;padding:16px 18px;margin-bottom:16px;font-size:14px;line-height:1.9}
.np-pricebox{background:linear-gradient(160deg,#FFFDF9,#F6ECD8);border:1.5px solid var(--gold);border-radius:15px;padding:16px 18px;margin-bottom:18px;font-size:14.5px;line-height:1.9}
@media(max-width:700px){.np-steps{flex-wrap:nowrap;overflow-x:auto;padding:14px 14px 4px}.np-pill{flex:0 0 auto}.np-step{padding:16px 16px 4px}.np-nav{padding:14px 16px 20px}.np-big{flex:1;padding:14px 16px}.np-preview h5{font-size:21px}}
</style></head><body>
<div class="layout">
 <aside class="side" id="sidebar">
  <div class="brand"><div class="logo"><svg xmlns="http://www.w3.org/2000/svg" viewBox="121 388 1296 295" class="brand-logo-svg" role="img" aria-label="DETARA"><title>DETARA</title><path fill="#B49C71" fill-rule="evenodd" d="M122 393H233.4C300.4 394.8 351.1 438.3 351 504.9C350.8 572.5 299.2 617.4 224.2 618H123.4V615.6C139.5 613.8 146.5 604.1 146.1 589.7V420.2C145.3 403.6 138.4 398.5 121.7 395.9ZM186.7 401.4H221.3C267.5 404.3 304.9 444 306.9 506.1C306.3 569.8 267.8 611 218.5 610H192Q186.9 609.2 186.8 602.8ZM358.9 393H512.2L518.1 436.8H514.4C504.1 411.3 487.1 400 455.8 401.3H428Q419.8 399.9 421.1 408.1V602.9Q421.2 610.6 428 609.9H477.3C511.3 604.8 524.6 594.6 542.6 567.5L546.1 568.4L534.7 618.1H358.8V615.4C375.9 613.1 381.5 603.2 381.5 589.8V420.3C381.7 402.9 375 398.3 359.2 395.8ZM424.1 496.8H458.7C477.8 494.9 488.1 486.3 491 471.8H494V527H490.8C486 511.9 479.1 506.7 458.5 505H424.1ZM546.2 393H731.5L741.8 438.7L738.1 439.8C720.3 414 706 400.7 681.9 401.4H661.3V590.2C661.3 605.1 667.5 613.5 683.6 615.3V618H597.1V615.4C612.9 612.9 619.2 604.9 619.3 590.1V401.3H595.2C573.1 401.3 554.7 412.7 539.6 439.8L535.4 438.7ZM816.7 388.4L915.9 595.6C921.3 610 930.6 613.4 938.7 615.2V618H852.9V615.5C865.7 613.4 868.7 607.1 869.2 601.8C870.4 596 867.3 589.6 865.6 585.8L846.8 543.7H760.3L742 584.5C740.6 588.7 739.2 594 739.9 598.8C740.2 607.7 748 614.1 759.7 615.5V618H698.6V615.3C710.3 613.9 717.5 604.2 724.6 589.9ZM803.1 448.2L764.4 534.4H842.6ZM938.5 393H1059.8C1103.5 397.8 1133.6 416.6 1133.9 451.9C1134.5 485.4 1106.9 505.6 1068.5 511.9C1080 520.1 1090.1 532 1111.3 558.5L1163.5 619.7C1198.6 657.2 1230.7 672.6 1263.4 676H1283.8V677.9C1272 681 1262.1 682 1251.9 682.3C1209.5 683.1 1175.9 667.2 1144.9 642.4C1126.8 628.1 1109 608.3 1088.3 584.2L1045.7 530.8C1035.5 517 1029.4 513.3 1016.3 512.4V507.8H1030.1C1066.5 509.1 1089.2 489.3 1090 454.8C1090 420 1067.7 403.3 1039.4 401.4H1000.1V590.2C1000.2 604.8 1007.4 613.8 1023.8 615.3V618H943.1V615.3C956.4 613.5 961.8 603.2 961.2 589.8V420.2C961.4 403.1 953.9 398.3 938.5 395.5ZM1293.2 389.1L1391.1 596.1C1398.3 610.7 1406.6 613.6 1416.6 615.4V618H1327.9V615.6C1340.8 613.2 1343.6 606.5 1343.9 601.6C1344.7 596.1 1342.5 590.6 1340.7 586.6L1320.8 543.7H1233.9L1216 583.2C1213.9 589.2 1212.4 593.9 1213.2 598.8C1214.3 607.4 1220.3 613.7 1233.4 615.4V618H1172.4V615.7C1185.5 613.1 1191.1 603.7 1198.7 589.4ZM1277.6 448.7L1238 534.4H1316.8Z"/></svg></div><div class="sub">ERP</div></div>
  <nav class="nav" id="nav"></nav>
  <div class="foot"><div class="side-account"><div class="who" id="userChip2"></div><div id="roleSwitchWrap2"><label for="roleSwitch2">Profile</label><select id="roleSwitch2" data-change="role-switch" aria-label="Role profile"></select></div><div class="row"><button class="btn outline sm" data-act="refresh">↻ Refresh</button><button class="btn outline sm" data-act="logout" id="logoutBtn2">Sign Out</button></div></div>Made-to-order fine jewellery<br>Premium operations workspace.</div>
 </aside>
 <div class="mainwrap">
  <header class="topbar">
   <button class="btn outline sm menubtn" data-act="menu-toggle" aria-label="Open modules menu">☰</button><div class="ttl"><small>DETARA ERP</small><span class="serif" id="topTitle" style="font-size:18px">Dashboard</span></div>
   <div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg><input id="globalSearch" type="search" autocomplete="off" aria-label="Search DETARA ERP" placeholder="Search order, customer, product…"><kbd>/</kbd></div>
   <span class="badge-live" id="liveBadge" style="display:none">LIVE</span>
   <span class="user-chip" id="userChip" style="display:none"></span><button class="btn outline sm" data-act="logout" id="logoutBtn" style="display:none">Sign Out</button><label class="small" id="roleSwitchWrap">Profile <select id="roleSwitch" data-change="role-switch" aria-label="Role profile"></select></label>
   <button class="btn outline sm tb-refresh" data-act="refresh">↻ Refresh</button>
   <button class="btn sm tb-new" data-act="goto-new-order">+ New Order</button>
  </header>
  <main id="main"><div class="loading"><svg xmlns="http://www.w3.org/2000/svg" viewBox="121 388 1296 295" class="login-logo-svg" role="img" aria-label="DETARA"><title>DETARA</title><path fill="#000" fill-rule="evenodd" d="M122 393H233.4C300.4 394.8 351.1 438.3 351 504.9C350.8 572.5 299.2 617.4 224.2 618H123.4V615.6C139.5 613.8 146.5 604.1 146.1 589.7V420.2C145.3 403.6 138.4 398.5 121.7 395.9ZM186.7 401.4H221.3C267.5 404.3 304.9 444 306.9 506.1C306.3 569.8 267.8 611 218.5 610H192Q186.9 609.2 186.8 602.8ZM358.9 393H512.2L518.1 436.8H514.4C504.1 411.3 487.1 400 455.8 401.3H428Q419.8 399.9 421.1 408.1V602.9Q421.2 610.6 428 609.9H477.3C511.3 604.8 524.6 594.6 542.6 567.5L546.1 568.4L534.7 618.1H358.8V615.4C375.9 613.1 381.5 603.2 381.5 589.8V420.3C381.7 402.9 375 398.3 359.2 395.8ZM424.1 496.8H458.7C477.8 494.9 488.1 486.3 491 471.8H494V527H490.8C486 511.9 479.1 506.7 458.5 505H424.1ZM546.2 393H731.5L741.8 438.7L738.1 439.8C720.3 414 706 400.7 681.9 401.4H661.3V590.2C661.3 605.1 667.5 613.5 683.6 615.3V618H597.1V615.4C612.9 612.9 619.2 604.9 619.3 590.1V401.3H595.2C573.1 401.3 554.7 412.7 539.6 439.8L535.4 438.7ZM816.7 388.4L915.9 595.6C921.3 610 930.6 613.4 938.7 615.2V618H852.9V615.5C865.7 613.4 868.7 607.1 869.2 601.8C870.4 596 867.3 589.6 865.6 585.8L846.8 543.7H760.3L742 584.5C740.6 588.7 739.2 594 739.9 598.8C740.2 607.7 748 614.1 759.7 615.5V618H698.6V615.3C710.3 613.9 717.5 604.2 724.6 589.9ZM803.1 448.2L764.4 534.4H842.6ZM938.5 393H1059.8C1103.5 397.8 1133.6 416.6 1133.9 451.9C1134.5 485.4 1106.9 505.6 1068.5 511.9C1080 520.1 1090.1 532 1111.3 558.5L1163.5 619.7C1198.6 657.2 1230.7 672.6 1263.4 676H1283.8V677.9C1272 681 1262.1 682 1251.9 682.3C1209.5 683.1 1175.9 667.2 1144.9 642.4C1126.8 628.1 1109 608.3 1088.3 584.2L1045.7 530.8C1035.5 517 1029.4 513.3 1016.3 512.4V507.8H1030.1C1066.5 509.1 1089.2 489.3 1090 454.8C1090 420 1067.7 403.3 1039.4 401.4H1000.1V590.2C1000.2 604.8 1007.4 613.8 1023.8 615.3V618H943.1V615.3C956.4 613.5 961.8 603.2 961.2 589.8V420.2C961.4 403.1 953.9 398.3 938.5 395.5ZM1293.2 389.1L1391.1 596.1C1398.3 610.7 1406.6 613.6 1416.6 615.4V618H1327.9V615.6C1340.8 613.2 1343.6 606.5 1343.9 601.6C1344.7 596.1 1342.5 590.6 1340.7 586.6L1320.8 543.7H1233.9L1216 583.2C1213.9 589.2 1212.4 593.9 1213.2 598.8C1214.3 607.4 1220.3 613.7 1233.4 615.4V618H1172.4V615.7C1185.5 613.1 1191.1 603.7 1198.7 589.4ZM1277.6 448.7L1238 534.4H1316.8Z"/></svg><p>Loading ERP…</p></div></main>
 </div>
</div>
<div class="scrim" id="scrim" data-act="close-drawer"></div>
<aside class="drawer" id="drawer" aria-label="Detail panel"></aside>
<div class="toast" id="toast"></div>
<script>
window.__erpBootWatch=setTimeout(function(){var m=document.getElementById("main");if(m&&m.querySelector(".loading"))m.innerHTML='<div class="card"><h3>ERP is not loading</h3><p class="muted">Please reload once. If it still does not load, share a screenshot.</p><button class="btn" onclick="location.reload()">Reload ERP</button></div>'},12000);
window.addEventListener("error",function(e){var m=document.getElementById("main");if(m&&m.querySelector(".loading"))m.innerHTML='<div class="card"><h3>ERP load error</h3><p class="muted">'+String(e.message||"Script error")+'</p><button class="btn" onclick="location.reload()">Reload ERP</button></div>'});
</script>
<script>
"use strict";
var S=null, view="Dashboard", drawerOrderId=null, drawerTab="Spec", drawerCustomerId=null;
var F={q:"",status:"",source:"",country:"",overdue:false};var dashRange=30;var CF={q:"",tier:""};
var selVendor="", selTrack="", showNewOrder=false, busy=false;
var ROLES=["Super Admin","Operations Manager","Sales Manager","Sales Executive","CAD Manager","Procurement Manager","Inventory Manager","Production Manager","Finance Manager","QC Manager","Dispatch Manager","Customer Support","Auditor","Vendor","Customer","Sales Partner"];
`;
