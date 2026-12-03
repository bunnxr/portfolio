import { defineConfig } from 'astro/config';

// Static build: `npm run build` writes plain HTML/CSS/JS to ./dist
export default defineConfig({
  site: 'https://bunnxr.com',
  output: 'static',
  build: { inlineStylesheets: 'auto' },
  server: { port: 4321 },
});
