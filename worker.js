// Runs only when a request matches no file in ./dist: pages, CSS, JS and fonts are served
// straight from Cloudflare's asset store without starting this script.
// Everything else on bunnxr.com is a short link or a file link, so it goes to the shortener
// Worker (which hands file names on to r2-files). If nothing claims it, show our 404 page.
export default {
  async fetch(request, env) {
    if (env.SHORTENER) {
      const res = await env.SHORTENER.fetch(request);
      if (res.status !== 404) return res;
    }
    const page = await env.ASSETS.fetch(new URL('/404', request.url));
    return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers: page.headers });
  },
};
