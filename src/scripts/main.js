import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
window.motionLoaded = true; // tells the fallback in <head> that this script ran

const html = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasMouse = window.matchMedia('(pointer: fine)').matches;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

// Wraps every word (or letter) of an element in two spans, so the inner one
// can slide up from behind the outer one, which hides overflow.
// Returns the inner spans, ready to animate.
function splitText(el, by = 'word') {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  el.setAttribute('aria-label', text);
  el.textContent = '';

  const parts = by === 'letter' ? [...text] : text.split(' ');
  const inners = [];

  parts.forEach((part, i) => {
    if (by === 'word' && i > 0) el.append(' ');
    if (part === ' ') {
      el.append(' ');
      return;
    }
    const mask = document.createElement('span');
    mask.className = 'mask';
    mask.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = 'mask-inner';
    inner.textContent = part;

    mask.append(inner);
    el.append(mask);
    inners.push(inner);
  });

  return inners;
}

// ---- Smooth scrolling ----

let lenis = null;

if (!reducedMotion) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// in-page links (#work, #contact, ...)
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;

    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: id === '#top' ? 0 : -72, duration: 1.5 });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });
});

// With reduced motion on, skip all animation and just show the page.
if (reducedMotion) {
  html.classList.remove('js');
} else {
  heroIntro();
  scrollAnimations();
  if (hasMouse) mouseEffects();
}

// ---- Hero ----

function heroIntro() {
  const letters = $$('.name .line').flatMap((line) => splitText(line, 'letter'));
  const words = splitText($('.headline'));

  // hide the diagram's lines so they can be drawn in
  const lines = $$('.diagram .link.solid');
  lines.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  });

  html.classList.add('ready');

  // the number at the end of each step is when it starts, in seconds
  gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.3 } })
    .from(letters, { yPercent: 118, stagger: 0.03 }, 0.1)
    .from('.nav-inner > *', { y: -18, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.2)
    .from('.diagram', { y: 46, autoAlpha: 0, scale: 0.965, duration: 1.6 }, 0.3)
    .from(words, { yPercent: 118, stagger: 0.022, duration: 1.15 }, 0.35)
    .from('.hero [data-intro]', { y: 28, autoAlpha: 0, stagger: 0.09, duration: 1.2 }, 0.55)
    .from('.diagram .node', { y: 14, autoAlpha: 0, stagger: 0.07, duration: 1 }, 0.7)
    .to(lines, { strokeDashoffset: 0, stagger: 0.12, duration: 1.1, ease: 'power3.inOut' }, 0.9)
    .from('.diagram .link.dashed, .diagram .label', { autoAlpha: 0, stagger: 0.05, duration: 0.8 }, 1.5)
    .to('.diagram .packet', { autoAlpha: 1, stagger: 0.06, duration: 0.6 }, 1.8);

  // slight parallax while scrolling past the hero
  const leavingHero = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.diagram svg', { yPercent: -6, ease: 'none', scrollTrigger: leavingHero });
  gsap.to('.hero-copy', { yPercent: 8, ease: 'none', scrollTrigger: { ...leavingHero } });
}

// ---- Everything that happens on scroll ----

