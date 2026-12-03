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
| `src/styles/global.css` | All styles, colours at the top |
| `src/scripts/main.js` | Smooth scroll and animations |
| `worker.js` | Sends short links on bunnxr.com to the shortener |
| `public/` | Files served as they are (favicon, resume) |

To change any text, edit `content.js`. Adding or removing cards there is fine; the sideways scroll works out its own length.

The resume buttons point to `public/resume.pdf`.

## Deploying

Pushing to `main` deploys it. The repo is connected to the `portfolio` worker in the Cloudflare dashboard with Workers Builds:

- build: `npm run build`
- deploy: `npx wrangler deploy`

Domains are set in the dashboard under Settings → Domains & Routes.

**Short links.** bunnxr.com is shared with my shortener. Cloudflare serves the site's own files directly. Any other path (like `bunnxr.com/00games`) goes to `worker.js`, which passes it to the `shortener` worker. If the shortener doesn't know it, the 404 page is shown.

**Caching.** Everything in `dist/` is served from Cloudflare's edge. Files in `/_astro/` have a hash in their name, so `public/_headers` caches them for a year. HTML is revalidated on every visit, so a new deploy shows up immediately.

## Animations

- Lenis does the smooth scrolling and runs on GSAP's ticker, so it stays in sync with ScrollTrigger.
- The hero name slides up letter by letter, then the diagram draws its lines and the dots start moving along them (`animateMotion` in the SVG).
- "What I do" pins on screens 900px and up and scrolls sideways. Smaller screens get a normal grid.
- In "How it fits together" the line on the left fills in as you scroll and each layer lights up as it passes the middle.
- Buttons follow the cursor a little and the blue cards have a light that follows it, mouse only.
- Reduced motion in the OS turns all of it off.
- If `main.js` fails to load, the hero still shows up after 2.5 seconds.
