import { defineConfig } from 'astro/config';
import { readdir, appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// After a build, tell Cloudflare which fonts the homepage needs, so it can send
// them as Early Hints (a 103 response) before the HTML itself is ready.
// Font file names change every build, so this is generated rather than written
// by hand in public/_headers.
const earlyHints = {
  name: 'early-hints',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const files = await readdir(new URL('_astro/', dir));
      const fonts = files.filter((file) => /^(roboto-mono|space-grotesk)-latin-wght-normal\..+\.woff2$/.test(file));
      const links = fonts.map((font) => `  Link: </_astro/${font}>; rel=preload; as=font; type=font/woff2; crossorigin`);
      await appendFile(fileURLToPath(new URL('_headers', dir)), `\n/\n${links.join('\n')}\n`);
    },
  },
};

export default defineConfig({
  site: 'https://bunnxr.com',
  output: 'static',
  // one page, so put the CSS straight into the HTML instead of a separate file
  build: { inlineStylesheets: 'always' },
  integrations: [earlyHints],
  server: { port: 4321 },
});
