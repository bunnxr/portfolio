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

1. **`public/resume.pdf`**: export your LaTeX CV and drop it here. The Résumé buttons link to it.
2. Add or remove cards in the `expertise` array (blue horizontal section) or the `projects` array (grid). The horizontal scroll adjusts its length automatically.

## Deploy to Cloudflare Workers

```bash
npx wrangler login   # once
npm run deploy       # builds, then uploads ./dist
```

To serve it on bunnxr.com, uncomment the `routes` line in `wrangler.jsonc` (or add a custom domain in the dashboard under Workers → portfolio → Settings → Domains). Static asset requests are free and don't count against Worker limits.

You can also connect the GitHub repo in the Cloudflare dashboard (Workers → Create → Import a repository) with build command `npm run build` and deploy command `npx wrangler deploy`, so every push goes live automatically.

## How the motion works

- **Lenis** smooths the scroll and drives ScrollTrigger from GSAP's ticker, so both run on the same frame.
- **Hero**: name and headline rise out of masks letter by letter and word by word, then the network diagram draws its links and packets start flowing (native SVG `animateMotion`, so it costs almost nothing).
- **What I do** pins on screens 900px and wider and scrolls sideways. On smaller screens the cards stack.
- **Stack**: the spine draws with scroll, and each layer lights up as it crosses the middle of the screen.
- **Marquee** speeds up with scroll velocity and flips direction when you scroll up.
- Buttons are magnetic and cards get a cursor spotlight, but only on a mouse or trackpad.
- Only `transform` and `opacity` are animated. With **reduced motion** turned on in the OS, smooth scroll and animations switch off and everything shows immediately.
- If the script fails to load, the page still shows all content after 2.5 s (fallback in `<head>`).
