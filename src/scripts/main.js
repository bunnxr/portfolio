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

// the timeline runs from the centre of the first layer to the centre of the
// last, measured again whenever the cards change size (fonts, window width)
const layerList = $('.layers');
const timeline = $('.timeline');

if (layerList && timeline) {
  const layers = $$('.layer');
  const first = layers[0];
  const last = layers[layers.length - 1];

  const fitTimeline = () => {
    const start = first.offsetTop + first.offsetHeight / 2;
    const end = last.offsetTop + last.offsetHeight / 2;
    timeline.style.top = `${start}px`;
    timeline.style.bottom = `${layerList.offsetHeight - end}px`;
  };

  new ResizeObserver(fitTimeline).observe(layerList);
}

// ---- Nav: a pill slides behind the link for the section you're reading ----

const navLinks = $('.nav-links');
const pill = $('.nav-pill');
const linkFor = new Map($$('.nav-links a').map((link) => [link.getAttribute('href').slice(1), link]));

function movePill(link) {
  $$('.nav-links a.current').forEach((current) => current.classList.remove('current'));
  navLinks.classList.toggle('has-current', Boolean(link));
  if (!link) return;
  link.classList.add('current');
  pill.style.setProperty('--pill-x', `${link.offsetLeft}px`);
  pill.style.setProperty('--pill-width', `${link.offsetWidth}px`);
}

// a section counts as "current" while it crosses the middle of the screen
const currentSection = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) movePill(linkFor.get(entry.target.id));
    else if (linkFor.get(entry.target.id)?.classList.contains('current')) movePill(null);
  });
}, { rootMargin: '-45% 0px -50% 0px' });

linkFor.forEach((link, id) => {
  const section = document.getElementById(id);
  if (section) currentSection.observe(section);
});

// the web font changes link widths, so measure the pill again once it's in
document.fonts?.ready.then(() => movePill($('.nav-links a.current')));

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
