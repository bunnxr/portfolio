// Runs on every device. Kept small on purpose: the hero intro is plain CSS,
// and the heavier scroll effects (GSAP, Lenis) live in motion.js, which only
// loads on bigger screens once the page has finished loading.

const html = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

// ---- Fade things in as they scroll into view ----
// Elements with data-reveal or data-split start hidden (see .js in the CSS).
// Adding .in plays their animation once. Things that appear together
// come in one after another.

window.revealsReady = true; // tells the fallback in <head> this script ran

if (html.classList.contains('js')) {
  const revealer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, i) => {
        entry.target.style.setProperty('--delay', `${i * 0.08}s`);
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
      });
  }, { rootMargin: '0px 0px -10% 0px' });

  $$('[data-reveal], [data-split]').forEach((el) => revealer.observe(el));
}

// "How it fits together": a layer lights up while it's in the middle of the screen
const middleOfScreen = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.target.classList.toggle('active', entry.isIntersecting));
}, { rootMargin: '-38% 0px -38% 0px' });

$$('.layer').forEach((layer) => middleOfScreen.observe(layer));

// ---- Nav: background once you scroll, hides while scrolling down ----

const nav = $('.nav');
let lastY = window.scrollY;
let ticking = false;

window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 24);
    nav.classList.toggle('hide', y > lastY && y > 500);
    lastY = y;
    ticking = false;
  });
}, { passive: true });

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

// ---- Load the extra motion on desktop ----
// Phones never download GSAP or Lenis. On a big screen or with a mouse,
// motion.js loads once the page is idle, so it never slows the first paint.

if (!reducedMotion) {
  const wideScreen = window.matchMedia('(min-width: 900px)');
  const hasMouse = window.matchMedia('(pointer: fine)').matches;
  let loaded = false;

  const loadMotion = () => {
    if (loaded) return;
    loaded = true;
    const whenIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    whenIdle(() => import('./motion.js'));
  };

  const start = () => {
    if (wideScreen.matches || hasMouse) loadMotion();
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });

  // a phone turned sideways or a window made wider later
  wideScreen.addEventListener('change', start);
}
