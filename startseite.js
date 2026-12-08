/*
 * Tabs der Sektion "KI im Hintergrund" auf der Startseite.
 *
 * Ohne JavaScript bleibt der erste Tab (Posteingang) sichtbar. Links wie
 * index.html#kennzahlen-assistent (z. B. von der Funktionen-Seite) öffnen den
 * passenden Tab und scrollen zur Sektion.
 *
 * Läuft unabhängig vom React-Runtime in support.js: Klicks werden am Dokument
 * abgefangen, damit ein Neuaufbau der Seite die Tabs nicht lahmlegt.
 */
(function () {
  'use strict';

  function alleTabs() {
    return [].slice.call(document.querySelectorAll('[data-wk-tab]'));
  }

  function aktivieren(panelId, fokus) {
    var panel = document.getElementById(panelId);
    if (!panel || !panel.classList.contains('wk-panel')) return false;
    alleTabs().forEach(function (tab) {
      var an = tab.getAttribute('data-wk-tab') === panelId;
      tab.classList.toggle('wk-tab-on', an);
      tab.setAttribute('aria-selected', an ? 'true' : 'false');
      tab.setAttribute('tabindex', an ? '0' : '-1');
      if (an && fokus) tab.focus();
    });
    [].slice.call(document.querySelectorAll('.wk-panel')).forEach(function (p) {
      p.classList.toggle('wk-tab-on', p.id === panelId);
    });
    return true;
  }

  document.addEventListener('click', function (e) {
    var tab = e.target.closest && e.target.closest('[data-wk-tab]');
    if (!tab) return;
    aktivieren(tab.getAttribute('data-wk-tab'), false);
  });

  // Pfeiltasten innerhalb der Tab-Leiste
  document.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('[data-wk-tab]');
    if (!tab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var tabs = alleTabs();
    var i = tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1);
    var ziel = tabs[(i + tabs.length) % tabs.length];
    e.preventDefault();
    aktivieren(ziel.getAttribute('data-wk-tab'), true);
  });

  function hashOeffnen() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return true;
    var panel = document.getElementById(id);
    if (!panel) return false; // Seite noch nicht gerendert
    if (!panel.classList.contains('wk-panel')) return true;
    aktivieren(id, false);
    var sektion = document.getElementById('ki') || panel;
    sektion.scrollIntoView({ block: 'start' });
    return true;
  }

  function anlauf() {
    var versuche = 0;
    (function pruefen() {
      if (hashOeffnen()) return;
      if (++versuche > 50) return;
      setTimeout(pruefen, 100);
    })();
  }

  window.addEventListener('hashchange', hashOeffnen);
  if (document.readyState === 'complete') anlauf();
  else window.addEventListener('load', anlauf);
})();
