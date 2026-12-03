// Motion for the portfolio: Lenis smooth scrolling + GSAP/ScrollTrigger.
// Everything animates transform/opacity only, so it stays on the GPU.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
window.__motion = true;

const html = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- split text into masked words or characters ---------- */
function split(el, mode = 'word') {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const inners = [];
  const parts = mode === 'char' ? [...text] : text.split(' ');
  parts.forEach((part, i) => {
    if (mode === 'word' && i > 0) el.append(' ');
    if (part === ' ') { el.append(' '); return; }
    const mask = document.createElement('span');
    mask.className = 'mask';
    mask.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'mi';
    inner.textContent = part;
    mask.append(inner);
    el.append(mask);
    inners.push(inner);
  });
  return inners;
}

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 ? document.querySelector(id) : null;
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -72, duration: 1.5 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });
});

/* ---------- reduced motion: show everything and stop ---------- */
if (reduce) {
  html.classList.remove('js');
} else {
  html.classList.add('gsap-loop');
  intro();
  scrollScenes();
  marquee();
  if (finePointer) pointerFx();
}

/* ---------- hero intro ---------- */
function intro() {
  const chars = $$('.name .line').flatMap((line) => split(line, 'char'));
  const words = split($('.lead'), 'word');
  const solid = $$('.topo .link.solid');
  solid.forEach((p) => {
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
  });
  html.classList.add('ready');

  const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.3 } });
  tl.from(chars, { yPercent: 118, stagger: 0.03 }, 0.1)
    .from(words, { yPercent: 118, stagger: 0.022, duration: 1.15 }, 0.35)
    .from('.hero [data-intro]', { y: 28, autoAlpha: 0, stagger: 0.09, duration: 1.2 }, 0.55)
    .from('.topo', { y: 46, autoAlpha: 0, scale: 0.965, duration: 1.6 }, 0.3)
    .from('.topo .node', { y: 14, autoAlpha: 0, stagger: 0.07, duration: 1 }, 0.7)
    .to(solid, { strokeDashoffset: 0, stagger: 0.12, duration: 1.1, ease: 'power3.inOut' }, 0.9)
    .from('.topo .link.dash, .topo .lbl', { autoAlpha: 0, stagger: 0.05, duration: 0.8 }, 1.5)
    .to('.topo .pk', { autoAlpha: 1, stagger: 0.06, duration: 0.6 }, 1.8)
    .from('.nav-in > *', { y: -18, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.2);

  // gentle parallax as the hero leaves
  gsap.to('.topo svg', {
    yPercent: -6, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero-copy', {
    yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* ---------- everything driven by scroll ---------- */
function scrollScenes() {
  // reading progress + nav behaviour
  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('scrolled', y > 24);
      nav.classList.toggle('hide', self.direction === 1 && y > 500);
    },
  });

  // section headings: words rise out of masks
  $$('[data-split]').forEach((el) => {
    const words = split(el, 'word');
    gsap.from(words, {
      yPercent: 118, duration: 1.2, ease: 'expo.out', stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // generic fade-up reveals
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 42, autoAlpha: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // selected work: pinned horizontal track on wide screens, simple reveals elsewhere
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const work = $('.work');
    const view = $('.work-view');
    const track = $('.work-track');
    work.classList.add('pinned');
    view.scrollLeft = 0;
    const dist = () => Math.max(0, track.scrollWidth - view.clientWidth);

    const move = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: work, start: 'top top', end: () => '+=' + dist(),
        pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true,
      },
    });
    gsap.to('.work-bar i', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: work, start: 'top top', end: () => '+=' + dist(), scrub: 0.9, invalidateOnRefresh: true },
    });
    gsap.from('.card', {
      y: 80, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: work, start: 'top 65%', once: true },
    });
    // icons spin a little as each card slides past
    $$('.card').forEach((card) => {
      gsap.fromTo(card.querySelector('.card-ic'), { rotate: -20 }, {
        rotate: 0, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: move, start: 'left right', end: 'left 40%', scrub: true },
      });
    });
    return () => work.classList.remove('pinned');
  });
  mm.add('(max-width: 899px)', () => {
    $$('.card').forEach((card) => {
      gsap.from(card, {
        y: 50, autoAlpha: 0, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      });
    });
  });

  // stack: spine draws with scroll, layers light up as they pass the middle
  gsap.fromTo('.spine i', { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.layers', start: 'top 65%', end: 'bottom 55%', scrub: 0.6 },
  });
  $$('.layer').forEach((layer) => {
    gsap.from(layer, {
      x: 48, autoAlpha: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: layer, start: 'top 88%', once: true },
    });
    ScrollTrigger.create({ trigger: layer, start: 'top 62%', end: 'bottom 38%', toggleClass: 'on' });
  });

  // project and skill cards stagger in by row
  ['.skill', '.proj'].forEach((sel) => {
    ScrollTrigger.batch(sel, {
      start: 'top 90%', once: true,
      onEnter: (batch) => gsap.from(batch, { y: 44, autoAlpha: 0, duration: 1.15, ease: 'expo.out', stagger: 0.08 }),
    });
  });

  // fonts change text width, so re-measure once they are in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- tool marquee that speeds up and flips with scroll ---------- */
function marquee() {
  const track = $('.marquee-track');
  if (!track) return;
  const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 45, repeat: -1 });
  loop.totalTime(loop.duration() * 200); // room to run backwards
  if (!lenis) return;
  let dir = 1;
  lenis.on('scroll', (e) => {
    if (e.direction) dir = e.direction;
    const boost = 1 + Math.min(Math.abs(e.velocity) / 5, 6);
    gsap.to(loop, { timeScale: dir * boost, duration: 0.4, ease: 'power2.out', overwrite: true });
  });
}

/* ---------- pointer effects (mouse/trackpad only) ---------- */
function pointerFx() {
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.28);
      yTo((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
  $$('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ---------- copy email + toast ---------- */
const toast = $('.toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
$$('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      showToast('Email copied');
    } catch {
      window.location.href = 'mailto:' + value;
    }
  });
});

/* ---------- local time in the footer ---------- */
const clock = $('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()) + ' IST'; };
  tick();
  setInterval(tick, 15000);
}
