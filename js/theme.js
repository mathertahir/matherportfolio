/* Theme switching. The first theme is set by the inline script in <head>. */
(function () {
  'use strict';
  const KEY = 'mather-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  let timer;

  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

  function sync() {
    const dark = root.dataset.mode === 'dark';
    buttons.forEach((b) => b.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`));
    document.querySelector('meta[name="theme-color"]').content = dark ? '#09090B' : '#FAFAFA';
  }

  function apply(mode) {
    // Transitions are switched on only for the moment of the change.
    root.classList.add('theme-switching');
    root.dataset.mode = mode;
    sync();
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove('theme-switching'), 600);
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch { /* storage blocked: the choice lasts for this visit */ }
  }));

  // Follow the system until the visitor makes a choice.
  system.addEventListener('change', (e) => { if (!saved()) apply(e.matches ? 'dark' : 'light'); });
  sync();
})();
