/* All GSAP motion. Content is visible in the HTML, so the page still works if GSAP
   does not load, and visitors who prefer reduced motion simply skip this file. */
(function () {
  'use strict';
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.8 });

  const whenSeen = (trigger, start = 'top 82%') => ({ trigger, start, once: true });

  hero();
  roleCycle();
  terminal();
  sections();
  about();
  timeline();
  projects();
  addEventListener('load', () => ScrollTrigger.refresh());

  /* ---------- Hero ---------- */
  function hero() {
    gsap.timeline()
      .from('.word > span', { yPercent: 110, stagger: 0.09, duration: 1 })
      .from('.hero-in', { y: 22, autoAlpha: 0, stagger: 0.08 }, '-=.6')
      .from('.plate', { scale: 0.86, autoAlpha: 0, duration: 1.1 }, 0.1)
      .from('.cutout img', { yPercent: 22, autoAlpha: 0, duration: 1.2 }, 0.3)
      .from('.badge', { scale: 0.5, autoAlpha: 0, stagger: 0.07, ease: 'back.out(1.8)' }, 0.8)
      .from('.term', { y: 40, autoAlpha: 0 }, 1.1);

    // Badges bob on the list item, so this never fights the entrance above.
    gsap.utils.toArray('.float').forEach((el, i) => {
      gsap.to(el.parentElement, { y: i % 2 ? 9 : -9, duration: 2.6 + (i % 3) * 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true });
    });

    // Tilt: turning the scene separates its layers, which gives the portrait depth.
    const scene = document.getElementById('scene');
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const ry = gsap.quickTo(scene, 'rotationY', { duration: 0.9 });
      const rx = gsap.quickTo(scene, 'rotationX', { duration: 0.9 });
      document.getElementById('home').addEventListener('pointermove', (e) => {
        ry((e.clientX / innerWidth - 0.5) * 22);
        rx((0.5 - e.clientY / innerHeight) * 14);
      });
      document.getElementById('home').addEventListener('pointerleave', () => { ry(0); rx(0); });
    } else {
      // No mouse: sway slowly instead.
      gsap.fromTo(scene, { rotationY: -8 }, { rotationY: 8, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true });
    }

    // Parallax as the hero leaves.
    gsap.to('.stage', { y: 70, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.6 } });
  }

  function roleCycle() {
    const el = document.getElementById('cycle');
    const roles = ['Full-Stack Developer', 'Backend Engineer', 'React.js Developer', 'Data Engineering Enthusiast'];
    let r = 0;
    function type(n) {
      el.textContent = roles[r].slice(0, n) || '\u200b';
      if (n < roles[r].length) setTimeout(type, 48, n + 1);
      else setTimeout(erase, 2000, n);
    }
    function erase(n) {
      el.textContent = roles[r].slice(0, n) || '\u200b';
      if (n > 0) setTimeout(erase, 24, n - 1);
      else { r = (r + 1) % roles.length; setTimeout(type, 180, 1); }
    }
    setTimeout(erase, 3200, roles[0].length);
  }

  /* Reveal the terminal line by line, then loop. */
  function terminal() {
    const el = document.getElementById('term');
    const lines = el.innerHTML.split('\n');
    el.innerHTML = lines.map((l) => `<span class="block">${l}</span>`).join('');
    gsap.timeline({ repeat: -1, repeatDelay: 3.5, delay: 1.8 })
      .fromTo(el.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, stagger: 0.9, ease: 'none' });
  }

  /* ---------- Shared reveals ---------- */
  function sections() {
    gsap.set('.rise', { y: 26, autoAlpha: 0 });
    ScrollTrigger.batch('.rise', {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, stagger: 0.09, clearProps: 'transform' }),
    });
    gsap.utils.toArray('.stagger').forEach((list) => {
      gsap.from(list.children, { y: 34, autoAlpha: 0, stagger: 0.1, clearProps: 'transform', scrollTrigger: whenSeen(list) });
    });
    gsap.utils.toArray('.skill').forEach((card) => {
      gsap.timeline({ scrollTrigger: whenSeen(card, 'top 88%') })
        .from(card, { y: 30, autoAlpha: 0, clearProps: 'transform' })
        .from(card.querySelectorAll('.chip'), { scale: 0.8, autoAlpha: 0, stagger: 0.03, duration: 0.4, clearProps: 'all' }, '-=.45');
    });
  }

  /* The stack starts pressed together and opens into its layers while scrolling. */
  function about() {
    gsap.from('.slab', {
      y: (i, el) => (1.5 - el.dataset.i) * 46, ease: 'none',
      scrollTrigger: { trigger: '#stack', start: 'top 95%', end: 'center 60%', scrub: 0.5 },
    });
  }

  function timeline() {
    gsap.from('#rail', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '#rail', start: 'top 65%', end: 'bottom 65%', scrub: 0.4 } });
    gsap.utils.toArray('.job').forEach((job) => {
      gsap.timeline({ scrollTrigger: whenSeen(job, 'top 80%') })
        .from(job.querySelector('.node'), { scale: 0, ease: 'back.out(2.2)', duration: 0.6 })
        .from(job.querySelector('article'), { x: 36, autoAlpha: 0, clearProps: 'transform' }, 0.05);
    });
  }

  function projects() {
    gsap.utils.toArray('.project').forEach((card) => {
      gsap.from(card, { y: 48, autoAlpha: 0, duration: 0.9, clearProps: 'transform', scrollTrigger: whenSeen(card, 'top 88%') });
    });
    gsap.from('.bar', { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.07, scrollTrigger: whenSeen('#p-pronostik', 'top 60%') });
    gsap.from('.ring', { strokeDasharray: '0 239', duration: 1.4, scrollTrigger: whenSeen('#p-pronostik', 'top 60%') });
    gsap.fromTo('.nowline', { x: -110 }, { x: 110, duration: 9, ease: 'none', repeat: -1, yoyo: true });
  }
})();
