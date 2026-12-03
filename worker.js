// bunnxr.com is shared with my link shortener.
//
// Cloudflare serves the site's files (pages, CSS, JS, fonts) directly, so this
// only runs for paths that aren't a file, like bunnxr.com/00games. Those go to
// the shortener. If it doesn't know the path either, show the 404 page.
export default {
  async fetch(request, env) {
    const shortLink = await env.SHORTENER.fetch(request);
    if (shortLink.status !== 404) return shortLink;

    const notFound = await env.ASSETS.fetch(new URL('/404', request.url));
    const body = request.method === 'HEAD' ? null : notFound.body;
    return new Response(body, { status: 404, headers: notFound.headers });
  },
};
