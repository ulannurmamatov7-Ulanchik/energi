(() => {
  'use strict';

  const API = String(window.ENERGY_API_URL || '').replace(/\/$/, '');
  const FALLBACK_TARIFFS = {
    effectiveDate: '2026-05-01',
    updatedAt: '2026-11-29',
    thresholdKwhPerDay: 23.014,
    sourceUrl: 'https://nesk.kg/ru/abonentam/tarif/',
    categories: [
      { id: 'household', label: 'Население: обычный тариф', firstRate: 1.64, overRate: 2.94, tiered: true },
      { id: 'low_income', label: '«Үй-бүлөгө көмөк» до порога', firstRate: 0.50, overRate: 2.94, tiered: true },
      { id: 'highland', label: 'Высокогорные и отдалённые зоны', firstRate: 1.64, overRate: 1.64, tiered: false },
      { id: 'unlimited', label: 'Население, неограниченный тариф', firstRate: 4.17, overRate: 4.17, tiered: false },
      { id: 'social', label: 'Социальные и общественные', firstRate: 2.96, overRate: 2.96, tiered: false },
      { id: 'commercial', label: 'Коммерческие', firstRate: 4.33, overRate: 4.33, tiered: false },
      { id: 'industrial', label: 'Промышленные', firstRate: 3.65, overRate: 3.65, tiered: false },
      { id: 'budget', label: 'Бюджетные организации', firstRate: 4.62, overRate: 4.62, tiered: false },
      { id: 'ev_charging', label: 'Зарядные станции электромобилей', firstRate: 5.99, overRate: 5.99, tiered: false },
      { id: 'energy_intensive', label: 'Энергоёмкие потребители', firstRate: 6.84, overRate: 6.84, tiered: false }
    ]
  };

  let tariffs = FALLBACK_TARIFFS;
  const $ = (selector, root = document) => root.querySelector(selector);
  const som = value => `${Number(value).toLocaleString('ru-KG', { maximumFractionDigits: 2 })} сом`;
  const num = (value, min, max) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= min && n <= max ? n : null;
  };

  function calculateBill({ kwh, days, categoryId, tariffCatalog = tariffs }) {
    const category = tariffCatalog.categories.find(item => item.id === categoryId) || tariffCatalog.categories[0];
    const threshold = category.tiered ? tariffCatalog.thresholdKwhPerDay * days : kwh;
    const firstKwh = Math.min(kwh, threshold);
    const overKwh = category.tiered ? Math.max(0, kwh - threshold) : 0;
    const totalSom = firstKwh * category.firstRate + overKwh * category.overRate;
    return { totalSom, firstKwh, overKwh, average: kwh ? totalSom / kwh : 0, category };
  }
  window.energyCalculateBill = calculateBill;

  function calculateSavings({ beforeKwh, afterKwh, days, categoryId, tariffCatalog = tariffs }) {
    const beforeSom = calculateBill({ kwh: beforeKwh, days, categoryId, tariffCatalog }).totalSom;
    const afterSom = calculateBill({ kwh: afterKwh, days, categoryId, tariffCatalog }).totalSom;
    return { beforeSom, afterSom, savedSom: beforeSom - afterSom, savedKwh: beforeKwh - afterKwh };
  }
  window.energyCalculateSavings = calculateSavings;

  function calculateSolar({ roofAreaM2, orientationFactor, shadingFactor, monthlyKwh, selfUsePercent, systemCostSom, days = 365, categoryId, tariffCatalog = tariffs }) {
    const systemKwp = roofAreaM2 * 0.17;
    const annualKwh = Math.round(systemKwp * 1450 * orientationFactor * shadingFactor);
    const annualUse = monthlyKwh * 12;
    const selfConsumedKwh = Math.min(annualKwh * selfUsePercent / 100, annualUse);
    const beforeSom = calculateBill({ kwh: annualUse, days, categoryId, tariffCatalog }).totalSom;
    const afterSom = calculateBill({ kwh: Math.max(0, annualUse - selfConsumedKwh), days, categoryId, tariffCatalog }).totalSom;
    const annualSavingsSom = Math.max(0, beforeSom - afterSom);
    return {
      systemKwp,
      annualKwh,
      coveragePercent: annualUse ? Math.min(100, selfConsumedKwh / annualUse * 100) : 0,
      annualSavingsSom,
      paybackYears: annualSavingsSom > 0 && systemCostSom > 0 ? systemCostSom / annualSavingsSom : null
    };
  }
  window.energyCalculateSolar = calculateSolar;

  function fillCategoryOptions(select, selected = 'household') {
    if (!select) return;
    select.replaceChildren();
    for (const item of tariffs.categories) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.label;
      option.selected = item.id === selected;
      select.append(option);
    }
  }

  function addStyles() {
    if ($('#energyToolsStyles')) return;
    const style = document.createElement('style');
    style.id = 'energyToolsStyles';
    style.textContent = `
      .energy-tools-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px;margin:18px 0}
      .energy-tool-card{background:#fff;border:1px solid #e6eee8;border-radius:18px;padding:20px;box-shadow:0 8px 25px #12331a0a}
      .energy-tool-card h3{margin:0 0 8px}.energy-tool-card p{color:#66746b;line-height:1.55}
      .energy-tool-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .energy-tool-fields label{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
      .energy-tool-fields input,.energy-tool-fields select{width:100%;min-height:42px;border:1px solid #dce6df;border-radius:10px;padding:9px 11px;background:#fff;color:#24352a}
      .energy-tool-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
      .energy-tool-result{margin-top:14px;padding:14px;border-radius:12px;background:#eff7ef;line-height:1.6}
      .energy-tool-result strong{color:#176b38}.energy-tool-note{font-size:12px;color:#69766e;margin-top:10px}
      .energy-tool-history{display:grid;gap:8px;margin-top:12px}.energy-tool-history-row{padding:10px;border-bottom:1px solid #e9eee9;font-size:13px}
      .energy-consent{display:flex;gap:9px;align-items:flex-start;margin:14px 0;color:#57655c;font-size:13px}.energy-consent input{margin-top:3px}
      .energy-tool-error{color:#a02c20!important}.energy-nav-button{display:flex;align-items:center;gap:10px}
      @media(max-width:760px){.bottom-nav{grid-template-columns:repeat(6,minmax(0,1fr))}.bottom-nav .energy-nav-button{display:grid;gap:2px;text-align:center}}
      @media(max-width:520px){.energy-tool-fields{grid-template-columns:1fr}.energy-tool-card{padding:16px}}
    `;
    document.head.append(style);
  }

  function buildBillPage() {
    if ($('#view-bill')) return;
    for (const nav of document.querySelectorAll('.nav,.bottom-nav')) {
      const navButton = document.createElement('button');
      navButton.className = 'energy-nav-button';
      navButton.dataset.view = 'bill';
      navButton.innerHTML = '<span aria-hidden="true">⚡</span><span>Счёт</span>';
      nav.append(navButton);
    }

    const section = document.createElement('section');
    section.className = 'view';
    section.id = 'view-bill';
    section.innerHTML = `
      <div class="page-title"><div class="eyebrow">Расчёт по тарифам Кыргызстана</div><h1>Сколько платить за свет?</h1><p>Введи расход из счётчика и число дней в расчётном периоде. Для бытового тарифа порог учитывается по дням.</p><div class="notice">Для отдельных территорий, включая Токтогульский район, Кара-Куль и Жазы-Кечүү, действуют особые ступени. Этот калькулятор их пока не рассчитывает — уточни сумму у своего энергоснабжающего предприятия.</div></div>
      <div class="energy-tools-grid">
        <form class="energy-tool-card" id="billForm">
          <h3>Счёт за электричество</h3><div class="energy-tool-fields">
            <div><label for="billCategory">Категория абонента</label><select id="billCategory"></select></div>
            <div><label for="billKwh">Расход, кВт·ч</label><input id="billKwh" type="number" min="0" max="1000000" step="0.01" value="350" required></div>
            <div><label for="billDays">Дней в расчётном периоде</label><input id="billDays" type="number" min="1" max="62" step="1" value="30" required></div>
          </div><div class="energy-tool-actions"><button class="btn btn-green" type="submit">Рассчитать</button></div>
          <div class="energy-tool-result" id="billResult" aria-live="polite">Введи расход и нажми «Рассчитать».</div>
          <div class="energy-tool-note">Тарифы обновлены <span id="tariffUpdated"></span>. Это ориентировочный расчёт; сумму в квитанции определяет энергоснабжающая организация. <a id="tariffSource" target="_blank" rel="noopener">Источник тарифов</a>.</div>
        </form>
        <form class="energy-tool-card" id="savingsForm">
          <h3>Сравнить экономию</h3><p>Укажи расход до и после изменений — сайт сравнит примерную сумму.</p><div class="energy-tool-fields">
            <div><label for="savingBefore">До, кВт·ч</label><input id="savingBefore" type="number" min="0" max="1000000" step="0.01" value="800" required></div>
            <div><label for="savingAfter">После, кВт·ч</label><input id="savingAfter" type="number" min="0" max="1000000" step="0.01" value="700" required></div>
          </div><div class="energy-tool-actions"><button class="btn btn-green" type="submit">Сравнить</button></div><div class="energy-tool-result" id="savingsResult" aria-live="polite">Результат появится здесь.</div>
        </form>
      </div>
      <div class="energy-tool-card"><div class="panel-title"><h3>Последние расчёты на этом устройстве</h3><button class="text-btn" id="clearBillHistory" type="button">Очистить</button></div><div class="energy-tool-history" id="billHistory"></div></div>`;
    $('#view-home')?.parentElement.append(section);
    if (location.hash === '#bill') {
      document.querySelectorAll('.view').forEach(view => view.classList.toggle('active', view.id === 'view-bill'));
      document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === 'bill'));
      if ($('#crumb')) $('#crumb').textContent = 'Мой дом / Расчёт счёта';
    }
    const form = $('#billForm');
    const select = $('#billCategory', form);
    fillCategoryOptions(select);
    $('#tariffUpdated').textContent = tariffs.updatedAt;
    $('#tariffSource').href = tariffs.sourceUrl;
  }

  function renderHistory() {
    let rows = [];
    try { rows = JSON.parse(localStorage.getItem('edkg_bill_history') || '[]'); } catch (_) {}
    const target = $('#billHistory');
    if (!target) return;
    target.replaceChildren();
    if (!rows.length) {
      target.append(textNode('div', 'energy-tool-note', 'Пока нет сохранённых расчётов.'));
      return;
    }
    for (const item of rows.slice(0, 12)) {
      target.append(textNode('div', 'energy-tool-history-row', `${Number(item.kwh) || 0} кВт·ч за ${Number(item.days) || 0} дн. · ${som(Number(item.total) || 0)} · ${String(item.category || '')} · ${String(item.date || '')}`));
    }
  }

  function textNode(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = value;
    return node;
  }

  function setResult(target, message, isError = false) {
    if (!target) return;
    target.classList.toggle('energy-tool-error', isError);
    target.textContent = message;
  }

  function submitBill(event) {
    event.preventDefault();
    const kwh = num($('#billKwh').value, 0, 1000000);
    const days = num($('#billDays').value, 1, 62);
    if (kwh === null || days === null || !Number.isInteger(days)) return setResult($('#billResult'), 'Проверь расход и число дней: они должны быть положительными числами.', true);
    const result = calculateBill({ kwh, days, categoryId: $('#billCategory').value });
    const threshold = result.category.tiered ? tariffs.thresholdKwhPerDay * days : null;
    const detail = result.category.firstLimitMonthly ? `Первые ${result.firstKwh.toFixed(2)} кВт·ч — ${result.category.firstRate.toFixed(2)} сом/кВт·ч; следующие ${result.middleKwh.toFixed(2)} кВт·ч — ${result.category.middleRate.toFixed(2)}; сверх порога ${result.overKwh.toFixed(2)} кВт·ч — ${result.category.overRate.toFixed(2)}.` : result.category.tiered ? `Порог ${threshold.toFixed(2)} кВт·ч; по повышенной ставке ${result.overKwh.toFixed(2)} кВт·ч.` : `Тариф ${result.category.firstRate.toFixed(2)} сом/кВт·ч.`;
    setResult($('#billResult'), `Примерная сумма: ${som(result.totalSom)}. ${detail}`);
    let history = [];
    try { history = JSON.parse(localStorage.getItem('edkg_bill_history') || '[]'); } catch (_) {}
    history.unshift({ kwh, days, total: Number(result.totalSom.toFixed(2)), category: result.category.label, date: new Date().toLocaleDateString('ru-KG') });
    try { localStorage.setItem('edkg_bill_history', JSON.stringify(history.slice(0, 12))); } catch (_) {}
    renderHistory();
  }

  function submitSavings(event) {
    event.preventDefault();
    const before = num($('#savingBefore').value, 0, 1000000);
    const after = num($('#savingAfter').value, 0, 1000000);
    const days = num($('#billDays').value, 1, 62);
    if (before === null || after === null || days === null || !Number.isInteger(days)) return setResult($('#savingsResult'), 'Проверь значения расхода и число дней.', true);
    const result = calculateSavings({ beforeKwh: before, afterKwh: after, days, categoryId: $('#billCategory').value });
    setResult($('#savingsResult'), result.savedSom >= 0 ? `До: ${som(result.beforeSom)} за ${before.toFixed(2)} кВт·ч. После: ${som(result.afterSom)} за ${after.toFixed(2)} кВт·ч. Экономия: ${som(result.savedSom)} и ${Math.max(0, result.savedKwh).toFixed(2)} кВт·ч за период.` : `После изменений расход выше: сумма увеличится примерно на ${som(Math.abs(result.savedSom))}; расход — на ${Math.abs(result.savedKwh).toFixed(2)} кВт·ч.`);
  }

  function addSolarInputs() {
    const form = $('#solarForm');
    const fields = form?.querySelector('.fields');
    if (!fields || $('#solarCost')) return;
    $('#tariff')?.closest('.field')?.remove();
    const box = document.createElement('div');
    box.className = 'field full';
    box.innerHTML = '<label for="solarCategory">Категория тарифа для оценки экономии</label><select id="solarCategory"></select><label for="solarCost" style="margin-top:10px">Цена системы и монтажа, сом (для срока окупаемости)</label><input id="solarCost" type="number" min="1" max="100000000" step="0.01" placeholder="Введи цену из предложения монтажника"><label for="solarSelfUse" style="margin-top:10px">Какая доля выработки будет использована дома, %</label><input id="solarSelfUse" type="number" min="0" max="100" step="1" value="60"><small>60% — ориентир для примера, измени его под свой дом.</small>';
    fields.append(box);
    fillCategoryOptions($('#solarCategory'));
  }

  function addDeviceTariffInputs() {
    const list = $('#applianceList');
    if (!list || $('#plugBaseKwh')) return;
    const panel = list.closest('.form-panel');
    const card = document.createElement('div');
    card.className = 'energy-tool-fields';
    card.style.margin = '14px 0';
    card.innerHTML = '<div><label for="plugCategory">Категория тарифа</label><select id="plugCategory"></select></div><div><label for="plugBaseKwh">Расход дома без этих приборов, кВт·ч/месяц</label><input id="plugBaseKwh" type="number" min="0" max="1000000" step="0.01" value="350"></div>';
    panel?.insertBefore(card, list);
    const select = $('#plugCategory');
    fillCategoryOptions(select);
    const recalculate = () => {
      window.energyRecalculateDevices?.();
      const selected = tariffs.categories.find(item => item.id === select?.value) || tariffs.categories[0];
      const vampTariff = $('#vampTariff');
      if (vampTariff && selected) vampTariff.value = selected.firstRate.toFixed(2);
      $('#standbyWatts')?.dispatchEvent(new Event('input', { bubbles: true }));
    };
    card.addEventListener('input', recalculate);
    card.addEventListener('change', recalculate);
  }

  window.energyIncrementalCost = (extraKwh, days = 30) => {
    const baseKwh = num($('#plugBaseKwh')?.value ?? $('#monthly')?.value ?? 350, 0, 1000000) ?? 0;
    const categoryId = $('#plugCategory')?.value || $('#billCategory')?.value || 'household';
    const before = calculateBill({ kwh: baseKwh, days, categoryId }).totalSom;
    const after = calculateBill({ kwh: baseKwh + Math.max(0, extraKwh), days, categoryId }).totalSom;
    return after - before;
  };

  function interceptSolar(event) {
    if (event.target.id !== 'solarForm') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const roof = num($('#roof').value, 5, 1000);
    const monthly = num($('#monthly').value, 0, 100000);
    const costValue = $('#solarCost').value.trim();
    const cost = costValue ? num(costValue, 1, 100000000) : 0;
    const selfUse = num($('#solarSelfUse').value, 0, 100);
    if ([roof, monthly, cost, selfUse].some(value => value === null)) return setResult($('#solarResult'), 'Заполни площадь крыши, расход, цену системы и долю собственного потребления.', true);
    const estimate = calculateSolar({ roofAreaM2: roof, orientationFactor: Number($('#orientation').value), shadingFactor: Number($('#shade').value), monthlyKwh: monthly, selfUsePercent: selfUse, systemCostSom: cost, categoryId: $('#solarCategory')?.value || 'household' });
    const { systemKwp: kwp, annualKwh, annualSavingsSom: yearlySavings, paybackYears: payback, coveragePercent: coverage } = estimate;
    window.edkgData = window.edkgData || {};
    const target = $('#solarResult');
    const paybackLabel = yearlySavings <= 0 ? 'экономия не рассчитана' : payback === null ? 'введи цену системы' : `${payback.toFixed(1)} лет`;
    target.innerHTML = `<div class="eyebrow">Предварительная оценка · ${String($('#city').value || 'Кыргызстан').replace(/[<>]/g, '')}</div><h3>Расчёт солнечной системы</h3><div class="big-result">${annualKwh.toLocaleString('ru-KG')} кВт·ч в год</div><div class="result-sub">Оценка выработки по площади, ориентации и затенению</div><div class="result-divider"></div><div class="result-points"><div class="result-point"><span>Мощность системы</span><b>${kwp.toFixed(1)} кВт</b></div><div class="result-point"><span>Покрытие расхода</span><b>${coverage.toFixed(0)}%</b></div><div class="result-point"><span>Экономия в год</span><b>${som(yearlySavings)}</b></div><div class="result-point"><span>Окупаемость</span><b>${paybackLabel}</b></div></div><button class="btn btn-primary" id="saveSolarEstimate" type="button">Сохранить оценку</button><p class="energy-tool-note">Ориентир, не коммерческое предложение. Расчёт не учитывает обслуживание, замену оборудования, сезонность и изменение тарифов. Проверь результат у специалиста.</p>`;
    $('#saveSolarEstimate').addEventListener('click', () => {
      if (typeof window.energySaveSolar === 'function') window.energySaveSolar(annualKwh);
      else alert('Не удалось сохранить результат.');
    });
  }

  function addConsent(form) {
    if (!form || $('.energy-consent', form)) return;
    const button = form.querySelector('button[type="submit"]');
    if (!button) return;
    const label = document.createElement('label');
    label.className = 'energy-consent';
    label.innerHTML = '<input type="checkbox" required name="consent"><span>Согласен отправить контакт и сообщение владельцу сайта для ответа на обращение.</span>';
    button.closest('.form-actions')?.before(label);
  }

  async function submitRequest(event, type) {
    event.preventDefault();
    event.stopImmediatePropagation();
    const form = event.target;
    if (!form.reportValidity()) return;
    if (!API) return alert('Форма пока не подключена к серверу. Владелец сайта должен настроить адрес API.');
    const data = type === 'support'
      ? { name: $('#supportName').value.trim(), contact: $('#supportContact')?.value.trim(), message: `${$('#supportTopic').value}\n${$('#supportMessage').value.trim()}`, consent: true }
      : { name: $('#partnerName').value.trim(), contact: $('#partnerContact').value.trim(), message: `${$('#partnerType').value}\n${$('#partnerMessage').value.trim()}`, consent: true };
    if (!data.contact) return alert('Добавь номер телефона, WhatsApp или электронную почту для ответа.');
    try {
      const response = await fetch(`${API}/api/requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json().catch(() => ({}));
      if (response.status !== 201 || result.status !== 'received' || !result.id) throw new Error(result.error || 'Сервер не подтвердил сохранение заявки. Текст оставлен в форме.');
      form.reset();
      alert('Заявка отправлена. Спасибо!');
    } catch (error) {
      alert(`${error.message || 'Не удалось связаться с сервером.'} Проверь подключение и попробуй ещё раз.`);
    }
  }

  async function loadTariffs() {
    if (!API) return;
    try {
      const response = await fetch(`${API}/api/tariffs`);
      if (!response.ok) throw new Error('tariffs unavailable');
      const remote = await response.json();
      if (!Array.isArray(remote.categories) || !remote.categories.length) return;
      tariffs = remote;
      const category = $('#billCategory');
      if (category) {
        const previous = category.value || 'household';
        fillCategoryOptions(category, tariffs.categories.some(item => item.id === previous) ? previous : 'household');
      }
      const solarCategory = $('#solarCategory');
      if (solarCategory) {
        const previous = solarCategory.value || 'household';
        fillCategoryOptions(solarCategory, tariffs.categories.some(item => item.id === previous) ? previous : 'household');
      }
      $('#tariffUpdated').textContent = tariffs.updatedAt || tariffs.effectiveDate || '';
      $('#tariffSource').href = tariffs.sourceUrl;
      const plugCategory = $('#plugCategory');
      if (plugCategory) {
        const previous = plugCategory.value || 'household';
        fillCategoryOptions(plugCategory, tariffs.categories.some(item => item.id === previous) ? previous : 'household');
      }
    } catch (_) {
      const note = document.querySelector('.energy-tool-note');
      if (note) note.dataset.tariffFallback = 'true';
    }
  }

  function init() {
    addStyles();
    buildBillPage();
    addSolarInputs();
    addDeviceTariffInputs();
    addConsent($('#supportForm'));
    addConsent($('#partnerForm'));
    const supportIntro = $('#supportForm .sub');
    if (supportIntro) supportIntro.textContent = 'Контакт и сообщение будут отправлены владельцу сайта только после твоего согласия.';
    const partnerIntro = $('#partnerForm .sub');
    if (partnerIntro) partnerIntro.textContent = 'Контакт и предложение будут отправлены владельцу сайта после отметки согласия.';
    const supportSubmit = $('#supportForm button[type="submit"]');
    if (supportSubmit) supportSubmit.textContent = 'Отправить обращение';
    const partnerSubmit = $('#partnerForm button[type="submit"]');
    if (partnerSubmit) partnerSubmit.textContent = 'Отправить предложение';
    for (const paragraph of document.querySelectorAll('#view-help p, #view-partner p')) {
    }
    const deviceCostNote = $('#deviceCost')?.parentElement?.querySelector('small');
    if (deviceCostNote) deviceCostNote.textContent = 'Стоимость рассчитана по выбранной категории и общему расходу дома.';
    const vampTariff = $('#vampTariff');
    if (vampTariff) {
      vampTariff.readOnly = true;
      const label = vampTariff.closest('.field')?.querySelector('label');
      if (label) label.textContent = 'Тариф по выбранной категории';
    }
    const supportContact = $('#supportContact');
    if (!supportContact && $('#supportForm')) {
      const wrap = document.createElement('div'); wrap.className = 'field'; wrap.innerHTML = '<label for="supportContact">Телефон, WhatsApp или email для ответа</label><input id="supportContact" required maxlength="150" autocomplete="email">';
      $('#supportForm .fields')?.append(wrap);
    }
    $('#billForm')?.addEventListener('submit', submitBill);
    $('#savingsForm')?.addEventListener('submit', submitSavings);
    $('#clearBillHistory')?.addEventListener('click', () => { try { localStorage.removeItem('edkg_bill_history'); } catch (_) {} renderHistory(); });
    $('#solarForm')?.addEventListener('submit', interceptSolar, true);
    $('#supportForm')?.addEventListener('submit', event => submitRequest(event, 'support'), true);
    $('#partnerForm')?.addEventListener('submit', event => submitRequest(event, 'partner'), true);
    $('#billCategory')?.addEventListener('change', () => $('#savingsForm')?.requestSubmit());
    $('#billDays')?.addEventListener('change', () => $('#savingsForm')?.requestSubmit());
    renderHistory();
    loadTariffs();
    $('#plugCategory')?.dispatchEvent(new Event('change', { bubbles: true }));
    window.energyRecalculateDevices?.();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
