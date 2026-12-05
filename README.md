# bunnxr.com

My portfolio. One page, built with Astro, GSAP and Lenis, running on Cloudflare Workers.

## Running it

```bash
npm install
npm run dev            # http://localhost:4321
npm run dev -- --host  # open it on my phone over the LAN
```

To check the production build:

```bash
npm run build
npm run preview
```

## Where things are

| File | What's in it |
|---|---|
| `src/data/content.js` | All the text: headline, cards, projects, skills, links |
| `src/pages/index.astro` | The page itself, including the pipeline diagram (SVG) |
| `src/components/SplitText.astro` | Splits headings into words/letters for the slide-up animation |
| `src/components/Dog.astro` | The animated dog on the error page (its poses are in the CSS, "Error page") |
| `src/styles/global.css` | All styles and the hero intro animation, colours at the top |
| `src/scripts/main.js` | Small script for every device: scroll reveals, nav, copy email |
| `src/scripts/motion.js` | GSAP and Lenis effects, loaded on desktop only |
| `astro.config.mjs` | Also writes the Early Hints headers for the fonts after each build |
| `worker.js` | Sends short links on bunnxr.com to the shortener, and shows the error page when they fail |
| `src/assets/me.jpg` | My photo in the nav (Astro makes small WebP copies of it at build time) |
| `public/` | Files served as they are (favicon) |

To change any text, edit `content.js`. Adding or removing cards there is fine; the sideways scroll works out its own length.

## Deploying

Pushing to `main` deploys it. The repo is connected to the `portfolio` worker in the Cloudflare dashboard with Workers Builds:

- build: `npm run build`
- deploy: `npx wrangler deploy`

Domains are set in the dashboard under Settings → Domains & Routes.

**Short links.** bunnxr.com is shared with my shortener. Cloudflare serves the site's own files directly. Any other path (like `bunnxr.com/00games`) goes to `worker.js`, which passes it to the `shortener` worker. If the shortener answers with a plain-text error, a browser gets the dog page (`404.astro`) instead, with the same status code:

- 404: not found, the dog sniffs around
- 410, or an "expired" message: link expired, the dog is asleep
- 403: link not valid, the dog tilts its head
- anything else: something broke, the dog has pulled out a cable

The texts for each are at the top of `worker.js`. The shortener's own pages (like the password page) and requests that aren't a browser opening a page are passed through unchanged.

**Caching.** Everything in `dist/` is served from Cloudflare's edge. Files in `/_astro/` have a hash in their name, so `public/_headers` caches them for a year. HTML is revalidated on every visit, so a new deploy shows up immediately.

## Keeping it fast

- The hero intro is plain CSS, so the page shows up as soon as the HTML arrives, without waiting for any JavaScript.
- Phones load about 1.5 KB of JS in total. GSAP and Lenis (about 50 KB) only load on desktop, after the page is idle.
- CSS is inlined into the HTML, so there's no extra request before the first paint.
- The two fonts at the top are preloaded, and sent as Early Hints if that's turned on for the zone (Speed → Settings → Content Optimization → Early Hints). Body text uses the system font.
- Fallback fonts are resized to match the web fonts (`@font-face ... fallback` in the CSS), so nothing jumps when they load. If a font changes, those numbers need recalculating from its metrics.

## Animations

- Hero (CSS): the name springs up letter by letter and the headline word by word. The diagram then plays out a deploy: git push, the pipeline runs build · test · image · ship, Kubernetes and AWS come up with a green ping, monitoring and the edge connect, and traffic starts flowing (`animateMotion` in the SVG). The timing of each piece is the `--at` value in `index.astro`.
- Anything with `data-reveal` or `data-split` comes in once when it scrolls into view (IntersectionObserver in `main.js`, animation in CSS). Text clears from a slight blur, cards land from a small tilt, headings swing up word by word, all on a soft spring (`--spring` in the CSS).
- The nav pill slides to the section you're reading.
- In "How it fits together" the line on the left fills as you scroll with a glowing dot on its end (CSS scroll-driven animation), and each layer lights up as it passes the middle.
- Desktop only (`motion.js`): "What I do" pins and scrolls sideways and the card in the middle brightens, Lenis smooths the mouse wheel, buttons follow the cursor a little, and cards tilt towards the cursor with a light on their border.
- Small hover details anywhere with a mouse: tags lift, arrows nudge forward, buttons press in when clicked.
- Reduced motion in the OS turns all of it off.
- If `main.js` fails to load, everything still shows up after 3 seconds.
