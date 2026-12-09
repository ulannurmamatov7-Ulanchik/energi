/* Энергия дома KG — 6 функций для конкурса (декабрь 2026).
   1) Счёт за свет  2) Карта солнца  3) Мой план (печать/PDF)
   4) Переключатель RU/KG  5) Рейтинг (демо, только в браузере)  6) О проекте.
   Обычный <script>, без модулей и сервера: работает и при открытии файла с диска (file://).
   Тексты на кыргызском нужно проверить носителю языка. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LS = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem('edkg_' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('edkg_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var root = document.documentElement;
  function lang() { return root.getAttribute('data-lang') === 'kg' ? 'kg' : 'ru'; }
  function T(ru, kg) { return lang() === 'kg' ? kg : ru; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n, d) { var x = Number(n) || 0; return x.toLocaleString('ru-RU', { maximumFractionDigits: d || 0, minimumFractionDigits: 0 }); }
  function num(v) { var x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : NaN; }
  function toast(msg) { var t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 2800); }
  function pushHistory(title, detail) {
    var a = LS.get('history', []);
    a.unshift({ type: 'bill', title: title, detail: detail, date: new Date().toLocaleString('ru-KG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) });
    LS.set('history', a.slice(0, 40));
  }

  /* ================= Тарифы (источник указан на странице) ================= */
  var TARIFF = {
    low: 1.64, high: 2.94, limit: 700, aid: 0.50,
    date: '04.12.2026',
    src: [
      { t: 'Economist.kg, 04.12.2026: «Вместо 3.65 сома» (бытовой тариф 1,64 / 2,94 сом без налогов)', u: 'https://economist.kg/enierghietika/2026/12/04/bytovoy-tarif-novostroyki-kyrgyzstan/' },
      { t: '24.kg, 10.03.2026: «Новые тарифы на электроэнергию… с 1 мая»', u: 'https://24.kg/ekonomika/365319_novyie_tarifyi_naelektroenergiyu_vkyirgyizstane_ckolko_budem_platit_s1maya/' }
    ]
  };
  function billFor(kwh, type) {
    kwh = Math.max(0, kwh || 0);
    if (type === 'mountain') return { low: kwh, high: 0, som: kwh * TARIFF.low, lowP: TARIFF.low };
    var lowP = type === 'aid' ? TARIFF.aid : TARIFF.low;
    var low = Math.min(kwh, TARIFF.limit), high = Math.max(0, kwh - TARIFF.limit);
    return { low: low, high: high, som: low * lowP + high * TARIFF.high, lowP: lowP };
  }
  function srcHtml(list) {
    return list.map(function (s) { return '<a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>'; }).join('<br>');
  }

  /* ================= CSS ================= */
  var css = [
    '.cf-tiles{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:0 0 22px}',
    '.cf-tiles-head{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:4px 0 12px}.cf-tiles-head h2{font-size:19px;margin:0;letter-spacing:-.4px}.cf-tiles-head p{font-size:12px;color:var(--muted);margin:3px 0 0}',
    '.cf-tile{border:1px solid var(--line);background:var(--white);border-radius:18px;padding:16px 14px;text-align:left;color:var(--ink);display:flex;flex-direction:column;gap:6px;box-shadow:var(--shadow);transition:transform .15s,border-color .15s}',
    '.cf-tile:hover{transform:translateY(-3px);border-color:#9ccdb4}.cf-tile .cf-emo{font-size:30px;line-height:1}.cf-tile strong{font-size:15px;line-height:1.25}.cf-tile small{font-size:12px;color:var(--muted);line-height:1.4}.cf-tile b{margin-top:auto;font-size:12px;color:var(--green)}',
    '@media(max-width:1100px){.cf-tiles{grid-template-columns:repeat(3,1fr)}}@media(max-width:680px){.cf-tiles{grid-template-columns:1fr 1fr;gap:9px}.cf-tile{padding:13px 12px}.cf-tile small{font-size:11px}}',
    '.cf-lang{display:inline-flex;border:1px solid var(--line);border-radius:12px;background:var(--white);padding:3px;gap:2px}.cf-lang button{border:0;background:transparent;color:var(--muted);font-weight:800;font-size:12px;padding:6px 9px;border-radius:9px;line-height:1}.cf-lang button.on{background:var(--green);color:#fff}',
    '.cf-kg-note{display:none;margin:0 0 14px;padding:9px 12px;border-radius:12px;background:#fff4df;color:#6b4a10;font-size:12px;border:1px solid #f1d9a6}html[data-lang="kg"] .cf-kg-note{display:block}',
    '.cf-h{display:flex;align-items:center;gap:10px;font-size:17px;margin:2px 0 12px;line-height:1.3}.cf-step-n{width:30px;height:30px;border-radius:50%;background:var(--green);color:#fff;display:inline-grid;place-items:center;font-weight:800;font-size:14px;flex:none}',
    '.cf-block{margin-bottom:22px}',
    '.cf-tabs{display:flex;gap:8px;flex-wrap:wrap}.cf-tab,.cf-opt{border:2px solid var(--line);background:var(--white);color:var(--ink);border-radius:16px;padding:12px 14px;text-align:left;display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px;transition:border-color .15s,background .15s}',
    '.cf-tab:hover,.cf-opt:hover{border-color:#9ccdb4}.cf-tab.on,.cf-opt.on{border-color:var(--green);background:var(--mint)}.cf-tab .cf-emo,.cf-opt .cf-emo{font-size:24px;line-height:1}.cf-opt small,.cf-tab small{display:block;font-weight:400;font-size:12px;color:var(--muted)}',
    '.cf-choice{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}',
    '.cf-inputs{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cf-inputs .field label{font-size:13px}.cf-big{font-size:22px!important;padding:13px 14px!important;border-radius:14px!important;font-weight:750}',
    '.cf-hint{font-size:12px;color:var(--muted);margin:8px 0 0;line-height:1.5}.cf-err{color:#c2462e;font-size:13px;font-weight:650;margin-top:8px}',
    '.cf-app{display:grid;grid-template-columns:38px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}.cf-app:last-child{border:0}.cf-app .cf-emo{font-size:26px;text-align:center}.cf-app strong{font-size:14px;display:block}.cf-app small{font-size:11px;color:var(--muted)}',
    '.cf-ctrls{display:flex;gap:10px}.cf-ctrl{display:grid;justify-items:center;gap:2px}.cf-ctrl span{font-size:10px;color:var(--muted)}',
    '.cf-stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--white)}.cf-stepper button{border:0;background:var(--mint);color:var(--deep);width:34px;height:34px;font-size:18px;font-weight:800;line-height:1}.cf-stepper output{min-width:44px;text-align:center;font-weight:750;font-size:14px}',
    '.cf-app.is-on{background:linear-gradient(90deg,var(--mint),transparent);border-radius:12px}',
    '@media(max-width:680px){.cf-app{grid-template-columns:34px 1fr}.cf-ctrls{grid-column:1/-1;justify-content:flex-end}.cf-inputs{grid-template-columns:1fr}}',
    '.cf-sticky{position:sticky;top:16px}',
    '.cf-mbar{display:none}@media(max-width:680px){#view-bill.active .cf-mbar.show{display:flex;position:fixed;left:12px;right:12px;bottom:80px;z-index:8;align-items:center;justify-content:space-between;gap:10px;border:0;border-radius:16px;padding:12px 16px;background:var(--deep);color:#fff;box-shadow:0 10px 30px #0f503e55;font-size:13px;text-align:left}.cf-mbar b{font-size:20px;color:var(--lime)}#view-bill{padding-bottom:70px}#view-bill:has(input:focus) .cf-mbar{display:none!important}}',
    '.cf-meter{position:relative;height:14px;border-radius:99px;background:#ffffff22;overflow:hidden;margin:14px 0 6px}.cf-meter i{position:absolute;left:0;top:0;bottom:0;background:var(--lime);border-radius:99px;transition:width .5s}.cf-meter i.over{background:linear-gradient(90deg,var(--lime) var(--th),#f6a34c var(--th))}.cf-meter u{position:absolute;top:0;bottom:0;width:3px;background:#fff;text-decoration:none}',
    '.cf-meter-l{display:flex;justify-content:space-between;font-size:11px;color:#c8dbd0;gap:8px}',
    '.cf-explain{font-size:13px!important;color:#e1efe7!important;line-height:1.55;margin:12px 0 0!important;max-width:none!important}',
    '.cf-chips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.cf-chip{border:1px solid #ffffff40;background:transparent;color:#fff;border-radius:99px;padding:8px 13px;font-weight:750;font-size:13px}.cf-chip.on{background:var(--lime);color:#193b2d;border-color:var(--lime)}',
    '.cf-save{background:#ffffff14;border-radius:14px;padding:12px 14px;margin-top:4px;position:relative;z-index:1}.cf-save b{font-size:24px;color:var(--lime);display:block;line-height:1.2}.cf-save span{font-size:12px;color:#d8e7de}',
    '.cf-save ul{margin:8px 0 0;padding-left:18px;font-size:12px;color:#d8e7de;line-height:1.55}',
    '.cf-warn{background:#f6a34c26;border:1px solid #f6a34c80;color:#ffe2bf;border-radius:12px;padding:10px 12px;font-size:12px;margin-top:12px;position:relative;z-index:1}',
    '.result-card .cf-src{color:#b9d0c3}.result-card .cf-src a{color:var(--lime)}',
    '.cf-src{font-size:11px;color:var(--muted);margin-top:12px;line-height:1.55}.cf-src a{color:var(--green);overflow-wrap:anywhere}',
    '.cf-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;position:relative;z-index:1}.cf-actions .btn{margin-top:0!important}',
    /* О проекте */
    '.cf-about-hero{background:linear-gradient(120deg,#0f503e,#167d5a);color:#fff;border-radius:24px;padding:28px;margin-bottom:6px;position:relative;overflow:hidden}.cf-about-hero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:1px solid #ffffff22;box-shadow:0 0 0 26px #ffffff08,0 0 0 52px #ffffff06}',
    '.cf-about-hero h1{font-size:clamp(24px,3vw,34px);margin:6px 0 8px;letter-spacing:-1px;line-height:1.15;position:relative;z-index:1}.cf-about-hero p{color:#d3e8dc;max-width:700px;margin:0;font-size:14px;position:relative;z-index:1}.cf-about-hero .eyebrow{color:var(--lime)}',
    '.cf-grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.cf-grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.cf-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}',
    '@media(max-width:1000px){.cf-grid4{grid-template-columns:1fr 1fr}}@media(max-width:900px){.cf-grid3{grid-template-columns:1fr}}@media(max-width:680px){.cf-grid2,.cf-grid4{grid-template-columns:1fr}}',
    '.cf-card{border:1px solid var(--line);background:var(--white);border-radius:18px;padding:18px;box-shadow:var(--shadow)}.cf-card h3{margin:6px 0 6px;font-size:16px}.cf-card p{margin:0;font-size:13px;color:var(--muted);line-height:1.55}.cf-card .cf-emo{font-size:28px}',
    '.cf-num{font-size:30px;font-weight:800;letter-spacing:-1px;color:var(--green);line-height:1.1}.cf-num small{font-size:14px;letter-spacing:0}',
    '.cf-sec{margin:28px 0 12px;font-size:20px;letter-spacing:-.4px}',
    '.cf-badge{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.06em;padding:4px 8px;border-radius:8px;background:var(--mint);color:var(--green);text-transform:uppercase}.cf-badge.plan{background:#fff4df;color:#9b6b18}',
    '.cf-tool-list{display:grid;gap:8px}.cf-tool-list button{display:flex;gap:10px;align-items:center;border:1px solid var(--line);background:var(--white);color:var(--ink);border-radius:14px;padding:10px 12px;text-align:left;font-size:13px}.cf-tool-list button b{display:block;font-size:14px}.cf-tool-list button small{color:var(--muted)}',
    /* Карта */
    '.cf-map-layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(280px,.85fr);gap:16px;align-items:start}@media(max-width:900px){.cf-map-layout{grid-template-columns:1fr}}',
    '.cf-map{display:grid;grid-template-columns:repeat(4,1fr);grid-template-areas:"talas chuy chuy issyk" "jalal jalal naryn naryn" "batken osh osh osh";gap:8px;padding:12px;border-radius:22px;background:var(--mint);border:1px solid var(--line)}',
    '.cf-reg{position:relative;border-radius:16px;padding:12px;min-height:104px;border:3px solid transparent;text-align:left;color:#3d2a05;display:flex;flex-direction:column;justify-content:space-between;gap:6px;background:#ffe08a;background:color-mix(in srgb,#ffb52e calc(var(--sun)*100%),#fff3c9);transition:transform .15s,border-color .15s,box-shadow .15s}',
    '.cf-reg:hover{transform:translateY(-2px)}.cf-reg.on{border-color:var(--deep);box-shadow:0 10px 24px #0f503e33}.cf-reg strong{font-size:14px;line-height:1.2}.cf-reg small{font-size:11px;opacity:.85}.cf-reg .cf-sun{display:inline-block;align-self:flex-start;font-size:calc(18px + var(--sun)*16px);line-height:1}.cf-reg.on .cf-sun{animation:cf-spin 8s linear infinite}',
    '.cf-reg i.cf-est{position:absolute;right:8px;top:8px;font-style:normal;font-size:9px;font-weight:800;background:#ffffffb3;border-radius:6px;padding:2px 5px}',
    '@keyframes cf-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.cf-reg.on .cf-sun{animation:none}}',
    '.cf-legend{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--muted);margin-top:8px}.cf-legend i{flex:1;height:8px;border-radius:99px;background:linear-gradient(90deg,#fff3c9,#ffb52e)}',
    '@media(max-width:680px){.cf-map{grid-template-columns:1fr 1fr;grid-template-areas:"talas chuy" "jalal issyk" "batken naryn" "osh osh"}.cf-reg{min-height:86px}}',
    '.cf-seasons{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0;position:relative;z-index:1}.cf-seasons div{background:#ffffff14;border-radius:12px;padding:9px 6px;text-align:center}.cf-seasons b{display:block;font-size:16px;color:#fff}.cf-seasons span{font-size:10px;color:#c8dbd0}',
    '.cf-bars{display:grid;gap:9px}.cf-bar-row{display:grid;grid-template-columns:120px 1fr 90px;gap:10px;align-items:center;font-size:12px;border:0;background:none;color:var(--ink);padding:3px 4px;border-radius:8px;text-align:left}.cf-bar-row.on{background:var(--mint);font-weight:750}.cf-bar{height:12px;border-radius:99px;background:var(--mint);overflow:hidden}.cf-bar-row.on .cf-bar{background:var(--white)}.cf-bar i{display:block;height:100%;background:linear-gradient(90deg,#f6c34c,#f6a34c);border-radius:99px;transition:width .5s}.cf-bar-row b{text-align:right}',
    '@media(max-width:680px){.cf-bar-row{grid-template-columns:90px 1fr 70px}}',
    /* План */
    '.cf-wiz{max-width:780px}.cf-prog{height:10px;border-radius:99px;background:var(--mint);overflow:hidden;margin:6px 0 18px}.cf-prog i{display:block;height:100%;background:var(--green);transition:width .3s}',
    '.cf-q{font-size:22px;margin:4px 0 6px;letter-spacing:-.4px;line-height:1.25}.cf-qsub{font-size:13px;color:var(--muted);margin:0 0 14px}.cf-nav{display:flex;justify-content:space-between;gap:10px;margin-top:18px}',
    '.cf-sheet{border:1px solid var(--line);background:var(--white);border-radius:22px;padding:22px}.cf-sheet-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:14px}.cf-sheet-head h2{margin:4px 0;font-size:24px;letter-spacing:-.6px}.cf-sheet-head p{margin:0;font-size:13px;color:var(--muted)}',
    '.cf-goal{background:var(--mint);border-radius:16px;padding:14px 16px;margin-bottom:14px;font-size:14px}.cf-goal b{color:var(--green);font-size:18px}',
    '.cf-top3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px}.cf-top3 div{border:2px solid var(--green);border-radius:16px;padding:12px;font-size:13px}.cf-top3 .cf-emo{font-size:24px}.cf-top3 b{display:block;margin:4px 0 2px;font-size:14px}.cf-top3 small{color:var(--muted)}',
    '@media(max-width:680px){.cf-top3{grid-template-columns:1fr}}',
    '.cf-weeks{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:680px){.cf-weeks{grid-template-columns:1fr}}.cf-week{border:1px solid var(--line);border-radius:16px;padding:12px 14px;break-inside:avoid}.cf-week h4{margin:0 0 6px;font-size:15px;display:flex;justify-content:space-between}.cf-week h4 small{font-weight:400;color:var(--muted);font-size:11px}',
    '.cf-task{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px dashed var(--line);font-size:13px;line-height:1.45;cursor:pointer}.cf-task:last-child{border:0}.cf-task input{width:20px;height:20px;accent-color:var(--green);flex:none;margin:0}.cf-task.done span{text-decoration:line-through;color:var(--muted)}.cf-task small{display:block;color:var(--muted);font-size:11px}',
    '.cf-print-tip{font-size:12px;color:var(--muted);margin-top:8px}',
    /* Рейтинг */
    '.cf-demo{display:flex;gap:12px;align-items:flex-start;background:#fff4df;border:1px solid #f1d9a6;color:#6b4a10;border-radius:16px;padding:14px 16px;margin-bottom:16px;font-size:13px;line-height:1.5}.cf-demo .cf-emo{font-size:24px}',
    '.cf-podium{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;align-items:end;margin:6px 0 16px}.cf-pod{border-radius:16px 16px 6px 6px;padding:12px;text-align:center;color:#3a2a05;display:flex;flex-direction:column;justify-content:flex-end;gap:2px}.cf-pod .cf-emo{font-size:30px}.cf-pod strong{display:block;font-size:14px;overflow-wrap:anywhere}.cf-pod b{font-size:20px}',
    '.cf-pod.p1{min-height:170px;background:linear-gradient(180deg,#fff1b8,#ffd75e)}.cf-pod.p2{min-height:140px;background:linear-gradient(180deg,#f2f5f8,#d3dae2)}.cf-pod.p3{min-height:118px;background:linear-gradient(180deg,#ffe8d6,#f3be92)}.cf-pod.empty{opacity:.45}',
    '.cf-row{display:grid;grid-template-columns:38px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:10px 6px;border-bottom:1px solid var(--line)}.cf-row.me{background:var(--mint);border-radius:12px}.cf-place{width:34px;height:34px;border-radius:50%;background:var(--mint);display:grid;place-items:center;font-weight:800;font-size:14px}.cf-row.me .cf-place{background:var(--white)}',
    '.cf-row strong{font-size:14px;display:block;overflow-wrap:anywhere}.cf-row small{font-size:11px;color:var(--muted)}.cf-pts{font-weight:800;font-size:17px;white-space:nowrap}.cf-act{display:flex;gap:4px}.cf-act button{border:1px solid var(--line);background:var(--white);color:var(--ink);border-radius:9px;padding:6px 8px;font-size:12px;font-weight:750}',
    '@media(max-width:680px){.cf-row{grid-template-columns:34px 1fr auto}.cf-act{grid-column:1/-1;justify-content:flex-end}}',
    /* Тёмная тема */
    'html[data-theme="dark"] .cf-stepper button{color:#d9f36a}',
    'html[data-theme="dark"] .cf-num,html[data-theme="dark"] .cf-tile b,html[data-theme="dark"] .cf-src a,html[data-theme="dark"] .cf-goal b{color:#7fd6a8}',
    'html[data-theme="dark"] .cf-badge{color:#9be0bb}html[data-theme="dark"] .cf-badge.plan{background:#3a2e14;color:#f3dba6}',
    'html[data-theme="dark"] .cf-demo,html[data-theme="dark"] .cf-kg-note{background:#3a2e14;border-color:#5a4720;color:#f3dba6}',
    'html[data-theme="dark"] .cf-reg{background:#6b5520;background:color-mix(in srgb,#c98a12 calc(var(--sun)*100%),#2d2a1a);color:#fff3d6}html[data-theme="dark"] .cf-reg.on{border-color:#d9f36a}html[data-theme="dark"] .cf-reg i.cf-est{background:#00000059}',
    'html[data-theme="dark"] .cf-legend i{background:linear-gradient(90deg,#2d2a1a,#c98a12)}',
    'html[data-theme="dark"] .cf-tab:hover,html[data-theme="dark"] .cf-opt:hover{border-color:#3f7a5d}html[data-theme="dark"] .cf-tab.on,html[data-theme="dark"] .cf-opt.on,html[data-theme="dark"] .cf-top3 div{border-color:#3fae7b}',
    'html[data-theme="dark"] .cf-err{color:#ff9a7e}',
    /* Печать: только план или страница «О проекте» */
    '@media print{',
    'html.cf-print-plan,html.cf-print-about{--ink:#172b27;--muted:#4f625a;--white:#fff;--line:#cfdcd3;--mint:#e8f5ee;--paper:#fff;--shadow:none;color-scheme:light}',
    'html.cf-print-plan body,html.cf-print-about body{background:#fff!important;color:#172b27!important}',
    'html.cf-print-plan .sidebar,html.cf-print-plan .topbar,html.cf-print-plan .bottom-nav,html.cf-print-plan .toast,html.cf-print-plan .modal-backdrop,html.cf-print-plan .theme-fab,html.cf-print-plan .cf-kg-note,',
    'html.cf-print-about .sidebar,html.cf-print-about .topbar,html.cf-print-about .bottom-nav,html.cf-print-about .toast,html.cf-print-about .modal-backdrop,html.cf-print-about .theme-fab,html.cf-print-about .cf-kg-note{display:none!important}',
    'html.cf-print-plan .shell,html.cf-print-about .shell{display:block!important;padding:0!important}html.cf-print-plan .content,html.cf-print-about .content{padding:0!important}',
    'html.cf-print-plan .view{display:none!important}html.cf-print-plan #view-plan{display:block!important}html.cf-print-plan #view-plan>*:not(.cf-sheet-wrap){display:none!important}',
    'html.cf-print-about .view{display:none!important}html.cf-print-about #view-about{display:block!important}',
    '.cf-noprint{display:none!important}.cf-sheet{border:0!important;padding:0!important}.cf-card,.cf-week{box-shadow:none!important;break-inside:avoid}',
    '.cf-about-hero{-webkit-print-color-adjust:exact;print-color-adjust:exact}.cf-task input{-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'contest-css'; st.textContent = css; document.head.appendChild(st);

  /* ================= Каркас: меню, плитки, разделы ================= */
  var ICONS = {
    bill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 7h7M8.5 11h7M8.5 15h4"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/></svg>',
    plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 4h6m-7 2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><path d="m9 13 2 2 4-4"/></svg>',
    rating: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 21h8m-4-4v4M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 3m10-3h3a3 3 0 0 1-3 3"/></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/></svg>'
  };
  var VIEWS = [
    { id: 'bill', emo: '🧾', ru: 'Счёт за свет', kg: 'Жарык үчүн төлөм', dru: 'Сколько платить в этом месяце и как заплатить меньше', dkg: 'Бул айда канча төлөйсүз жана кантип азыраак төлөйсүз' },
    { id: 'map', emo: '🗺️', ru: 'Карта солнца', kg: 'Күн картасы', dru: 'Сколько даст панель на крыше в вашем регионе', dkg: 'Сиздин аймакта чатырдагы панель канча берет' },
    { id: 'plan', emo: '✅', ru: 'Мой план', kg: 'Менин планым', dru: '7 простых вопросов — и готовый план на месяц', dkg: '7 жөнөкөй суроо — жана айлык даяр план' },
    { id: 'rating', emo: '🏆', ru: 'Рейтинг', kg: 'Рейтинг', dru: 'Семьи и классы соревнуются в челлендже', dkg: 'Үй-бүлөлөр жана класстар челленджде жарышат' },
    { id: 'about', emo: '💡', ru: 'О проекте', kg: 'Долбоор жөнүндө', dru: 'Проблема, решение, цифры и план — для жюри', dkg: 'Көйгөй, чечим, сандар жана план — калыстар үчүн' }
  ];
  function i18nSpan(ru, kg) { return '<span data-cf-ru="' + esc(ru) + '" data-cf-kg="' + esc(kg) + '">' + esc(T(ru, kg)) + '</span>'; }

  // меню слева
  var navs = $$('.sidebar .nav');
  if (navs.length) {
    var last = navs[navs.length - 1];
    last.insertAdjacentHTML('afterend', '<div class="nav-label" style="margin-top:25px">' + i18nSpan('Полезно всем', 'Баарына пайдалуу') + '</div><nav class="nav cf-nav-extra" aria-label="Новые инструменты">' +
      VIEWS.map(function (v) { return '<button data-view="' + v.id + '">' + ICONS[v.id] + i18nSpan(v.ru, v.kg) + '</button>'; }).join('') + '</nav>');
  }
  // плитки на главной
  var stats = $('#view-home .stats');
  if (stats) {
    stats.insertAdjacentHTML('afterend', '<div class="cf-tiles-head"><div><h2>' + i18nSpan('Новое: полезно каждой семье', 'Жаңы: ар бир үй-бүлөгө пайдалуу') + '</h2><p>' + i18nSpan('Нажмите на карточку — всё объясним по шагам', 'Картаны басыңыз — баарын кадам-кадамы менен түшүндүрөбүз') + '</p></div></div><div class="cf-tiles">' +
      VIEWS.map(function (v) { return '<button type="button" class="cf-tile" data-go="' + v.id + '"><span class="cf-emo" aria-hidden="true">' + v.emo + '</span><strong>' + i18nSpan(v.ru, v.kg) + '</strong><small>' + i18nSpan(v.dru, v.dkg) + '</small><b>' + i18nSpan('Открыть →', 'Ачуу →') + '</b></button>'; }).join('') + '</div>');
  }
  // разделы
  var lastView = $$('.content .view').pop();
  var holder = '';
  VIEWS.forEach(function (v) { holder += '<section class="view" id="view-' + v.id + '"></section>'; });
  if (lastView) lastView.insertAdjacentHTML('afterend', holder);
  // предупреждение о переводе
  var topbar = $('.topbar');
  if (topbar) topbar.insertAdjacentHTML('afterend', '<div class="cf-kg-note" role="note">🇰🇬 Кыргызча котормо азырынча бета: аны эне тилинде сүйлөгөн адам текшериши керек. Айрым бөлүмдөр (оюндар, узун тексттер) орусча калды.</div>');

  /* ================= 1. Счёт за свет ================= */
  var APPS = [
    { id: 'led', emo: '💡', ru: 'LED-лампа', kg: 'LED-лампа', w: 10, n: 5, h: 5 },
    { id: 'oldlamp', emo: '🔆', ru: 'Обычная лампа (старая)', kg: 'Кадимки (эски) лампа', w: 75, n: 0, h: 5 },
    { id: 'fridge', emo: '🧊', ru: 'Холодильник', kg: 'Муздаткыч', w: 60, n: 1, h: 24, note: { ru: 'в среднем, мотор работает не всё время', kg: 'орточо, мотор дайыма иштебейт' } },
    { id: 'tv', emo: '📺', ru: 'Телевизор', kg: 'Телевизор', w: 100, n: 1, h: 4 },
    { id: 'pc', emo: '💻', ru: 'Компьютер / приставка', kg: 'Компьютер / приставка', w: 150, n: 0, h: 3 },
    { id: 'charger', emo: '📱', ru: 'Зарядка телефона', kg: 'Телефон кубаттагыч', w: 10, n: 2, h: 3 },
    { id: 'router', emo: '📶', ru: 'Wi-Fi роутер', kg: 'Wi-Fi роутер', w: 10, n: 1, h: 24 },
    { id: 'kettle', emo: '🫖', ru: 'Электрочайник', kg: 'Электр чайнек', w: 2000, n: 1, h: 0.5 },
    { id: 'stove', emo: '🍳', ru: 'Электроплита', kg: 'Электр плита', w: 1500, n: 0, h: 1 },
    { id: 'washer', emo: '👕', ru: 'Стиральная машина', kg: 'Кир жуугуч машина', w: 500, n: 0, h: 1 },
    { id: 'iron', emo: '🧺', ru: 'Утюг', kg: 'Үтүк', w: 1000, n: 0, h: 0.25 },
    { id: 'boiler', emo: '🚿', ru: 'Бойлер (водонагреватель)', kg: 'Бойлер (суу ысыткыч)', w: 1500, n: 0, h: 2 },
    { id: 'heater', emo: '🔥', ru: 'Электрообогреватель', kg: 'Электр жылыткыч', w: 2000, n: 0, h: 4 }
  ];
  var HOURS = [0, 0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];
  var bill = LS.get('bill_state', null) || { mode: 'meter', prev: '', cur: '', kwh: '', tariff: 'normal', pct: 10, apps: {} };
  APPS.forEach(function (a) { if (!bill.apps[a.id]) bill.apps[a.id] = { n: a.n, h: a.h }; });
  function saveBill() { LS.set('bill_state', bill); }
  function hoursLabel(h) { return h < 1 && h > 0 ? fmt(h * 60) + T(' мин', ' мүн') : fmt(h, 2) + T(' ч', ' с'); }
  function appKwh(a) { var s = bill.apps[a.id]; return a.w * s.n * s.h * 30 / 1000; }
  function billKwh() {
    if (bill.mode === 'meter') {
      var p = num(bill.prev), c = num(bill.cur);
      if (isNaN(p) || isNaN(c)) return { kwh: null };
      if (c < p) return { kwh: null, err: T('Сегодняшние показания должны быть больше прошлых. Проверьте цифры.', 'Бүгүнкү көрсөткүч мурункудан чоң болушу керек. Сандарды текшериңиз.') };
      if (c - p > 20000) return { kwh: null, err: T('Слишком большая разница. Проверьте, нет ли лишней цифры.', 'Айырма өтө чоң. Ашыкча сан жокпу, текшериңиз.') };
      return { kwh: c - p };
    }
    if (bill.mode === 'kwh') { var k = num(bill.kwh); return isNaN(k) || k < 0 ? { kwh: null } : { kwh: k }; }
    return { kwh: APPS.reduce(function (s, a) { return s + appKwh(a); }, 0) };
  }
  function renderBill() {
    var el = $('#view-bill'); if (!el) return;
    var tabs = [
      { id: 'meter', emo: '🔢', ru: 'У меня есть показания счётчика', kg: 'Менде эсептегичтин көрсөткүчү бар' },
      { id: 'kwh', emo: '🧾', ru: 'Я знаю кВт·ч из квитанции', kg: 'Квитанциядан кВт·с билем' },
      { id: 'apps', emo: '🔌', ru: 'Посчитать по приборам', kg: 'Шаймандар боюнча эсептөө' }
    ];
    var tariffs = [
      { id: 'normal', emo: '🏠', ru: 'Обычный дом или квартира', kg: 'Кадимки үй же батир', sru: '1,64 сом до 700 кВт·ч, дальше 2,94', skg: '700 кВт·с чейин 1,64 сом, андан ары 2,94' },
      { id: 'mountain', emo: '⛰️', ru: 'Высокогорный район', kg: 'Бийик тоолуу аймак', sru: '1,64 сом без лимита 700', skg: '700 чеги жок, 1,64 сом' },
      { id: 'aid', emo: '🤝', ru: 'Семья получает «Үй-бүлөгө көмөк»', kg: '«Үй-бүлөгө көмөк» алган үй-бүлө', sru: '0,50 сом до 700 кВт·ч', skg: '700 кВт·с чейин 0,50 сом' }
    ];
    el.innerHTML =
      '<div class="page-title"><div class="eyebrow">' + T('Калькулятор · тарифы Кыргызстана', 'Калькулятор · Кыргызстандын тарифтери') + '</div><h1>' + T('Сколько стоит ваш свет?', 'Жарыгыңыз канча турат?') + '</h1><p>' + T('Три шага: выберите способ, введите цифры, посмотрите сумму в сомах и сколько можно сэкономить.', 'Үч кадам: ыкманы тандаңыз, сандарды жазыңыз, сом менен сумманы жана канча үнөмдөөгө болорун көрүңүз.') + '</p></div>' +
      '<div class="calc-layout"><div class="form-panel">' +
      '<div class="cf-block"><h3 class="cf-h"><span class="cf-step-n">1</span>' + T('Как будем считать?', 'Кантип эсептейбиз?') + '</h3><div class="cf-choice" role="group">' +
      tabs.map(function (t) { return '<button type="button" class="cf-tab' + (bill.mode === t.id ? ' on' : '') + '" data-bill-mode="' + t.id + '" aria-pressed="' + (bill.mode === t.id) + '"><span class="cf-emo" aria-hidden="true">' + t.emo + '</span><span>' + T(t.ru, t.kg) + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="cf-block"><h3 class="cf-h"><span class="cf-step-n">2</span>' + (bill.mode === 'meter' ? T('Введите цифры со счётчика', 'Эсептегичтеги сандарды жазыңыз') : bill.mode === 'kwh' ? T('Сколько кВт·ч в квитанции?', 'Квитанцияда канча кВт·с?') : T('Отметьте, что есть дома', 'Үйдө эмнелер бар, белгилеңиз')) + '</h3>' + billInputs() + '</div>' +
      '<div class="cf-block" style="margin-bottom:0"><h3 class="cf-h"><span class="cf-step-n">3</span>' + T('Какой у вас тариф?', 'Сиздин тариф кандай?') + '</h3><div class="cf-choice">' +
      tariffs.map(function (t) { return '<button type="button" class="cf-opt' + (bill.tariff === t.id ? ' on' : '') + '" data-bill-tariff="' + t.id + '" aria-pressed="' + (bill.tariff === t.id) + '"><span class="cf-emo" aria-hidden="true">' + t.emo + '</span><span>' + T(t.ru, t.kg) + '<small>' + T(t.sru, t.skg) + '</small></span></button>'; }).join('') + '</div>' +
      '<p class="cf-hint">' + T('Не знаете? Выбирайте «Обычный дом» — он подходит большинству семей.', 'Билбейсизби? «Кадимки үйдү» тандаңыз — ал көпчүлүк үй-бүлөгө туура келет.') + '</p></div>' +
      '</div><div><div class="result-card cf-sticky" id="billResult" aria-live="polite"></div></div></div>' +
      '<button type="button" class="cf-mbar" id="cfBillBar"></button><div class="notice">' + T('Расчёт приблизительный: тарифы указаны без налогов, в квитанции сумма может немного отличаться. Тарифы на ' + TARIFF.date + '. Для семей с пособием сверх 700 кВт·ч считаем по 2,94 сом — уточните в своей энергокомпании.', 'Эсеп болжолдуу: тарифтер салыксыз көрсөтүлгөн, квитанциядагы сумма бир аз башкача болушу мүмкүн. Тарифтер ' + TARIFF.date + ' боюнча. Жөлөкпул алган үй-бүлөлөр үчүн 700 кВт·с ашканын 2,94 сом менен эсептейбиз — энергокомпанияңыздан тактаңыз.') + '</div>';
    updateBill();
  }
  function billInputs() {
    if (bill.mode === 'meter') return '<div class="cf-inputs"><div class="field"><label for="cfPrev">' + T('Прошлые показания (из прошлой квитанции)', 'Мурунку көрсөткүч (өткөн квитанциядан)') + '</label><input class="cf-big" id="cfPrev" inputmode="decimal" type="number" min="0" placeholder="12450" value="' + esc(bill.prev) + '"></div><div class="field"><label for="cfCur">' + T('Сегодняшние показания (на счётчике)', 'Бүгүнкү көрсөткүч (эсептегичте)') + '</label><input class="cf-big" id="cfCur" inputmode="decimal" type="number" min="0" placeholder="12800" value="' + esc(bill.cur) + '"></div></div><p class="cf-hint">💡 ' + T('Цифры до запятой на счётчике — это кВт·ч. Разница между ними = сколько вы потратили.', 'Эсептегичтеги үтүргө чейинки сандар — кВт·с. Алардын айырмасы = канча коротконуңуз.') + '</p><div class="cf-err" id="cfErr" role="alert"></div>';
    if (bill.mode === 'kwh') return '<div class="field"><label for="cfKwh">' + T('Расход за месяц', 'Айлык чыгым') + '</label><div class="input-unit"><input class="cf-big" id="cfKwh" inputmode="decimal" type="number" min="0" placeholder="350" value="' + esc(bill.kwh) + '"><span>кВт·ч</span></div></div><p class="cf-hint">💡 ' + T('Обычно в квитанции есть строка «Расход» или «кВт·ч».', 'Адатта квитанцияда «Чыгым» же «кВт·с» деген сап болот.') + '</p>';
    return '<p class="cf-hint" style="margin:0 0 6px">' + T('Нажимайте + и −: сколько штук и сколько часов в день работает.', '+ жана − басыңыз: канча даана жана күнүнө канча саат иштейт.') + '</p><div>' + APPS.map(function (a) {
      var s = bill.apps[a.id];
      return '<div class="cf-app' + (s.n > 0 && s.h > 0 ? ' is-on' : '') + '" data-app="' + a.id + '"><span class="cf-emo" aria-hidden="true">' + a.emo + '</span><div><strong>' + T(a.ru, a.kg) + '</strong><small>' + fmt(a.w) + T(' Вт', ' Вт') + (a.note ? ' · ' + T(a.note.ru, a.note.kg) : '') + '</small></div><div class="cf-ctrls">' +
        '<div class="cf-ctrl"><div class="cf-stepper"><button type="button" data-step="n" data-d="-1" aria-label="' + T('меньше штук', 'азыраак') + '">−</button><output>' + s.n + '</output><button type="button" data-step="n" data-d="1" aria-label="' + T('больше штук', 'көбүрөөк') + '">+</button></div><span>' + T('штук', 'даана') + '</span></div>' +
        '<div class="cf-ctrl"><div class="cf-stepper"><button type="button" data-step="h" data-d="-1" aria-label="' + T('меньше часов', 'азыраак саат') + '">−</button><output>' + hoursLabel(s.h) + '</output><button type="button" data-step="h" data-d="1" aria-label="' + T('больше часов', 'көбүрөөк саат') + '">+</button></div><span>' + T('в день', 'күнүнө') + '</span></div></div></div>';
    }).join('') + '</div>';
  }
  function updateBill() {
    var box = $('#billResult'); if (!box) return;
    var r = billKwh(); var err = $('#cfErr'); if (err) err.textContent = r.err || '';
    var bar = $('#cfBillBar'); if (bar) { if (r.kwh == null) bar.classList.remove('show'); else { bar.classList.add('show'); bar.innerHTML = '<span>' + T('Ваш счёт', 'Төлөмүңүз') + '<br><b>≈ ' + fmt(billFor(r.kwh, bill.tariff).som) + ' ' + T('сом', 'сом') + '</b></span><span>' + T('Подробнее ↓', 'Кененирээк ↓') + '</span>'; } }
    if (r.kwh == null) {
      box.innerHTML = '<div class="eyebrow">' + T('Ваш счёт за месяц', 'Айлык төлөмүңүз') + '</div><h3>' + T('Сумма появится здесь', 'Сумма ушул жерде чыгат') + '</h3><p>' + T('Введите цифры — посчитаем сразу, без кнопок.', 'Сандарды жазыңыз — баскычсыз дароо эсептейбиз.') + '</p><div class="big-result">— ' + T('сом', 'сом') + '</div><div class="cf-src">' + T('Тарифы: ', 'Тарифтер: ') + srcHtml(TARIFF.src) + '</div>';
      return;
    }
    var kwh = r.kwh, b = billFor(kwh, bill.tariff);
    var scale = Math.max(1000, kwh * 1.15), th = TARIFF.limit / scale * 100, w = Math.min(100, kwh / scale * 100);
    var over = b.high > 0;
    var tName = bill.tariff === 'mountain' ? T('высокогорье', 'бийик тоо') : bill.tariff === 'aid' ? T('семья с пособием', 'жөлөкпул алган үй-бүлө') : T('обычный дом', 'кадимки үй');
    var explain;
    if (bill.tariff === 'mountain') explain = T('Каждый кВт·ч стоит 1,64 сом: ', 'Ар бир кВт·с 1,64 сом турат: ') + fmt(kwh) + ' × 1,64 = ' + fmt(b.som) + T(' сом.', ' сом.');
    else if (!over) explain = T('Первые 700 кВт·ч стоят по ', 'Алгачкы 700 кВт·с ') + fmt(b.lowP, 2) + T(' сом. Вы потратили ' + fmt(kwh) + ' — весь расход по низкой цене. 👍', ' сомдон турат. Сиз ' + fmt(kwh) + ' коротуңуз — баары арзан баада. 👍');
    else explain = '700 × ' + fmt(b.lowP, 2) + ' = ' + fmt(b.low * b.lowP) + T(' сом, и ещё ', ' сом, дагы ') + fmt(b.high) + ' × 2,94 = ' + fmt(b.high * TARIFF.high) + T(' сом.', ' сом.');
    var pct = bill.pct, savedKwh = kwh * pct / 100, savedSom = b.som - billFor(kwh - savedKwh, bill.tariff).som;
    var howTo = {
      10: [T('выключать свет, когда выходите из комнаты', 'бөлмөдөн чыкканда жарыкты өчүрүү'), T('выключать ТВ и зарядки из розетки на ночь', 'түнкүсүн ТВ жана кубаттагычты розеткадан сууруу')],
      20: [T('всё из 10% + заменить старые лампы на LED', '10% баарын + эски лампаларды LED менен алмаштыруу'), T('кипятить в чайнике только нужную воду', 'чайнекте керектүү сууну гана кайнатуу')],
      30: [T('всё из 20% + бойлер на 55–60 °C и выключать его днём', '20% баарын + бойлерди 55–60 °C коюп, күндүз өчүрүү'), T('обогреватель — только в комнате, где вы сейчас', 'жылыткыч — азыр турган бөлмөдө гана')]
    }[pct];
    var topApp = '';
    if (bill.mode === 'apps') {
      var sorted = APPS.filter(function (a) { return appKwh(a) > 0; }).sort(function (x, y) { return appKwh(y) - appKwh(x); });
      if (sorted.length) {
        var a = sorted[0], s = bill.apps[a.id], marg = over ? TARIFF.high : b.lowP;
        var hourLess = s.h >= 1 ? a.w * s.n * 1 * 30 / 1000 : 0;
        topApp = '<div class="cf-warn" style="background:#ffffff14;border-color:#ffffff30;color:#e1efe7">🔍 ' + T('Больше всего тратит: ', 'Эң көп коротот: ') + '<b>' + a.emo + ' ' + T(a.ru, a.kg) + '</b> — ' + fmt(appKwh(a)) + T(' кВт·ч в месяц', ' кВт·с айына') + (hourLess ? '. ' + T('Если включать его на 1 час в день меньше, сэкономите ≈ ', 'Аны күнүнө 1 саат азыраак күйгүзсөңүз, ≈ ') + '<b>' + fmt(hourLess * marg) + T(' сом в месяц', ' сом үнөмдөйсүз айына') + '</b>.' : '') + '</div>';
      }
    }
    box.innerHTML = '<div class="eyebrow">' + T('Ваш счёт за месяц', 'Айлык төлөмүңүз') + '</div>' +
      '<div class="big-result">≈ ' + fmt(b.som) + T(' сом', ' сом') + '</div><div class="result-sub">' + T('за ', '') + fmt(kwh) + T(' кВт·ч · тариф: ', ' кВт·с үчүн · тариф: ') + tName + '</div>' +
      (bill.tariff !== 'mountain' ? '<div class="cf-meter" aria-hidden="true"><i class="' + (over ? 'over' : '') + '" style="width:' + w + '%;--th:' + (over ? (th / w * 100) : 100) + '%"></i><u style="left:' + th + '%"></u></div><div class="cf-meter-l"><span>0</span><span>' + T('порог 700 кВт·ч', '700 кВт·с чеги') + '</span><span>' + fmt(scale) + '</span></div>' : '') +
      '<p class="cf-explain">' + explain + '</p>' +
      (over && bill.tariff !== 'mountain' ? '<div class="cf-warn">⚠️ ' + T('Вы перешли порог 700 кВт·ч. Каждый следующий кВт·ч дороже почти в 2 раза (2,94 вместо 1,64). Если сократить расход на ' + fmt(b.high) + ' кВт·ч, вы сэкономите ' + fmt(b.high * TARIFF.high) + ' сом.', '700 кВт·с чегинен аштыңыз. Андан кийинки ар бир кВт·с дээрлик 2 эсе кымбат (1,64 ордуна 2,94). Чыгымды ' + fmt(b.high) + ' кВт·с азайтсаңыз, ' + fmt(b.high * TARIFF.high) + ' сом үнөмдөйсүз.') + '</div>' : '') +
      '<div class="result-divider"></div><h3>' + T('Сколько можно сэкономить?', 'Канча үнөмдөөгө болот?') + '</h3>' +
      '<div class="cf-chips">' + [10, 20, 30].map(function (p) { return '<button type="button" class="cf-chip' + (pct === p ? ' on' : '') + '" data-pct="' + p + '">−' + p + '%</button>'; }).join('') + '</div>' +
      '<div class="cf-save"><b>≈ ' + fmt(savedSom) + T(' сом в месяц', ' сом айына') + '</b><span>' + T('≈ ' + fmt(savedSom * 12) + ' сом в год', 'жылына ≈ ' + fmt(savedSom * 12) + ' сом') + '</span><ul>' + howTo.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' + topApp +
      '<div class="cf-actions"><button type="button" class="btn btn-primary" id="cfBillSave">' + T('Сохранить в историю', 'Тарыхка сактоо') + '</button><button type="button" class="btn btn-outline" data-go="plan">' + T('Составить план экономии →', 'Үнөмдөө планын түзүү →') + '</button></div>' +
      '<div class="cf-src">' + T('Тарифы (без налогов): ', 'Тарифтер (салыксыз): ') + srcHtml(TARIFF.src) + '</div>';
    LS.set('bill_last', { kwh: Math.round(kwh), som: Math.round(b.som) });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('#cfBillBar')) { var rb = $('#billResult'); if (rb) rb.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    var t = e.target.closest('[data-bill-mode],[data-bill-tariff],[data-pct],#cfBillSave,[data-step]');
    if (!t || !t.closest('#view-bill')) return;
    if (t.dataset.billMode) { bill.mode = t.dataset.billMode; saveBill(); renderBill(); return; }
    if (t.dataset.billTariff) { bill.tariff = t.dataset.billTariff; saveBill(); $$('[data-bill-tariff]').forEach(function (b) { var on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); updateBill(); return; }
    if (t.dataset.pct) { bill.pct = +t.dataset.pct; saveBill(); updateBill(); return; }
    if (t.id === 'cfBillSave') { var l = LS.get('bill_last', null); if (l) { pushHistory(T('Счёт за свет', 'Жарык үчүн төлөм'), l.kwh + ' кВт·ч ≈ ' + fmt(l.som) + ' сом'); toast(T('Сохранено в историю', 'Тарыхка сакталды')); } return; }
    if (t.dataset.step) {
      var row = t.closest('[data-app]'), s = bill.apps[row.dataset.app], d = +t.dataset.d;
      if (t.dataset.step === 'n') s.n = Math.max(0, Math.min(30, s.n + d));
      else { var i = HOURS.indexOf(s.h); if (i < 0) i = 3; s.h = HOURS[Math.max(0, Math.min(HOURS.length - 1, i + d))]; }
      var outs = row.querySelectorAll('output'); outs[0].textContent = s.n; outs[1].textContent = hoursLabel(s.h);
      row.classList.toggle('is-on', s.n > 0 && s.h > 0); saveBill(); updateBill();
    }
  });
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'cfPrev') bill.prev = e.target.value; else if (id === 'cfCur') bill.cur = e.target.value; else if (id === 'cfKwh') bill.kwh = e.target.value; else return;
    saveBill(); updateBill();
  });

  /* ================= 6. О проекте ================= */
  var FACTS_SRC = [
    { t: 'K-News, 20.04.2026: «Энергобудущее Кыргызстана: от ГЭС к атомной энергетике» (данные Минэнерго)', u: 'https://knews.kg/2026/04/20/energobudushhee-kyrgyzstana-ot-ges-k-atomnoj-energetike/' }
  ].concat(TARIFF.src);
  function renderAbout() {
    var el = $('#view-about'); if (!el) return;
    var go = function (id, emo, ru, kg, dru, dkg) { return '<button type="button" data-go="' + id + '"><span class="cf-emo" aria-hidden="true" style="font-size:22px">' + emo + '</span><span><b>' + T(ru, kg) + '</b><small>' + T(dru, dkg) + '</small></span></button>'; };
    el.innerHTML =
      '<div class="cf-about-hero"><div class="eyebrow">' + T('Для жюри · О проекте', 'Калыстар үчүн · Долбоор жөнүндө') + '</div><h1>' + T('«Энергия дома KG» — экономить энергию просто и понятно каждой семье', '«Үйдүн энергиясы KG» — ар бир үй-бүлө үчүн энергияны жөнөкөй жана түшүнүктүү үнөмдөө') + '</h1><p>' + T('Бесплатный сайт на русском и кыргызском: считает счёт за свет, показывает, где дом теряет тепло, и превращает экономию в игру для детей и родителей.', 'Орус жана кыргыз тилиндеги акысыз сайт: жарык үчүн төлөмдү эсептейт, үй жылуулукту кайдан жоготорун көрсөтөт жана үнөмдөөнү балдар менен ата-энелер үчүн оюнга айлантат.') + '</p>' +
      '<div class="cf-actions cf-noprint"><button type="button" class="btn btn-primary" id="cfAboutPrint">' + T('🖨️ Распечатать / сохранить PDF', '🖨️ Басып чыгаруу / PDF сактоо') + '</button></div></div>' +

      '<h2 class="cf-sec">1. ' + T('Проблема', 'Көйгөй') + '</h2><div class="cf-grid3">' +
      '<div class="cf-card"><div class="cf-num">88%</div><h3>' + T('Электричество почти всё от рек', 'Электрдин дээрлик баары дарыялардан') + '</h3><p>' + T('В 2024 году ГЭС дали около 88% всей выработки страны. В маловодный год энергии не хватает.', '2024-жылы ГЭСтер өлкөдөгү бардык өндүрүштүн 88%ке жакынын берген. Суу аз жылы энергия жетпей калат.') + '</p></div>' +
      '<div class="cf-card"><div class="cf-num">3,9 <small>' + T('млрд кВт·ч', 'млрд кВт·с') + '</small></div><h3>' + T('Дефицит в 2025 году', '2025-жылдагы тартыштык') + '</h3><p>' + T('Столько энергии не хватило стране за 2025 год (по данным Минэнерго). Нехватку покрывают импортом.', '2025-жылы өлкөгө ушунча энергия жетпей калган (Энергетика министрлигинин маалыматы). Жетпегенин импорт менен жабышат.') + '</p></div>' +
      '<div class="cf-card"><div class="cf-num">+10% <small>' + T('в год', 'жылына') + '</small></div><h3>' + T('Потребление быстро растёт', 'Керектөө тез өсүүдө') + '</h3><p>' + T('16,6 млрд кВт·ч в 2023 → 19,3 млрд в 2025. При этом многие семьи не знают, сколько тратят их приборы.', '2023-жылы 16,6 млрд кВт·с → 2025-жылы 19,3 млрд. Ошол эле учурда көп үй-бүлөлөр шаймандары канча коротоорун билишпейт.') + '</p></div></div>' +

      '<h2 class="cf-sec">2. ' + T('Наше решение', 'Биздин чечим') + '</h2><div class="cf-grid2"><div class="cf-card"><h3>' + T('Простые инструменты — по шагам', 'Жөнөкөй куралдар — кадам-кадамы менен') + '</h3><p style="margin-bottom:12px">' + T('Крупные кнопки, понятные слова, без регистрации. Всё работает в браузере, даже без интернета.', 'Чоң баскычтар, түшүнүктүү сөздөр, каттоосуз. Баары браузерде, интернетсиз да иштейт.') + '</p><div class="cf-tool-list">' +
      go('bill', '🧾', 'Счёт за свет', 'Жарык үчүн төлөм', 'сумма в сомах по тарифам KG', 'KG тарифтери боюнча сом менен сумма') +
      go('map', '🗺️', 'Карта солнца', 'Күн картасы', 'сколько даст панель в каждом регионе', 'ар бир аймакта панель канча берет') +
      go('plan', '✅', 'Мой план экономии', 'Менин үнөмдөө планым', 'план на месяц, можно распечатать', 'айлык план, басып чыгарса болот') +
      go('heat', '🏠', 'Теплопотери', 'Жылуулук жоготуу', 'самопроверка дома по признакам', 'белгилер боюнча үйдү өзү текшерүү') +
      '</div></div><div class="cf-card"><h3>' + T('Экономия как игра', 'Үнөмдөө — оюн катары') + '</h3><p style="margin-bottom:12px">' + T('Дети приносят привычки домой: задание дня, мини-игры, 3D-игра и рейтинг семей и классов.', 'Балдар адаттарды үйгө алып келишет: күндүн тапшырмасы, мини-оюндар, 3D-оюн жана үй-бүлөлөр менен класстардын рейтинги.') + '</p><div class="cf-tool-list">' +
      go('home', '⚡', 'Энергочеллендж дня', 'Күндүн энергочелленджи', '21 задание и значки', '21 тапшырма жана белгилер') +
      go('rating', '🏆', 'Рейтинг семей и школ', 'Үй-бүлөлөр жана мектептер рейтинги', 'классы соревнуются (демо)', 'класстар жарышат (демо)') +
      go('sun', '☀️', 'Солнечная крыша', 'Күн панелдүү чатыр', 'расчёт для своей крыши', 'өз чатырыңыз үчүн эсеп') +
      '</div><p style="margin-top:12px"><span class="cf-badge">' + T('RU / KG', 'RU / KG') + '</span> ' + T('Переключатель языка — вверху справа.', 'Тил которгуч — жогору оң жакта.') + '</p></div></div>' +

      '<h2 class="cf-sec">3. ' + T('Цифры по энергии в Кыргызстане', 'Кыргызстандагы энергия боюнча сандар') + '</h2><div class="cf-grid4">' +
      '<div class="cf-card"><div class="cf-num">12,7 <small>' + T('млрд кВт·ч', 'млрд кВт·с') + '</small></div><p>' + T('выработали ГЭС в 2024 году', '2024-жылы ГЭСтер өндүргөн') + '</p></div>' +
      '<div class="cf-card"><div class="cf-num">3,63 <small>' + T('млрд кВт·ч', 'млрд кВт·с') + '</small></div><p>' + T('импорт электроэнергии в 2024 году', '2024-жылы электр энергиясын импорттоо') + '</p></div>' +
      '<div class="cf-card"><div class="cf-num">1,64 <small>' + T('сом', 'сом') + '</small></div><p>' + T('за кВт·ч для населения до 700 кВт·ч в месяц', 'калк үчүн айына 700 кВт·с чейин 1 кВт·с баасы') + '</p></div>' +
      '<div class="cf-card"><div class="cf-num">2,94 <small>' + T('сом', 'сом') + '</small></div><p>' + T('за каждый кВт·ч сверх 700 — почти в 2 раза дороже', '700дөн ашкан ар бир кВт·с — дээрлик 2 эсе кымбат') + '</p></div></div>' +
      '<div class="cf-src">' + T('Источники: ', 'Булактар: ') + srcHtml(FACTS_SRC) + '</div>' +

      '<h2 class="cf-sec">4. ' + T('Что уже работает и план развития', 'Эмне иштеп жатат жана өнүгүү планы') + '</h2><div class="cf-grid4">' +
      '<div class="cf-card"><span class="cf-badge">' + T('Готово', 'Даяр') + '</span><h3>' + T('Сайт-прототип', 'Сайт-прототип') + '</h3><p>' + T('Калькуляторы, карта солнца, план, игры, тёмная тема, RU/KG. Данные хранятся только в браузере.', 'Калькуляторлор, күн картасы, план, оюндар, караңгы тема, RU/KG. Маалымат браузерде гана сакталат.') + '</p></div>' +
      '<div class="cf-card"><span class="cf-badge plan">' + T('Шаг 1 · план', '1-кадам · план') + '</span><h3>' + T('Проверка с людьми', 'Адамдар менен текшерүү') + '</h3><p>' + T('Показать сайт 2–3 классам и семьям, собрать отзывы, исправить непонятные места. Носитель языка проверит кыргызский текст.', 'Сайтты 2–3 класска жана үй-бүлөлөргө көрсөтүп, пикир чогултуу, түшүнүксүз жерлерди оңдоо. Кыргыз текстин эне тилдүү адам текшерет.') + '</p></div>' +
      '<div class="cf-card"><span class="cf-badge plan">' + T('Шаг 2 · план', '2-кадам · план') + '</span><h3>' + T('Пилот на одном доме', 'Бир үйдө пилот') + '</h3><p>' + T('30 дней: датчики температуры и счётчик энергии с партнёрами, честный отчёт о реальной экономии.', '30 күн: өнөктөштөр менен температура датчиктери жана энергия эсептегичи, чыныгы үнөм жөнүндө так отчет.') + '</p></div>' +
      '<div class="cf-card"><span class="cf-badge plan">' + T('Шаг 3 · план', '3-кадам · план') + '</span><h3>' + T('Школьный рейтинг', 'Мектеп рейтинги') + '</h3><p>' + T('Сервер для общего рейтинга школ, кабинет учителя и рассылка советов. Нужны партнёры и хостинг.', 'Мектептердин жалпы рейтинги үчүн сервер, мугалимдин кабинети жана кеңештерди жөнөтүү. Өнөктөштөр жана хостинг керек.') + '</p></div></div>' +
      '<p class="notice">' + T('Честно о цифрах: все расчёты на сайте приблизительные. Сайт не измеряет реальный расход — для этого нужен счётчик. Демо-данные всегда подписаны словом «ДЕМО».', 'Сандар жөнүндө ачык: сайттагы бардык эсептер болжолдуу. Сайт чыныгы чыгымды өлчөбөйт — ал үчүн эсептегич керек. Демо-маалымат ар дайым «ДЕМО» деп белгиленет.') + '</p>';
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('#cfAboutPrint')) printView('about');
  });
  function printView(kind) {
    var cls = 'cf-print-' + kind;
    root.classList.add(cls);
    var done = function () { root.classList.remove(cls); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); setTimeout(done, 1500); }, 50);
  }

  /* ================= 2. Карта солнца ================= */
  // Средняя выработка в день на 1 кВт панелей (лето, осень, зима, весна), ProfileSolar / NASA POWER, наклон ~35°, юг.
  var REGIONS = [
    { id: 'talas', ru: 'Талас', kg: 'Талас', d: [6.95, 4.09, 2.56, 5.72], est: { ru: 'нет точных данных: взяты значения Бишкека (соседний регион)', kg: 'так маалымат жок: Бишкектин маанилери алынды (коңшу аймак)' } },
    { id: 'chuy', ru: 'Бишкек и Чуй', kg: 'Бишкек жана Чүй', d: [6.95, 4.09, 2.56, 5.72] },
    { id: 'issyk', ru: 'Иссык-Куль', kg: 'Ысык-Көл', d: [6.85, 3.79, 2.65, 5.37], city: { ru: 'данные для Каракола', kg: 'Каракол үчүн маалымат' } },
    { id: 'jalal', ru: 'Джалал-Абад', kg: 'Жалал-Абад', d: [7.97, 4.44, 2.70, 5.88], est: { ru: 'нет точных данных: взяты значения Оша (соседний регион)', kg: 'так маалымат жок: Оштун маанилери алынды (коңшу аймак)' } },
    { id: 'naryn', ru: 'Нарын', kg: 'Нарын', d: [6.90, 3.94, 2.61, 5.55], est: { ru: 'нет точных данных: среднее Бишкека и Каракола. В горах больше солнца, но и снега — уточните у монтажника', kg: 'так маалымат жок: Бишкек менен Караколдун орточосу. Тоодо күн көп, бирок кар да көп — орнотуучудан тактаңыз' } },
    { id: 'osh', ru: 'Ош', kg: 'Ош', d: [7.97, 4.44, 2.70, 5.88] },
    { id: 'batken', ru: 'Баткен', kg: 'Баткен', d: [7.97, 4.38, 2.53, 5.92] }
  ];
  var LOSS = 0.8;
  var SOLAR_SRC = [{ t: 'ProfileSolar: Kyrgyzstan — сезонная выработка на 1 кВт (данные NASA POWER, 2021)', u: 'https://profilesolar.com/countries/KG/' }];
  var CITY2REG = { 'Бишкек': 'chuy', 'Токмок': 'chuy', 'Ош': 'osh', 'Каракол': 'issyk', 'Джалал-Абад': 'jalal', 'Нарын': 'naryn', 'Талас': 'talas', 'Баткен': 'batken' };
  var map = LS.get('sunmap', null) || { reg: CITY2REG[LS.get('city', 'Бишкек')] || 'chuy', size: 3 };
  function regYear(r) { var a = r.d; return (a[0] + a[1] + a[2] + a[3]) / 4 * 365 * LOSS; }
  function renderMap() {
    var el = $('#view-map'); if (!el) return;
    var years = REGIONS.map(regYear), mn = Math.min.apply(null, years), mx = Math.max.apply(null, years);
    var sizes = [
      { k: 1, emo: '🏠', ru: 'Маленькая', kg: 'Кичинекей', sru: '1 кВт · ≈2 панели · ≈5 м²', skg: '1 кВт · ≈2 панель · ≈5 м²' },
      { k: 3, emo: '🏡', ru: 'Средняя', kg: 'Орточо', sru: '3 кВт · ≈6 панелей · ≈15 м²', skg: '3 кВт · ≈6 панель · ≈15 м²' },
      { k: 5, emo: '🏘️', ru: 'Большая', kg: 'Чоң', sru: '5 кВт · ≈10 панелей · ≈25 м²', skg: '5 кВт · ≈10 панель · ≈25 м²' }
    ];
    el.innerHTML =
      '<div class="page-title"><div class="eyebrow">' + T('Карта солнца · регионы Кыргызстана', 'Күн картасы · Кыргызстандын аймактары') + '</div><h1>' + T('Сколько даст панель на крыше?', 'Чатырдагы панель канча берет?') + '</h1><p>' + T('Нажмите на свой регион и выберите размер панелей. Чем жёлтее регион — тем больше солнца.', 'Аймагыңызды басып, панелдин өлчөмүн тандаңыз. Аймак канчалык сары болсо — күн ошончолук көп.') + '</p></div>' +
      '<div class="cf-map-layout"><div>' +
      '<h3 class="cf-h"><span class="cf-step-n">1</span>' + T('Выберите регион', 'Аймакты тандаңыз') + '</h3>' +
      '<div class="cf-map" role="group" aria-label="' + T('Регионы', 'Аймактар') + '">' + REGIONS.map(function (r, i) {
        var s = mx > mn ? (years[i] - mn) / (mx - mn) : .5;
        return '<button type="button" class="cf-reg' + (map.reg === r.id ? ' on' : '') + '" style="grid-area:' + r.id + ';--sun:' + (0.15 + s * 0.85).toFixed(2) + '" data-reg="' + r.id + '" aria-pressed="' + (map.reg === r.id) + '"><span class="cf-sun" aria-hidden="true">☀️</span><span><strong>' + T(r.ru, r.kg) + '</strong><br><small>≈ ' + fmt(Math.round(years[i] / 10) * 10) + T(' кВт·ч/год с 1 кВт', ' кВт·с/жыл 1 кВттан') + '</small></span>' + (r.est ? '<i class="cf-est">' + T('оценка', 'баалоо') + '</i>' : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="cf-legend"><span>' + T('меньше солнца', 'күн азыраак') + '</span><i></i><span>' + T('больше солнца', 'күн көбүрөөк') + '</span></div>' +
      '<p class="cf-hint">' + T('Это схема регионов, а не точная карта.', 'Бул аймактардын схемасы, так карта эмес.') + '</p>' +
      '<h3 class="cf-h" style="margin-top:18px"><span class="cf-step-n">2</span>' + T('Какой размер панелей?', 'Панелдин өлчөмү кандай?') + '</h3><div class="cf-choice">' +
      sizes.map(function (z) { return '<button type="button" class="cf-opt' + (map.size === z.k ? ' on' : '') + '" data-size="' + z.k + '" aria-pressed="' + (map.size === z.k) + '"><span class="cf-emo" aria-hidden="true">' + z.emo + '</span><span>' + T(z.ru, z.kg) + '<small>' + T(z.sru, z.skg) + '</small></span></button>'; }).join('') + '</div>' +
      '<div class="panel" style="margin-top:16px"><div class="panel-title"><h3>' + T('Сравнение регионов', 'Аймактарды салыштыруу') + '</h3><small>' + T('кВт·ч в год, ваш размер', 'жылына кВт·с, сиздин өлчөм') + '</small></div><div class="cf-bars" id="cfBars"></div></div>' +
      '</div><div><div class="result-card cf-sticky" id="mapResult" aria-live="polite"></div></div></div>' +
      '<div class="notice">' + T('Это приблизительная оценка, а не измерение. Взяты средние данные о солнце (ProfileSolar, NASA POWER) для панелей, повёрнутых на юг под наклоном ~35°, и вычтено 20% на реальные потери (провода, инвертор, пыль, снег, нагрев) — это наше допущение. Тень от деревьев и домов уменьшит выработку.', 'Бул болжолдуу баалоо, өлчөө эмес. Түштүккө ~35° жантайыңкы бурулган панелдер үчүн күн тууралуу орточо маалымат (ProfileSolar, NASA POWER) алынып, чыныгы жоготууларга (зымдар, инвертор, чаң, кар, ысып кетүү) 20% кемитилди — бул биздин божомол. Дарактардын жана үйлөрдүн көлөкөсү өндүрүштү азайтат.') + '</div>';
    updateMap();
  }
  function updateMap() {
    var r = REGIONS.filter(function (x) { return x.id === map.reg; })[0] || REGIONS[1];
    var k = map.size, year = regYear(r) * k, som = year * TARIFF.low;
    var days = r.d.map(function (v) { return v * LOSS * k; });
    var family = 250, months = year / family;
    var box = $('#mapResult');
    if (box) box.innerHTML = '<div class="eyebrow">' + T('Ваш регион: ', 'Сиздин аймак: ') + T(r.ru, r.kg) + '</div><h3>' + T('Панели ', 'Панелдер ') + k + T(' кВт дадут примерно', ' кВт болжол менен берет') + '</h3>' +
      '<div class="big-result">≈ ' + fmt(Math.round(year / 10) * 10) + T(' кВт·ч', ' кВт·с') + '</div><div class="result-sub">' + T('за год', 'жылына') + '</div>' +
      '<div class="cf-seasons"><div><span>☀️ ' + T('лето', 'жай') + '</span><b>' + fmt(days[0], 1) + '</b><span>' + T('кВт·ч в день', 'кВт·с күнүнө') + '</span></div><div><span>🍂 ' + T('осень', 'күз') + '</span><b>' + fmt(days[1], 1) + '</b><span>' + T('кВт·ч в день', 'кВт·с күнүнө') + '</span></div><div><span>❄️ ' + T('зима', 'кыш') + '</span><b>' + fmt(days[2], 1) + '</b><span>' + T('кВт·ч в день', 'кВт·с күнүнө') + '</span></div><div><span>🌱 ' + T('весна', 'жаз') + '</span><b>' + fmt(days[3], 1) + '</b><span>' + T('кВт·ч в день', 'кВт·с күнүнө') + '</span></div></div>' +
      '<div class="result-points"><div class="result-point"><span>' + T('Если весь свет идёт в дом (по 1,64 сом)', 'Эгер бардык энергия үйгө кетсе (1,64 сомдон)') + '</span><b>≈ ' + fmt(Math.round(som / 10) * 10) + T(' сом в год', ' сом жылына') + '</b></div>' +
      '<div class="result-point"><span>' + T('Это как свет для семьи, которая тратит 250 кВт·ч в месяц, на', 'Бул айына 250 кВт·с короткон үй-бүлөнүн жарыгындай, мөөнөтү') + '</span><b>≈ ' + fmt(months, 1) + T(' мес.', ' ай') + '</b></div>' +
      '<div class="result-point"><span>' + T('Зимой меньше, чем летом', 'Кышында жайга караганда аз') + '</span><b>' + T('в ' + fmt(days[0] / days[2], 1) + ' раза', fmt(days[0] / days[2], 1) + ' эсе') + '</b></div></div>' +
      (r.est ? '<div class="cf-warn">ℹ️ ' + T(r.est.ru, r.est.kg) + '</div>' : r.city ? '<p class="cf-explain">ℹ️ ' + T(r.city.ru, r.city.kg) + '</p>' : '') +
      '<p class="cf-explain">' + T('Зимой солнца мало, а свет нужнее всего — поэтому панели помогают, но не заменяют сеть полностью.', 'Кышында күн аз, ал эми жарык эң керек — ошондуктан панелдер жардам берет, бирок тармакты толук алмаштырбайт.') + '</p>' +
      '<div class="cf-actions"><button type="button" class="btn btn-primary" data-go="sun">' + T('Точнее для моей крыши →', 'Менин чатырым үчүн тагыраак →') + '</button></div>' +
      '<div class="cf-src">' + T('Данные о солнце: ', 'Күн тууралуу маалымат: ') + srcHtml(SOLAR_SRC) + '</div>';
    var bars = $('#cfBars');
    if (bars) {
      var max = Math.max.apply(null, REGIONS.map(regYear)) * k;
      bars.innerHTML = REGIONS.slice().sort(function (a, b) { return regYear(b) - regYear(a); }).map(function (x) {
        var v = regYear(x) * k;
        return '<button type="button" class="cf-bar-row' + (x.id === r.id ? ' on' : '') + '" data-reg="' + x.id + '"><span>' + T(x.ru, x.kg) + (x.est ? ' *' : '') + '</span><span class="cf-bar"><i style="width:' + (v / max * 100).toFixed(1) + '%"></i></span><b>' + fmt(Math.round(v / 10) * 10) + '</b></button>';
      }).join('') + '<p class="cf-hint">* ' + T('оценка по соседнему региону', 'коңшу аймак боюнча баалоо') + '</p>';
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('#view-map [data-reg], #view-map [data-size]'); if (!t) return;
    if (t.dataset.reg) { map.reg = t.dataset.reg; $$('#view-map .cf-reg').forEach(function (b) { var on = b.dataset.reg === map.reg; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
    if (t.dataset.size) { map.size = +t.dataset.size; $$('#view-map [data-size]').forEach(function (b) { var on = +b.dataset.size === map.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
    LS.set('sunmap', map); updateMap();
  });

  /* ================= 3. Мой план экономии ================= */
  var QUESTIONS = [
    { id: 'home', ru: 'Где вы живёте?', kg: 'Кайда жашайсыз?', opts: [['house', '🏠', 'В своём доме', 'Өз үйүмдө'], ['flat', '🏢', 'В квартире', 'Батирде']] },
    { id: 'heat', ru: 'Чем отапливаете дом зимой?', kg: 'Кышында үйдү эмне менен жылытасыз?', opts: [['electric', '⚡', 'Электричеством', 'Электр менен'], ['coal', '⚫', 'Углём', 'Көмүр менен'], ['gas', '🔥', 'Газом', 'Газ менен'], ['central', '♨️', 'Центральное отопление', 'Борбордук жылытуу'], ['wood', '🪵', 'Дровами', 'Отун менен']] },
    { id: 'people', ru: 'Сколько человек живёт дома?', kg: 'Үйдө канча адам жашайт?', opts: [['1', '🧍', '1–2 человека', '1–2 адам'], ['3', '👨‍👩‍👦', '3–4 человека', '3–4 адам'], ['5', '👨‍👩‍👧‍👦', '5 и больше', '5 жана андан көп']] },
    { id: 'lamps', ru: 'Какие лампы у вас дома?', kg: 'Үйүңүздө кандай лампалар бар?', sub: { ru: 'LED-лампы обычно белые и не нагреваются.', kg: 'LED-лампалар адатта ак түстө жана ысыбайт.' }, opts: [['led', '💡', 'Почти все LED', 'Дээрлик баары LED'], ['mixed', '🔀', 'Есть и LED, и старые', 'LED да, эскилери да бар'], ['old', '🔆', 'В основном старые', 'Көбүнчө эски'], ['unknown', '🤔', 'Не знаю', 'Билбейм']] },
    { id: 'devices', multi: true, ru: 'Что из этого есть дома?', kg: 'Булардын кайсынысы үйдө бар?', sub: { ru: 'Можно выбрать несколько. Если ничего — просто нажмите «Дальше».', kg: 'Бир нечесин тандаса болот. Эч нерсе жок болсо — «Кийинки» басыңыз.' }, opts: [['boiler', '🚿', 'Бойлер', 'Бойлер'], ['stove', '🍳', 'Электроплита', 'Электр плита'], ['heater', '🔥', 'Электрообогреватель', 'Электр жылыткыч'], ['washer', '👕', 'Стиральная машина', 'Кир жуугуч машина'], ['screens', '📺', 'ТВ, компьютер, приставка', 'ТВ, компьютер, приставка']] },
    { id: 'drafts', ru: 'Дует ли холодом от окон или двери?', kg: 'Терезеден же эшиктен суук шамал киреби?', opts: [['yes', '🌬️', 'Да, дует', 'Ооба, кирет'], ['no', '🧣', 'Нет, тепло', 'Жок, жылуу'], ['unknown', '🤔', 'Не знаю', 'Билбейм']] },
    { id: 'bill', input: true, ru: 'Сколько вы платите за свет в месяц?', kg: 'Жарык үчүн айына канча төлөйсүз?', sub: { ru: 'Необязательно. Если не знаете — пропустите. Мы подставили сумму из калькулятора, если вы им пользовались.', kg: 'Милдеттүү эмес. Билбесеңиз — өткөрүп жибериңиз. Калькуляторду колдонсоңуз, андагы сумманы койдук.' } }
  ];
  var TASKS = [
    { id: 'meter1', w: 1, pr: 100, emo: '🔢', when: function () { return true; }, ru: 'Запишите показания счётчика сегодня', kg: 'Бүгүн эсептегичтин көрсөткүчүн жазып алыңыз', nru: 'Через месяц сравним — так вы увидите реальную экономию.', nkg: 'Бир айдан кийин салыштырабыз — ошондо чыныгы үнөмдү көрөсүз.' },
    { id: 'lights', pr: 90, emo: '💡', when: function () { return true; }, ru: 'Правило семьи: вышел из комнаты — выключи свет', kg: 'Үй-бүлөнүн эрежеси: бөлмөдөн чыктың — жарыкты өчүр' },
    { id: 'standby', pr: 85, emo: '🔌', when: function () { return true; }, ru: 'На ночь выключайте из розетки ТВ, приставку и зарядки', kg: 'Түнкүсүн ТВ, приставка жана кубаттагычтарды розеткадан сууруңуз', nru: 'Вместе со взрослым. Тянуть за вилку, а не за провод.', nkg: 'Чоң киши менен. Зымынан эмес, айрыдан тартуу керек.' },
    { id: 'led', pr: 80, emo: '💡', when: function (a) { return a.lamps === 'old' || a.lamps === 'mixed'; }, ru: 'Замените 2–3 самые нужные лампы на LED', kg: 'Эң керектүү 2–3 лампаны LED менен алмаштырыңыз', calc: function () { var k = (75 - 10) * 4 * 30 / 1000; return T('Одна лампа 75 Вт → LED 10 Вт при 4 ч в день: ≈ ' + fmt(k, 1) + ' кВт·ч ≈ ' + fmt(k * TARIFF.low) + ' сом в месяц.', 'Бир 75 Вт лампа → LED 10 Вт, күнүнө 4 саат: ≈ ' + fmt(k, 1) + ' кВт·с ≈ айына ' + fmt(k * TARIFF.low) + ' сом.'); } },
    { id: 'lampcheck', pr: 70, emo: '🔎', when: function (a) { return a.lamps === 'unknown'; }, ru: 'Посчитайте, сколько дома LED-ламп и сколько старых', kg: 'Үйдө канча LED жана канча эски лампа бар, санап чыгыңыз' },
    { id: 'heater', pr: 88, emo: '🔥', when: function (a) { return has(a, 'heater') || a.heat === 'electric'; }, ru: 'Обогреватель — только в комнате, где вы сейчас, двери закрыты', kg: 'Жылыткыч — азыр турган бөлмөдө гана, эшиктер жабык', calc: function () { var k = 2 * 1 * 30; return T('Обогреватель 2 кВт на 1 час в день меньше: ≈ ' + k + ' кВт·ч ≈ ' + fmt(k * TARIFF.low) + ' сом в месяц.', '2 кВт жылыткычты күнүнө 1 саат азыраак: ≈ ' + k + ' кВт·с ≈ айына ' + fmt(k * TARIFF.low) + ' сом.'); } },
    { id: 'boiler', pr: 75, emo: '🚿', when: function (a) { return has(a, 'boiler'); }, ru: 'Поставьте бойлер на 55–60 °C и выключайте, когда уезжаете', kg: 'Бойлерди 55–60 °C коюп, кеткенде өчүрүп коюңуз' },
    { id: 'drafts', pr: 78, emo: '🌬️', when: function (a) { return a.drafts === 'yes'; }, ru: 'Заклейте щели в окнах уплотнителем (со взрослым)', kg: 'Терезедеги жылчыктарды тыгыздагыч менен жабыңыз (чоң киши менен)' },
    { id: 'door', pr: 60, emo: '🚪', when: function (a) { return a.drafts === 'yes' && a.home === 'house'; }, ru: 'Поставьте щётку или уплотнитель под входную дверь', kg: 'Кире бериш эшиктин астына щетка же тыгыздагыч коюңуз' },
    { id: 'palm', pr: 65, emo: '✋', when: function (a) { return a.drafts === 'unknown'; }, ru: 'Проверка ладонью: найдите, где дует у окон и дверей', kg: 'Алакан менен текшерүү: терезе жана эшиктин кайсы жеринен шамал кирерин табыңыз' },
    { id: 'kettle', pr: 55, emo: '🫖', when: function () { return true; }, ru: 'Кипятите в чайнике столько воды, сколько нужно', kg: 'Чайнекте канча керек болсо, ошончо суу кайнатыңыз' },
    { id: 'lid', pr: 50, emo: '🍲', when: function (a) { return has(a, 'stove'); }, ru: 'Готовьте с крышкой — вода закипает быстрее', kg: 'Капкак менен бышырыңыз — суу тезирээк кайнайт' },
    { id: 'wash', pr: 45, emo: '👕', when: function (a) { return has(a, 'washer'); }, ru: 'Стирайте полной загрузкой при 30–40 °C', kg: 'Толук жүк менен 30–40 °C жууңуз' },
    { id: 'screens', pr: 40, emo: '🎲', when: function (a) { return has(a, 'screens'); }, ru: 'Вечер без экранов: настольная игра всей семьёй', kg: 'Экрансыз кеч: бүт үй-бүлө менен стол оюну' },
    { id: 'fridge', pr: 42, emo: '🧊', when: function () { return true; }, ru: 'Проверьте уплотнитель холодильника листом бумаги', kg: 'Муздаткычтын тыгыздагычын кагаз менен текшериңиз', nru: 'Зажмите лист дверцей: если легко выпадает — уплотнитель пропускает холод.', nkg: 'Кагазды эшиги менен кысыңыз: оңой түшсө — тыгыздагыч сууктан өткөрөт.' },
    { id: 'radiator', pr: 58, emo: '♨️', when: function (a) { return a.heat === 'central' || a.heat === 'gas'; }, ru: 'Освободите батареи от штор и мебели', kg: 'Батареяларды пардадан жана эмеректен бошотуңуз' },
    { id: 'attic', pr: 62, emo: '🏚️', when: function (a) { return a.home === 'house' && (a.heat === 'coal' || a.heat === 'wood' || a.heat === 'electric'); }, ru: 'Вместе со взрослыми осмотрите чердак: есть ли утеплитель?', kg: 'Чоң кишилер менен чердакты карап чыгыңыз: жылуулагыч барбы?' },
    { id: 'curtains', pr: 48, emo: '🌙', when: function () { return true; }, ru: 'Днём шторы открыты, ночью закрыты', kg: 'Күндүз пардалар ачык, түнкүсүн жабык' },
    { id: 'patrol', pr: 52, emo: '👮', when: function (a) { return a.people === '5' || a.people === '3'; }, ru: 'Назначьте «энергопатруль»: каждый следит за одной комнатой', kg: '«Энергопатрулду» дайындаңыз: ар ким бир бөлмөнү карайт' },
    { id: 'challenge', pr: 47, emo: '⚡', when: function () { return true; }, ru: 'Каждый день выполняйте «Задание дня» на сайте', kg: 'Күн сайын сайттагы «Күндүн тапшырмасын» аткарыңыз' },
    { id: 'meter2', w: 4, pr: 100, emo: '📊', when: function () { return true; }, ru: 'Снова запишите показания и сравните с первой неделей', kg: 'Кайра көрсөткүчтү жазып, биринчи жума менен салыштырыңыз', nru: 'Посчитайте разницу в калькуляторе «Счёт за свет».', nkg: 'Айырманы «Жарык үчүн төлөм» калькуляторунда эсептеңиз.' }
  ];
  function has(a, d) { return (a.devices || []).indexOf(d) >= 0; }
  var plan = LS.get('plan_state', null) || { step: 0, ans: {}, done: {}, finished: false };
  function savePlan() { LS.set('plan_state', plan); }
  function buildPlan(a) {
    var pool = TASKS.filter(function (t) { return t.when(a); });
    var fixed1 = pool.filter(function (t) { return t.w === 1; }), fixed4 = pool.filter(function (t) { return t.w === 4; });
    var rest = pool.filter(function (t) { return !t.w; }).sort(function (x, y) { return y.pr - x.pr; });
    var weeks = [[], [], [], []];
    fixed1.forEach(function (t) { weeks[0].push(t); });
    // самые важные шаги — в первые недели; в каждой неделе 3 задания
    var caps = [3 - fixed1.length, 3, 3, 3 - fixed4.length], wi = 0;
    rest.forEach(function (t) { while (wi < 4 && weeks[wi].length >= caps[wi] + (wi === 0 ? fixed1.length : 0)) wi++; if (wi < 4) weeks[wi].push(t); });
    fixed4.forEach(function (t) { weeks[3].push(t); });
    return { top: rest.slice(0, 3), weeks: weeks };
  }
  function renderPlan() {
    var el = $('#view-plan'); if (!el) return;
    var head = '<div class="page-title cf-noprint"><div class="eyebrow">' + T('Личный план экономии', 'Жеке үнөмдөө планы') + '</div><h1>' + T('Ваш план на месяц', 'Айлык планыңыз') + '</h1><p>' + T('Ответьте на 7 коротких вопросов — получите готовый план по неделям. Его можно распечатать или сохранить в PDF.', '7 кыска суроого жооп бериңиз — жумалар боюнча даяр план аласыз. Аны басып чыгарып же PDF кылып сактаса болот.') + '</p></div>';
    if (plan.finished) { el.innerHTML = head + planSheet(); return; }
    var q = QUESTIONS[plan.step], a = plan.ans, total = QUESTIONS.length;
    var body;
    if (q.input) {
      var last = LS.get('bill_last', null), v = a.bill != null ? a.bill : (last ? last.som : '');
      body = '<div class="field" style="max-width:320px"><label for="cfPlanBill">' + T('Сумма за месяц', 'Айлык сумма') + '</label><div class="input-unit"><input class="cf-big" id="cfPlanBill" type="number" inputmode="decimal" min="0" placeholder="600" value="' + esc(v) + '"><span>' + T('сом', 'сом') + '</span></div></div>';
    } else {
      body = '<div class="cf-choice">' + q.opts.map(function (o) {
        var on = q.multi ? (a[q.id] || []).indexOf(o[0]) >= 0 : a[q.id] === o[0];
        return '<button type="button" class="cf-opt' + (on ? ' on' : '') + '" data-q="' + q.id + '" data-v="' + o[0] + '" aria-pressed="' + on + '"><span class="cf-emo" aria-hidden="true">' + o[1] + '</span><span>' + T(o[2], o[3]) + '</span></button>';
      }).join('') + '</div>';
    }
    var canNext = q.multi || q.input || a[q.id] != null;
    el.innerHTML = head + '<div class="form-panel cf-wiz"><div class="cf-meter-l" style="color:var(--muted)"><span>' + T('Вопрос ', 'Суроо ') + (plan.step + 1) + T(' из ', ' / ') + total + '</span><span>' + Math.round(plan.step / total * 100) + '%</span></div><div class="cf-prog"><i style="width:' + ((plan.step) / total * 100) + '%"></i></div>' +
      '<h2 class="cf-q">' + T(q.ru, q.kg) + '</h2>' + (q.sub ? '<p class="cf-qsub">' + T(q.sub.ru, q.sub.kg) + '</p>' : '<p class="cf-qsub">' + T('Нажмите на подходящий ответ.', 'Туура келген жоопту басыңыз.') + '</p>') + body +
      '<div class="cf-nav"><button type="button" class="btn btn-outline" id="cfPlanBack"' + (plan.step === 0 ? ' disabled style="opacity:.4"' : '') + '>← ' + T('Назад', 'Артка') + '</button><button type="button" class="btn btn-green" id="cfPlanNext"' + (canNext ? '' : ' disabled style="opacity:.5"') + '>' + (plan.step === total - 1 ? T('Готово — показать план ✓', 'Даяр — планды көрсөтүү ✓') : T('Дальше →', 'Кийинки →')) + '</button></div></div>';
  }
  function planSheet() {
    var a = plan.ans, p = buildPlan(a);
    var lbl = function (qid) { var q = QUESTIONS.filter(function (x) { return x.id === qid; })[0]; var o = (q.opts || []).filter(function (x) { return x[0] === a[qid]; })[0]; return o ? T(o[2], o[3]) : '—'; };
    var billV = num(a.bill);
    var goal = !isNaN(billV) && billV > 0 ? '<div class="cf-goal">🎯 ' + T('Цель на месяц: заплатить на 10% меньше — это ', 'Айлык максат: 10% азыраак төлөө — бул ') + '<b>≈ ' + fmt(billV * 0.1) + T(' сом', ' сом') + '</b>' + T(' (было ≈ ' + fmt(billV) + ' сом). За год — около ' + fmt(billV * 0.1 * 12) + ' сом.', ' (мурда ≈ ' + fmt(billV) + ' сом). Жылына — болжол менен ' + fmt(billV * 0.1 * 12) + ' сом.') + '</div>' : '<div class="cf-goal">🎯 ' + T('Цель на месяц: тратить на 10% меньше электричества. Проверим по счётчику в 1-ю и 4-ю неделю.', 'Айлык максат: электрди 10% азыраак коротуу. 1- жана 4-жумада эсептегич менен текшеребиз.') + '</div>';
    var doneCount = 0, all = 0;
    p.weeks.forEach(function (w) { w.forEach(function (t) { all++; if (plan.done[t.id]) doneCount++; }); });
    var today = new Date().toLocaleDateString(lang() === 'kg' ? 'ky-KG' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    return '<div class="cf-sheet-wrap"><div class="cf-sheet"><div class="cf-sheet-head"><div><div class="eyebrow">' + T('Энергия дома KG · план экономии', 'Үйдүн энергиясы KG · үнөмдөө планы') + '</div><h2>' + T('Наш план на месяц', 'Биздин айлык план') + '</h2><p>' + lbl('home') + ' · ' + lbl('people') + ' · ' + T('отопление: ', 'жылытуу: ') + lbl('heat').toLowerCase() + ' · ' + today + '</p></div>' +
      '<div class="cf-noprint" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-green" id="cfPlanPrint">' + T('📄 Скачать PDF / печать', '📄 PDF жүктөө / басып чыгаруу') + '</button><button type="button" class="btn btn-outline" id="cfPlanRestart">' + T('Пройти заново', 'Кайра баштоо') + '</button></div></div>' +
      '<p class="cf-print-tip cf-noprint">💡 ' + T('В окне печати выберите «Сохранить как PDF» — и план сохранится файлом.', 'Басып чыгаруу терезесинде «PDF катары сактоо» тандаңыз — план файл болуп сакталат.') + ' ' + T('Отмечено: ', 'Белгиленди: ') + doneCount + ' / ' + all + '</p>' +
      goal + '<h3 style="margin:4px 0 10px;font-size:16px">⭐ ' + T('Три главных шага', 'Үч негизги кадам') + '</h3><div class="cf-top3">' +
      p.top.map(function (t) { return '<div><span class="cf-emo" aria-hidden="true">' + t.emo + '</span><b>' + T(t.ru, t.kg) + '</b>' + (t.calc ? '<small>' + t.calc() + '</small>' : t.nru ? '<small>' + T(t.nru, t.nkg) + '</small>' : '') + '</div>'; }).join('') + '</div>' +
      '<div class="cf-weeks">' + p.weeks.map(function (w, i) {
        return '<div class="cf-week"><h4>' + T('Неделя ', 'Жума ') + (i + 1) + '<small>' + w.filter(function (t) { return plan.done[t.id]; }).length + ' / ' + w.length + '</small></h4>' + w.map(function (t) {
          var d = !!plan.done[t.id];
          return '<label class="cf-task' + (d ? ' done' : '') + '"><input type="checkbox" data-task="' + t.id + '"' + (d ? ' checked' : '') + '><span>' + t.emo + ' ' + T(t.ru, t.kg) + ((t.nru && !t.calc) ? '<small>' + T(t.nru, t.nkg) + '</small>' : '') + '</span></label>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      '<p class="cf-src">' + T('Расчёты экономии приблизительные, по тарифу 1,64 сом/кВт·ч и указанным допущениям. Настоящую экономию покажет только счётчик.', 'Үнөмдөө эсептери болжолдуу, 1,64 сом/кВт·с тарифи жана көрсөтүлгөн божомолдор боюнча. Чыныгы үнөмдү эсептегич гана көрсөтөт.') + '</p></div></div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('#view-plan [data-q], #cfPlanNext, #cfPlanBack, #cfPlanPrint, #cfPlanRestart'); if (!t) return;
    if (t.dataset.q) {
      var q = QUESTIONS[plan.step];
      if (q.multi) { var arr = plan.ans[q.id] || []; var i = arr.indexOf(t.dataset.v); if (i >= 0) arr.splice(i, 1); else arr.push(t.dataset.v); plan.ans[q.id] = arr; savePlan(); renderPlan(); }
      else { plan.ans[q.id] = t.dataset.v; savePlan(); renderPlan(); setTimeout(function () { if (plan.step < QUESTIONS.length - 1) { plan.step++; savePlan(); renderPlan(); } }, 260); }
      return;
    }
    if (t.id === 'cfPlanBack') { if (plan.step > 0) { plan.step--; savePlan(); renderPlan(); } return; }
    if (t.id === 'cfPlanNext') {
      var qq = QUESTIONS[plan.step];
      if (qq.input) { var inp = $('#cfPlanBill'); plan.ans.bill = inp && inp.value !== '' ? inp.value : null; }
      if (plan.step < QUESTIONS.length - 1) plan.step++; else { plan.finished = true; pushHistory(T('План экономии', 'Үнөмдөө планы'), T('Составлен план на месяц', 'Айлык план түзүлдү')); }
      savePlan(); renderPlan(); window.scrollTo({ top: 0, behavior: 'smooth' }); return;
    }
    if (t.id === 'cfPlanPrint') { printView('plan'); return; }
    if (t.id === 'cfPlanRestart') { plan = { step: 0, ans: {}, done: {}, finished: false }; savePlan(); renderPlan(); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t.dataset || !t.dataset.task) return;
    plan.done[t.dataset.task] = t.checked; savePlan(); renderPlan();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'cfPlanBill') { e.preventDefault(); var b = $('#cfPlanNext'); if (b) b.click(); } });

  /* ================= 5. Рейтинг (демо, только в этом браузере) ================= */
  var rating = LS.get('rating', null) || { teams: [], filter: 'all' };
  function saveRating() { LS.set('rating', rating); }
  function challengePts() { var s = LS.get('challenge_state', { points: 0 }); return +s.points || 0; }
  function teamPts(t) { return (t.mine ? challengePts() : 0) + (+t.points || 0); }
  function renderRating() {
    var el = $('#view-rating'); if (!el) return;
    var list = rating.teams.filter(function (t) { return rating.filter === 'all' || t.type === rating.filter; }).sort(function (a, b) { return teamPts(b) - teamPts(a); });
    var mine = rating.teams.filter(function (t) { return t.mine; })[0];
    var typeName = function (t) { return t === 'class' ? T('Класс', 'Класс') : t === 'school' ? T('Школа', 'Мектеп') : T('Семья', 'Үй-бүлө'); };
    var typeEmo = function (t) { return t === 'class' ? '🎒' : t === 'school' ? '🏫' : '👨‍👩‍👧'; };
    var pod = [1, 0, 2].map(function (i) { var t = list[i]; var cls = 'cf-pod p' + (i + 1) + (t ? '' : ' empty'); return '<div class="' + cls + '"><span class="cf-emo" aria-hidden="true">' + ['🥇', '🥈', '🥉'][i] + '</span><strong>' + (t ? esc(t.name) : '—') + '</strong><b>' + (t ? fmt(teamPts(t)) : '') + '</b><small>' + (t ? T('очков', 'упай') : T('свободно', 'бош')) + '</small></div>'; }).join('');
    el.innerHTML =
      '<div class="page-title"><div class="eyebrow">' + T('Рейтинг · челлендж', 'Рейтинг · челлендж') + '</div><h1>' + T('Рейтинг семей и классов', 'Үй-бүлөлөр жана класстар рейтинги') + '</h1><p>' + T('Выполняйте «Задание дня» и игры — очки попадают в таблицу. Учитель может вести рейтинг классов на одном компьютере.', '«Күндүн тапшырмасын» жана оюндарды аткарыңыз — упайлар таблицага түшөт. Мугалим класстардын рейтингин бир компьютерде жүргүзө алат.') + '</p></div>' +
      '<div class="cf-demo" role="note"><span class="cf-emo" aria-hidden="true">🧪</span><div><b>' + T('ДЕМО-версия.', 'ДЕМО-версия.') + '</b> ' + T('Таблица хранится только в этом браузере и не отправляется в интернет. Здесь нет чужих данных — только команды, которые вы добавили сами. Общий рейтинг школ появится, когда у проекта будет сервер.', 'Таблица ушул браузерде гана сакталат жана интернетке жөнөтүлбөйт. Бул жерде бөтөн маалымат жок — өзүңүз кошкон командалар гана. Мектептердин жалпы рейтинги долбоордун сервери болгондо чыгат.') + '</div></div>' +
      '<div class="calc-layout"><div class="panel">' +
      '<div class="panel-title"><h3>' + T('Таблица лидеров', 'Лидерлер таблицасы') + '</h3><div class="cf-tabs">' + [['all', T('Все', 'Баары')], ['family', T('Семьи', 'Үй-бүлөлөр')], ['class', T('Классы', 'Класстар')], ['school', T('Школы', 'Мектептер')]].map(function (f) { return '<button type="button" class="cf-chip-f btn btn-sm ' + (rating.filter === f[0] ? 'btn-green' : 'btn-light') + '" data-rf="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="cf-podium">' + pod + '</div>' +
      (list.length ? list.map(function (t, i) {
        return '<div class="cf-row' + (t.mine ? ' me' : '') + '"><span class="cf-place">' + (i + 1) + '</span><div><strong>' + typeEmo(t.type) + ' ' + esc(t.name) + (t.mine ? ' · ' + T('это мы', 'бул биз') : '') + '</strong><small>' + typeName(t.type) + (t.mine ? ' · ' + T('очки из «Задания дня» и игр: ', '«Күндүн тапшырмасы» жана оюндардан упай: ') + fmt(challengePts()) : '') + '</small></div><span class="cf-pts">' + fmt(teamPts(t)) + '</span><div class="cf-act"><button type="button" data-radd="' + t.id + '" data-n="10" title="' + T('Добавить 10 очков', '10 упай кошуу') + '">+10</button><button type="button" data-radd="' + t.id + '" data-n="5">+5</button><button type="button" data-radd="' + t.id + '" data-n="-5">−5</button><button type="button" data-rdel="' + t.id + '" aria-label="' + T('Удалить', 'Өчүрүү') + '">✕</button></div></div>';
      }).join('') : '<p class="history-empty">' + T('Пока пусто. Добавьте свою семью или класс справа →', 'Азырынча бош. Үй-бүлөңүздү же классыңызды оң жактан кошуңуз →') + '</p>') +
      '</div><div><form class="form-panel" id="cfTeamForm"><h3>' + T('Добавить команду', 'Команда кошуу') + '</h3><p class="sub">' + T('Например: «Семья Асановых» или «5 «Б» класс».', 'Мисалы: «Асановдор үй-бүлөсү» же «5 «Б» класс».') + '</p>' +
      '<div class="fields"><div class="field full"><label for="cfTeamName">' + T('Название', 'Аталышы') + '</label><input id="cfTeamName" maxlength="40" required placeholder="' + T('Название команды', 'Команданын аталышы') + '"></div><div class="field full"><label for="cfTeamType">' + T('Кто это?', 'Бул ким?') + '</label><select id="cfTeamType"><option value="family">' + T('Семья', 'Үй-бүлө') + '</option><option value="class">' + T('Класс', 'Класс') + '</option><option value="school">' + T('Школа', 'Мектеп') + '</option></select></div>' +
      (mine ? '' : '<label class="check-row" style="grid-column:1/-1"><input type="checkbox" id="cfTeamMine" checked> ' + T('Это мы — считать наши очки из «Задания дня» автоматически', 'Бул биз — «Күндүн тапшырмасынан» упайларды автоматтык түрдө эсептөө') + '</label>') +
      '</div><div class="form-actions"><button class="btn btn-green" type="submit">' + T('Добавить', 'Кошуу') + '</button></div></form>' +
      '<div class="panel" style="margin-top:14px"><div class="panel-title"><h3>' + T('Как это работает', 'Бул кантип иштейт') + '</h3></div><div class="history-list">' +
      '<div class="history-item"><span class="history-dot">1</span><div><strong>' + T('Создайте команду', 'Команда түзүңүз') + '</strong><small>' + T('Семья, класс или школа', 'Үй-бүлө, класс же мектеп') + '</small></div></div>' +
      '<div class="history-item"><span class="history-dot">2</span><div><strong>' + T('Выполняйте задания', 'Тапшырмаларды аткарыңыз') + '</strong><small>' + T('Задание дня +10, игра на 2–3 звезды +5', 'Күндүн тапшырмасы +10, 2–3 жылдыздуу оюн +5') + '</small></div></div>' +
      '<div class="history-item"><span class="history-dot">3</span><div><strong>' + T('Учитель отмечает классы', 'Мугалим класстарды белгилейт') + '</strong><small>' + T('Кнопками +10 / +5 за выполненные задания', 'Аткарылган тапшырмалар үчүн +10 / +5 баскычтары менен') + '</small></div></div>' +
      '</div><p class="game-note">' + T('Очки игровые и не означают, что счёт за свет уменьшился.', 'Упайлар оюн үчүн жана жарык үчүн төлөм азайды дегенди билдирбейт.') + '</p>' + (rating.teams.length ? '<button type="button" class="text-btn" id="cfRatingClear">' + T('Очистить таблицу', 'Таблицаны тазалоо') + '</button>' : '') + '</div></div></div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('#view-rating [data-rf], #view-rating [data-radd], #view-rating [data-rdel], #cfRatingClear'); if (!t) return;
    if (t.dataset.rf) rating.filter = t.dataset.rf;
    else if (t.dataset.radd) { rating.teams.forEach(function (x) { if (x.id === t.dataset.radd) x.points = Math.max(-challengePts(), (+x.points || 0) + (+t.dataset.n)); }); }
    else if (t.dataset.rdel) { if (!confirm(T('Удалить эту команду из таблицы?', 'Бул команданы таблицадан өчүрөсүзбү?'))) return; rating.teams = rating.teams.filter(function (x) { return x.id !== t.dataset.rdel; }); }
    else if (t.id === 'cfRatingClear') { if (!confirm(T('Очистить всю таблицу на этом устройстве?', 'Ушул түзмөктөгү бүт таблицаны тазалайсызбы?'))) return; rating.teams = []; }
    saveRating(); renderRating();
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'cfTeamForm') return; e.preventDefault();
    var name = $('#cfTeamName').value.trim(); if (!name) return;
    var mineBox = $('#cfTeamMine');
    rating.teams.push({ id: 't' + Date.now().toString(36), name: name.slice(0, 40), type: $('#cfTeamType').value, points: 0, mine: !!(mineBox && mineBox.checked) });
    saveRating(); renderRating(); toast(T('Команда добавлена', 'Команда кошулду'));
  });

  /* ================= 4. Язык RU / KG ================= */
  var DICT = window.EDKG_KG_DICT || {};
  var origText = new WeakMap(), origAttr = new WeakMap(), touched = [];
  var ATTRS = ['placeholder', 'aria-label', 'title'];
  function lookup(t) {
    if (Object.prototype.hasOwnProperty.call(DICT, t)) return DICT[t];
    if (t.indexOf(' / ') > 0) { var parts = t.split(' / '), ok = false; var out = parts.map(function (p) { if (Object.prototype.hasOwnProperty.call(DICT, p)) { ok = true; return DICT[p]; } return p; }); return ok ? out.join(' / ') : null; }
    return null;
  }
  function skip(node) { var p = node.parentNode; return !p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || (p.closest && p.closest('[data-cf-own],.cf-kg-note')); }
  function trTextNode(n) {
    var cur = n.nodeValue, t = cur && cur.trim(); if (!t || skip(n)) return;
    var kg = lookup(t); if (kg == null || kg === t) return;
    if (!origText.has(n)) { origText.set(n, cur); touched.push(n); }
    n.nodeValue = cur.replace(t, kg);
  }
  function trEl(el) {
    if (el.closest && el.closest('[data-cf-own]')) return;
    ATTRS.forEach(function (a) {
      var v = el.getAttribute && el.getAttribute(a); if (!v) return;
      var kg = lookup(v.trim()); if (kg == null || kg === v) return;
      var o = origAttr.get(el) || {}; if (!(a in o)) { o[a] = v; origAttr.set(el, o); touched.push(el); }
      el.setAttribute(a, kg);
    });
  }
  function trTree(rootNode) {
    if (rootNode.nodeType === 3) { trTextNode(rootNode); return; }
    if (rootNode.nodeType !== 1) return;
    trEl(rootNode);
    var w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n; while ((n = w.nextNode())) { if (n.nodeType === 3) trTextNode(n); else trEl(n); }
  }
  function restoreAll() {
    touched.forEach(function (n) {
      if (n.nodeType === 3) { if (origText.has(n)) { n.nodeValue = origText.get(n); origText.delete(n); } }
      else { var o = origAttr.get(n); if (o) { Object.keys(o).forEach(function (a) { n.setAttribute(a, o[a]); }); origAttr.delete(n); } }
    });
    touched = [];
  }
  var mo = new MutationObserver(function (list) {
    if (lang() !== 'kg') return;
    list.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(trTree);
      else if (m.type === 'characterData') trTextNode(m.target);
      else if (m.type === 'attributes') trEl(m.target);
    });
  });
  function applyOwnSpans() { $$('[data-cf-ru]').forEach(function (s) { s.textContent = T(s.getAttribute('data-cf-ru'), s.getAttribute('data-cf-kg')); }); }
  function renderAll() { renderBill(); renderAbout(); renderMap(); renderPlan(); renderRating(); applyOwnSpans(); }
  function setLang(l, first) {
    l = l === 'kg' ? 'kg' : 'ru';
    try { localStorage.setItem('edkg_lang', l); } catch (e) {}
    mo.disconnect();
    restoreAll();
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l === 'kg' ? 'ky' : 'ru');
    $$('.cf-lang button').forEach(function (b) { var on = b.dataset.lang === l; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    renderAll();
    if (l === 'kg') { trTree(document.body); document.title = 'Үйдүн энергиясы KG'; mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); }
    else document.title = document.title === 'Үйдүн энергиясы KG' ? (window.__cfTitle || document.title) : document.title;
    if (!first) toast(l === 'kg' ? 'Кыргыз тили күйгүзүлдү (бета)' : 'Русский язык включён');
  }
  window.__cfTitle = document.title;
  var themeBtn = $('.top-actions [data-theme-toggle]');
  var langHtml = '<div class="cf-lang" role="group" aria-label="Язык / Тил"><button type="button" data-lang="ru">RU</button><button type="button" data-lang="kg" title="Кыргызча (бета)">KG</button></div>';
  if (themeBtn) themeBtn.insertAdjacentHTML('beforebegin', langHtml); else { var ta = $('.top-actions'); if (ta) ta.insertAdjacentHTML('afterbegin', langHtml); }
  document.addEventListener('click', function (e) { var b = e.target.closest('.cf-lang button'); if (b) setLang(b.dataset.lang); });
  // собственные разделы переводятся сами — словарь их не трогает
  VIEWS.forEach(function (v) { var s = $('#view-' + v.id); if (s) s.setAttribute('data-cf-own', ''); });
  $$('.cf-tiles, .cf-tiles-head, .cf-nav-extra').forEach(function (x) { x.setAttribute('data-cf-own', ''); });

  // очки челленджа могли измениться на главной — обновим рейтинг при входе
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-view="rating"],[data-go="rating"]'); if (b) renderRating(); });
  // ссылка на раздел при загрузке (#bill и т.п.): разделы появились позже встроенного кода
  (function () { var h = location.hash.slice(1); var b = h && $('.cf-nav-extra [data-view="' + h + '"]'); if (b) b.click(); })();

  var savedLang = 'ru'; try { savedLang = localStorage.getItem('edkg_lang') || 'ru'; } catch (e) {}
  setLang(savedLang, true);
})();
