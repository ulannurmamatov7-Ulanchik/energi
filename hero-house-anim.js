/* Анимация главного блока: дом с солнечными панелями.
   День: солнце идёт по дуге, панели блестят, энергия течёт в батарею.
   Вечер: небо темнеет, батарея отдаёт энергию дому, в окнах загорается свет.
   Подключается одной строкой перед </body>; заменяет содержимое .hero-graphic.
   При prefers-reduced-motion показывается неподвижная картинка. */
(function () {
  'use strict';
  var box = document.querySelector('#view-home .hero-graphic');
  if (!box) return;

  var css = [
    '.hero-graphic.hh{width:310px;height:220px;right:3%;border:0;border-radius:0;display:block}',
    '.hero-graphic.hh:before,.hero-graphic.hh:after{display:none}',
    '.hh svg{width:100%;height:100%;display:block;overflow:visible}',
    '.hh *{transform-box:view-box}',
    /* 18-секундный цикл: 0–8% рассвет, 8–50% день, 50–62% закат, 62–92% ночь */
    '.hh-night,.hh-stars{animation:hh-night 18s ease-in-out infinite}',
    '.hh-sun{transform-origin:185px 176px;transform:rotate(-35deg);animation:hh-sun 18s ease-in-out infinite}',
    '.hh-moon{transform-origin:185px 176px;opacity:0;animation:hh-moon 18s ease-in-out infinite}',
    '.hh-day{animation:hh-day 18s ease-in-out infinite}',
    '.hh-dim{opacity:0;animation:hh-dim 18s ease-in-out infinite}',
    '.hh-eve{opacity:0;animation:hh-eve 18s ease-in-out infinite}',
    '.hh-flow{stroke-dasharray:3 7;animation:hh-dash .9s linear infinite}',
    '.hh-flow-back{stroke-dasharray:3 6;animation:hh-dash 1.1s linear infinite}',
    '.hh-level{transform-origin:260px 177px;transform:scaleY(.8);animation:hh-level 18s ease-in-out infinite}',
    '.hh-win{opacity:.85}',
    '.hh-w1{animation:hh-w1 18s ease-in-out infinite}',
    '.hh-w2{animation:hh-w2 18s ease-in-out infinite}',
    '.hh-w3{animation:hh-w3 18s ease-in-out infinite}',
    '.hh-shine{animation:hh-shine 3.2s ease-in-out infinite}',
    '.hh-blades{transform-origin:100px 112px;animation:hh-spin 4s linear infinite}',
    '.hh-tw{animation:hh-tw 2.6s ease-in-out infinite}',
    '.hh-tw:nth-child(2n){animation-delay:-1.1s}.hh-tw:nth-child(3n){animation-delay:-1.9s}',
    '.hh.paused *{animation-play-state:paused!important}',
    '@keyframes hh-night{0%{opacity:1}8%,50%{opacity:0}62%,100%{opacity:1}}',
    '@keyframes hh-sun{0%{transform:rotate(-82deg);opacity:0}6%{opacity:1;transform:rotate(-72deg)}52%{opacity:1;transform:rotate(68deg)}58%,100%{opacity:0;transform:rotate(80deg)}}',
    '@keyframes hh-moon{0%{opacity:1;transform:rotate(42deg)}6%{opacity:0;transform:rotate(52deg)}57%{opacity:0;transform:rotate(-52deg)}64%{opacity:1;transform:rotate(-40deg)}100%{opacity:1;transform:rotate(42deg)}}',
    '@keyframes hh-day{0%{opacity:0}9%,50%{opacity:1}57%,100%{opacity:0}}',
    '@keyframes hh-dim{0%{opacity:1}8%,50%{opacity:0}62%,100%{opacity:1}}',
    '@keyframes hh-eve{0%{opacity:1}4%,57%{opacity:0}62%,100%{opacity:1}}',
    '@keyframes hh-level{0%,8%{transform:scaleY(.25)}50%,60%{transform:scaleY(1)}100%{transform:scaleY(.25)}}',
    '@keyframes hh-w1{0%{opacity:1}3%,54%{opacity:0}56%,100%{opacity:1}}',
    '@keyframes hh-w2{0%,2%{opacity:1}5%,57%{opacity:0}59%,100%{opacity:1}}',
    '@keyframes hh-w3{0%,4%{opacity:1}7%,60%{opacity:0}62%,100%{opacity:1}}',
    '@keyframes hh-dash{to{stroke-dashoffset:-10}}',
    '@keyframes hh-shine{0%,100%{transform:translateX(-60px)}50%{transform:translateX(70px)}}',
    '@keyframes hh-spin{to{transform:rotate(360deg)}}',
    '@keyframes hh-tw{0%,100%{opacity:.35}50%{opacity:1}}',
    '@media(max-width:900px){.hero-graphic.hh{right:0;width:270px;height:192px;opacity:1}}',
    '@media(max-width:680px){.hero-graphic.hh{right:-70px;width:230px;height:164px;opacity:.55}.hh-label{display:none}}',
    /* Неподвижный вариант: день, панели заряжают батарею, в окнах тёплый свет */
    '@media(prefers-reduced-motion:reduce){.hh *{animation:none!important}.hh-w1,.hh-w2,.hh-w3{opacity:.75}.hh-shine{transform:translateX(0)}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var svg =
'<svg viewBox="0 0 320 222" role="img" aria-label="Дом с солнечными панелями: днём панели заряжают батарею, вечером батарея питает дом и в окнах загорается свет">' +
'<defs>' +
  '<mask id="hh-crescent" maskUnits="userSpaceOnUse"><rect width="320" height="222" fill="#fff"/><circle cx="191" cy="67" r="10" fill="#000"/></mask>' +
  '<clipPath id="hh-disc"><circle cx="185" cy="112" r="104"/></clipPath>' +
  '<clipPath id="hh-panels"><rect x="152" y="94" width="79" height="22" rx="2"/></clipPath>' +
  '<radialGradient id="hh-skyday" cx="50%" cy="25%" r="80%"><stop offset="0" stop-color="#2a9a6f"/><stop offset="1" stop-color="#14684c"/></radialGradient>' +
  '<radialGradient id="hh-skynight" cx="50%" cy="20%" r="85%"><stop offset="0" stop-color="#123f39"/><stop offset="1" stop-color="#082a22"/></radialGradient>' +
  '<radialGradient id="hh-sunglow"><stop offset="0" stop-color="#d9f36a" stop-opacity=".55"/><stop offset="1" stop-color="#d9f36a" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="hh-winglow"><stop offset="0" stop-color="#f6a34c" stop-opacity=".7"/><stop offset="1" stop-color="#f6a34c" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="hh-shineg" x1="0" x2="1"><stop offset="0" stop-color="#d9f36a" stop-opacity="0"/><stop offset=".5" stop-color="#d9f36a" stop-opacity=".75"/><stop offset="1" stop-color="#d9f36a" stop-opacity="0"/></linearGradient>' +
'</defs>' +
'<circle cx="185" cy="112" r="109" fill="none" stroke="#ffffff22"/>' +
'<g clip-path="url(#hh-disc)">' +
  '<rect x="70" y="0" width="240" height="222" fill="url(#hh-skyday)"/>' +
  '<rect class="hh-night" x="70" y="0" width="240" height="222" fill="url(#hh-skynight)"/>' +
  '<g class="hh-stars"><g fill="#f7faf7">' +
    '<circle class="hh-tw" cx="128" cy="40" r="1.3"/><circle class="hh-tw" cx="160" cy="24" r="1"/><circle class="hh-tw" cx="214" cy="30" r="1.4"/>' +
    '<circle class="hh-tw" cx="246" cy="52" r="1"/><circle class="hh-tw" cx="112" cy="70" r="1"/><circle class="hh-tw" cx="270" cy="84" r="1.2"/><circle class="hh-tw" cx="188" cy="46" r=".9"/>' +
  '</g></g>' +
  '<g class="hh-sun"><circle cx="185" cy="72" r="30" fill="url(#hh-sunglow)"/><circle cx="185" cy="72" r="13" fill="#d9f36a"/></g>' +
  '<g class="hh-moon"><circle cx="185" cy="72" r="22" fill="#f2f5dc" fill-opacity=".08"/><circle cx="185" cy="72" r="11" fill="#f2f5dc" mask="url(#hh-crescent)"/></g>' +
  /* земля */
  '<path d="M60 182 Q185 160 320 182 V230 H60Z" fill="#0c4535"/>' +
  '<path d="M60 190 Q185 174 320 192 V230 H60Z" fill="#0a3b2e"/>' +
  /* ветряк */
  '<path d="M99 180 L100.5 112 L102 180Z" fill="#cfe3d7"/>' +
  '<g class="hh-blades" fill="#f7faf7"><path d="M100 112 L97 88 Q100 84 103 88Z"/><path d="M100 112 L97 88 Q100 84 103 88Z" transform="rotate(120 100 112)"/><path d="M100 112 L97 88 Q100 84 103 88Z" transform="rotate(240 100 112)"/></g>' +
  '<circle cx="100" cy="112" r="2.6" fill="#d9f36a"/>' +
  /* кусты */
  '<circle cx="128" cy="176" r="9" fill="#167d5a"/><circle cx="137" cy="179" r="6" fill="#1d8d64"/>' +
  /* кабель панели → батарея */
  '<path d="M232 105 H260 V150" fill="none" stroke="#ffffff30" stroke-width="2.2" stroke-linecap="round"/>' +
  '<g class="hh-day"><path class="hh-flow" d="M232 105 H260 V150" fill="none" stroke="#d9f36a" stroke-width="2.4" stroke-linecap="round"/></g>' +
  /* дом */
  '<rect x="140" y="120" width="100" height="58" rx="3" fill="#f7faf7"/>' +
  '<path d="M132 122 L152 88 H238 L248 122Z" fill="#167d5a"/>' +
  '<path d="M132 122 L152 88 H238 L248 122Z" fill="none" stroke="#0f503e" stroke-width="1.5" stroke-linejoin="round"/>' +
  /* панели */
  '<g fill="#123b31" stroke="#5fae86" stroke-width=".8">' +
    '<rect x="152" y="94" width="25" height="22" rx="1.5"/><rect x="179" y="94" width="25" height="22" rx="1.5"/><rect x="206" y="94" width="25" height="22" rx="1.5"/>' +
  '</g>' +
  '<g stroke="#5fae86" stroke-width=".5" opacity=".7"><path d="M152 105 H231 M164.5 94 V116 M191.5 94 V116 M218.5 94 V116"/></g>' +
  '<g class="hh-day" clip-path="url(#hh-panels)"><rect class="hh-shine" x="160" y="90" width="34" height="30" fill="url(#hh-shineg)"/></g>' +
  '<g class="hh-dim" fill="#06231c" fill-opacity=".3"><rect x="140" y="120" width="100" height="58" rx="3"/><path d="M132 122 L152 88 H238 L248 122Z"/></g>' +
  /* окна и дверь */
  '<g fill="#cfe9dc"><rect x="150" y="132" width="22" height="18" rx="2"/><rect x="208" y="132" width="22" height="18" rx="2"/><path d="M181 178 V152 a7 7 0 0 1 14 0 V178Z"/></g>' +
  '<g class="hh-w1"><circle cx="161" cy="141" r="20" fill="url(#hh-winglow)"/><rect x="150" y="132" width="22" height="18" rx="2" fill="#f6a34c"/></g>' +
  '<g class="hh-w2"><circle cx="219" cy="141" r="20" fill="url(#hh-winglow)"/><rect x="208" y="132" width="22" height="18" rx="2" fill="#f6a34c"/></g>' +
  '<g class="hh-w3"><path d="M181 178 V152 a7 7 0 0 1 14 0 V178Z" fill="#f8c27a"/></g>' +
  '<g stroke="#0f503e" stroke-width="1.2" opacity=".55"><path d="M161 132 V150 M150 141 H172 M219 132 V150 M208 141 H230"/></g>' +
  /* батарея */
  '<rect x="251" y="150" width="18" height="28" rx="3.5" fill="#0f503e" stroke="#d9f36a" stroke-width="1.4"/>' +
  '<rect x="256" y="147" width="8" height="3.5" rx="1" fill="#d9f36a"/>' +
  '<rect class="hh-level" x="254" y="153" width="12" height="22" rx="1.8" fill="#d9f36a"/>' +
  '<path d="M261.5 156 L256.5 165 H260.5 L258.5 172 L264 162 H260Z" fill="#0f503e"/>' +
  /* батарея → дом вечером */
  '<g class="hh-eve"><path class="hh-flow-back" d="M251 170 H241" fill="none" stroke="#f6a34c" stroke-width="2.4" stroke-linecap="round"/></g>' +
'</g>' +
/* подпись */
'<g font-family="Inter,system-ui,sans-serif" font-size="9.5" font-weight="650" text-anchor="middle" class="hh-label">' +
  '<g class="hh-day"><rect x="101" y="203" width="168" height="18" rx="9" fill="#d9f36a"/><text x="185" y="215.4" fill="#0f503e">День: панели заряжают батарею</text></g>' +
  '<g class="hh-eve"><rect x="117" y="203" width="136" height="18" rx="9" fill="#f6a34c"/><text x="185" y="215.4" fill="#2b1a07">Вечер: свет из батареи</text></g>' +
'</g>' +
'</svg>';

  box.innerHTML = svg;
  box.classList.add('hh');
  box.setAttribute('aria-hidden', 'false');

  /* Останавливаем анимацию, когда блок не виден или вкладка скрыта */
  var visible = true;
  function sync() { box.classList.toggle('paused', !visible || document.hidden); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }).observe(box);
  }
  document.addEventListener('visibilitychange', sync);
})();