function scrollAnimations() {
  // nav gets a background once you scroll, and hides while scrolling down
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('scrolled', y > 24);
      nav.classList.toggle('hide', self.direction === 1 && y > 500);
    },
  });

  // section headings: words slide up into place
  $$('[data-split]').forEach((heading) => {
    gsap.from(splitText(heading), {
      yPercent: 118,
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.045,
      scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
    });
  });

  // anything with data-reveal fades up when it comes into view
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 42,
      autoAlpha: 0,
      duration: 1.2,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  workSection();
  stackSection();

  // project and skill cards come in a row at a time
  ['.skill', '.project'].forEach((selector) => {
    ScrollTrigger.batch(selector, {
      start: 'top 90%',
      once: true,
      onEnter: (row) => gsap.from(row, { y: 44, autoAlpha: 0, duration: 1.15, ease: 'expo.out', stagger: 0.08 }),
    });
  });

  // web fonts change text sizes, so measure again once they've loaded
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// "What I do": on desktop the section pins and the cards scroll sideways.
// On smaller screens the cards are a normal grid and just fade in.
function workSection() {
  const media = gsap.matchMedia();

  media.add('(min-width: 900px)', () => {
    const work = $('.work');
    const view = $('.work-view');
    const track = $('.work-track');

    work.classList.add('pinned');
    view.scrollLeft = 0;

    // how far the track has to move so the last card ends at the right edge
    const scrollDistance = () => Math.max(0, track.scrollWidth - view.clientWidth);

    const slide = gsap.to(track, {
      x: () => -scrollDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: work,
        start: 'top top',
        end: () => `+=${scrollDistance()}`,
        pin: true,
        scrub: 0.9,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    gsap.to('.work-progress i', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: work,
        start: 'top top',
        end: () => `+=${scrollDistance()}`,
        scrub: 0.9,
        invalidateOnRefresh: true,
      },
    });

    gsap.from('.card', {
      y: 80,
      autoAlpha: 0,
      duration: 1.3,
      ease: 'expo.out',
      stagger: 0.08,
      scrollTrigger: { trigger: work, start: 'top 65%', once: true },
    });

    // each card's icon turns a little as the card slides in
    $$('.card').forEach((card) => {
      gsap.fromTo(card.querySelector('.card-icon'), { rotate: -20 }, {
        rotate: 0,
        ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'left 40%', scrub: true },
      });
    });

    return () => work.classList.remove('pinned');
  });

  media.add('(max-width: 899px)', () => {
    $$('.card').forEach((card) => {
      gsap.from(card, {
        y: 50,
        autoAlpha: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      });
    });
  });
}

// "How it fits together": the line on the left fills in as you scroll,
// and each layer lights up while it's in the middle of the screen.
function stackSection() {
  gsap.fromTo('.timeline i', { scaleY: 0 }, {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: { trigger: '.layers', start: 'top 65%', end: 'bottom 55%', scrub: 0.6 },
  });

  // on phones the layers are full width, so sliding in from the side
  // would push the page wider than the screen. They slide up instead.
  const isDesktop = window.matchMedia('(min-width: 900px)').matches;

  $$('.layer').forEach((layer) => {
    gsap.from(layer, {
      ...(isDesktop ? { x: 48 } : { y: 40 }),
      autoAlpha: 0,
      duration: 1.2,
      ease: 'expo.out',
      scrollTrigger: { trigger: layer, start: 'top 88%', once: true },
    });
    ScrollTrigger.create({ trigger: layer, start: 'top 62%', end: 'bottom 38%', toggleClass: 'active' });
  });
}

// ---- Mouse only ----

function mouseEffects() {
  // buttons lean towards the cursor
  $$('[data-magnetic]').forEach((el) => {
    const moveX = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const moveY = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });

    el.addEventListener('pointermove', (e) => {
      const box = el.getBoundingClientRect();
      moveX((e.clientX - box.left - box.width / 2) * 0.28);
      moveY((e.clientY - box.top - box.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => {
      moveX(0);
      moveY(0);
    });
  });

  // soft light that follows the cursor on the blue cards (see .card::before)
  $$('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - box.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - box.top}px`);
    });
  });
}

// ---- Copy email ----

const toast = $('.toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

$$('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const email = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied');
    } catch {
      // clipboard blocked, open the mail app instead
      window.location.href = `mailto:${email}`;
    }
  });
});

// ---- Footer clock ----

const clock = $('[data-clock]');
if (clock) {
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  const update = () => {
    clock.textContent = `${format.format(new Date())} IST`;
  };
  update();
  setInterval(update, 15000);
}
