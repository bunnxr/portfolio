// The heavier effects. main.js only loads this on a big screen or with a mouse,
// after the page is idle, so phones never download GSAP or Lenis.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const hasMouse = window.matchMedia('(pointer: fine)').matches;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

// ---- Smooth wheel scrolling (mouse only, it does nothing for touch) ----

if (hasMouse) {
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    anchors: { offset: -72, duration: 1.5 }, // nav links scroll smoothly too
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ---- Hero: slight parallax while scrolling past it ----

const leavingHero = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
gsap.to('.diagram svg', { yPercent: -6, ease: 'none', scrollTrigger: leavingHero });
gsap.to('.hero-copy', { yPercent: 8, ease: 'none', scrollTrigger: { ...leavingHero } });

// ---- "What I do": pin the section and scroll the cards sideways ----

gsap.matchMedia().add('(min-width: 900px)', () => {
  const work = $('.work');
  const view = $('.work-view');
  const track = $('.work-track');

  work.classList.add('pinned');
  view.scrollLeft = 0;

  // how far the track has to move so the last card ends at the right edge
  const scrollDistance = () => Math.max(0, track.scrollWidth - view.clientWidth);
  const whileScrolling = {
    trigger: work,
    start: 'top top',
    end: () => `+=${scrollDistance()}`,
    scrub: 0.9,
    invalidateOnRefresh: true,
  };

  const slide = gsap.to(track, {
    x: () => -scrollDistance(),
    ease: 'none',
    scrollTrigger: { ...whileScrolling, pin: true, anticipatePin: 1 },
  });

  gsap.to('.work-progress i', { scaleX: 1, ease: 'none', scrollTrigger: { ...whileScrolling } });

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

// web fonts change text sizes, so measure again once they've loaded
document.fonts?.ready.then(() => ScrollTrigger.refresh());

// ---- Mouse only ----

if (hasMouse) {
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
