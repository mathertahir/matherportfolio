/* Navigation, expandable roles, code tabs, project dialog and small helpers. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('#menu-btn');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
    updateNav();
  }
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Sticky bar, active link, back-to-top ---------- */
  const nav = $('#nav');
  const pill = $('#nav-pill');
  const links = $$('[data-link]');
  const sections = [...new Set(links.map((a) => a.hash))].map((h) => $(h));
  const topBtn = $('#top-btn');
  let current = '';

  function updateNav() {
    nav.classList.toggle('stuck', scrollY > 12 || menu.classList.contains('open'));
    topBtn.classList.toggle('show', scrollY > innerHeight);
    // Active = last section whose top has passed 40% of the screen.
    let id = sections[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= innerHeight * 0.4) id = s.id;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) id = sections[sections.length - 1].id;
    if (id !== current) { current = id; markActive(); }
  }
  function markActive() {
    links.forEach((a) => {
      const on = a.hash === '#' + current;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on && a.offsetParent && !menu.contains(a)) {
        pill.style.width = a.offsetWidth + 'px';
        pill.style.transform = `translateX(${a.offsetLeft}px)`;
      }
    });
  }
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; updateNav(); });
  }, { passive: true });
  addEventListener('resize', () => { updateNav(); markActive(); });
  document.fonts?.ready.then(markActive);
  updateNav();

  /* ---------- Expandable responsibilities ---------- */
  $$('[data-fold]').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open);
      panel.classList.toggle('open', open);
    });
    // The page height changed, so scroll-based animations need new positions.
    panel.addEventListener('transitionend', (e) => {
      if (e.target === panel && window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  /* ---------- DataFrame / SQL tabs ---------- */
  const tabs = $$('[role="tab"]');
  function pick(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') pick(tabs[(i + 1) % tabs.length], true);
    });
  });

  /* ---------- Project dialog ---------- */
  const modal = $('#project-modal');
  function openProject(slug) {
    const card = document.getElementById('p-' + slug);
    const title = $('h3', card);
    $('#modal-title').textContent = title.textContent;
    $('#modal-category').textContent = title.previousElementSibling.textContent;
    $('#modal-body').replaceChildren($('template', card).content.cloneNode(true));
    modal.showModal();
    modal.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => modal.classList.add('show'));
  }
  function closeProject() {
    modal.classList.remove('show');
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300;
    setTimeout(() => modal.close(), wait); // let the exit transition finish
  }
  $$('[data-project]').forEach((b) => b.addEventListener('click', () => openProject(b.dataset.project)));
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeProject(); });
  modal.addEventListener('cancel', (e) => { e.preventDefault(); closeProject(); });
  modal.addEventListener('close', () => { modal.classList.remove('show'); document.body.style.overflow = ''; });

  /* ---------- Light that follows the pointer across cards ---------- */
  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest?.('.spot');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    }, { passive: true });
  }
})();
