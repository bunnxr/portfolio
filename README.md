# bunnxr portfolio

A one-page portfolio built with **Astro + GSAP (ScrollTrigger) + Lenis**, deployed to **Cloudflare Workers** as static assets.

## Run it locally

You need Node.js (LTS).

```bash
npm install
npm run dev            # http://localhost:4321, reloads when you save a file
npm run dev -- --host  # also reachable from your phone on the LAN
```

Check the production build before deploying:

```bash
npm run build
npm run preview
```

## Edit content

Almost everything you'd change is in **`src/data/content.js`**: name, headline, the "What I do" cards, projects, stack layers, skills and contact links.

| File | What it is |
|---|---|
| `src/data/content.js` | All text and lists |
| `src/pages/index.astro` | Page structure and the hero network diagram (SVG) |
| `src/styles/global.css` | Colours, type and layout (tokens at the top) |
| `src/scripts/main.js` | Every animation (Lenis + GSAP) |
| `public/` | Static files served as-is (favicon, résumé) |

Things to fill in:

1. **`public/resume.pdf`**: export your LaTeX CV and drop it here. The Resume buttons link to it.
2. Add or remove cards in the `expertise` array (blue horizontal section) or the `projects` array (grid). The horizontal scroll adjusts its length automatically.

## Deploy to Cloudflare Workers

Deployed by Workers Builds: the GitHub repo is connected in the Cloudflare dashboard (Workers → Create → Import a repository) with build command `npm run build` and deploy command `npx wrangler deploy`, so every push to `main` goes live.

- **Domains** are managed in the dashboard (Workers → portfolio → Settings → Domains & Routes). `wrangler.jsonc` declares none, so a deploy never changes them.
- **Caching**: the files in `dist` are stored on Cloudflare's edge and served without running the Worker. `public/_headers` caches the hashed `/_astro/*` files for a year; HTML revalidates on every visit (cheap 304s), so a new deploy shows up at once.
- **Short links**: bunnxr.com is shared with the `shortener` Worker. A path that is not a file here (`bunnxr.com/00games`, `bunnxr.com/gta6.mp4`) runs `worker.js`, which hands it to the shortener through the `SHORTENER` service binding; if the shortener has nothing for it, the portfolio's 404 page is shown.

## How the motion works

- **Lenis** smooths the scroll and drives ScrollTrigger from GSAP's ticker, so both run on the same frame.
- **Hero**: name and headline rise out of masks letter by letter and word by word, then the network diagram draws its links and packets start flowing (native SVG `animateMotion`, so it costs almost nothing).
- **What I do** pins on screens 900px and wider and scrolls sideways. On smaller screens the cards stack.
- **Stack**: the spine draws with scroll, and each layer lights up as it crosses the middle of the screen.
- Buttons are magnetic and cards get a cursor spotlight, but only on a mouse or trackpad.
- Only `transform` and `opacity` are animated. With **reduced motion** turned on in the OS, smooth scroll and animations switch off and everything shows immediately.
- If the script fails to load, the page still shows all content after 2.5 s (fallback in `<head>`).
