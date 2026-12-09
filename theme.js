/* Тёмный и светлый режим для всех страниц «Энергия дома KG».
   Подключается обычным <script src="theme.js"> в <head> (работает и при открытии файла с диска).
   Выбор сохраняется в localStorage (edkg_theme = "light" | "dark").
   Пока человек ничего не выбрал, тема следует настройке системы.
   Кнопка: элемент с [data-theme-toggle]; если его нет, появляется плавающая кнопка. */
(function () {
  'use strict';
  var KEY = 'edkg_theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function saved() {
    try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; }
  }
  function system() { return media && media.matches ? 'dark' : 'light'; }
  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';

  function paintButtons() {
    var dark = current() === 'dark';
    var list = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      b.innerHTML = dark ? ICON_SUN : ICON_MOON;
      b.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
      b.setAttribute('title', dark ? 'Светлая тема' : 'Тёмная тема');
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }

  function apply(theme, animate) {
    if (animate) {
      root.classList.add('theme-anim');
      clearTimeout(apply.t);
      apply.t = setTimeout(function () { root.classList.remove('theme-anim'); }, 450);
    }
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f1714' : '#f7faf7');
    paintButtons();
    try { window.dispatchEvent(new CustomEvent('edkg-themechange', { detail: { theme: theme } })); } catch (e) {}
  }

  function toggle() {
    var next = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next, true);
  }

  // Сразу, ещё до отрисовки страницы — чтобы не было «вспышки» светлой темы.
  apply(saved() || system(), false);

  if (media) {
    var onSystem = function () { if (!saved()) apply(system(), true); };
    if (media.addEventListener) media.addEventListener('change', onSystem); else if (media.addListener) media.addListener(onSystem);
  }
  // Другая вкладка сайта сменила тему — подхватываем.
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(saved() || system(), true); });

  window.EDKG_THEME = { get: current, set: function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} apply(t, true); }, toggle: toggle };

  function init() {
    if (!document.querySelector('[data-theme-toggle]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-fab';
      b.setAttribute('data-theme-toggle', '');
      document.body.appendChild(b);
    }
    var list = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < list.length; i++) list[i].addEventListener('click', toggle);
    paintButtons();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
