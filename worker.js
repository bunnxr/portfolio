// bunnxr.com is shared with my link shortener.
//
// Cloudflare serves the site's files (pages, CSS, JS, fonts) directly, so this
// only runs for paths that aren't a file, like bunnxr.com/00games. Those go to
// the shortener (which hands file links on to r2-files). If that answers with
// a plain-text error, a browser gets the dog page (404.astro) instead, with
// the right message for what went wrong.

// What the page says for each kind of error. `kind` also picks the dog's pose.
const PAGES = {
  lost: {
    kind: 'lost',
    title: 'Not found',
    heading: 'Nothing to fetch here.',
    message: 'The dog sniffed everywhere, but there’s nothing at this address. The link may be mistyped, or it was removed.',
  },
  expired: {
    kind: 'expired',
    title: 'Link expired',
    heading: 'This link has expired.',
    message: 'It was only meant to last a while, and its time is up. Ask whoever sent it for a fresh one.',
  },
  invalid: {
    kind: 'invalid',
    title: 'Link not valid',
    heading: 'This link isn’t valid.',
    message: 'It may have been changed or cut short. Ask whoever sent it for a new one.',
  },
  broken: {
    kind: 'broken',
    title: 'Something broke',
    heading: 'Something broke on my end.',
    message: 'The dog pulled out a cable. Try again in a minute.',
  },
};

function pageFor(status, text) {
  if (status === 404) return PAGES.lost;
  if (status === 410 || /expired/i.test(text)) return PAGES.expired;
  if (status === 403) return PAGES.invalid;
  return PAGES.broken;
}

// The shortener's own pages (like the password page for a protected link)
// and anything that isn't a browser opening a page are passed on as they are.
function shouldReplace(request, response) {
  if (response.status < 400) return false;
  if (!(request.headers.get('accept') || '').includes('text/html')) return false;
  const type = response.headers.get('content-type') || '';
  return !type.includes('html') && !type.includes('json');
}

async function errorPage(request, env, status, page) {
  const asset = await env.ASSETS.fetch(new URL('/404', request.url));
  const set = (text) => ({ element: (el) => el.setInnerContent(text) });

  const html = new HTMLRewriter()
    .on('body', { element: (el) => el.setAttribute('data-kind', page.kind) })
    .on('title', set(`${page.title} · bunnxr`))
    .on('[data-code]', set(`${status} · ${page.title}`))
    .on('[data-heading]', set(page.heading))
    .on('[data-message]', set(page.message))
    .transform(asset);

  return new Response(request.method === 'HEAD' ? null : html.body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    },
  });
}

export default {
  async fetch(request, env) {
    const response = await env.SHORTENER.fetch(request);
    if (!shouldReplace(request, response)) return response;

    const text = await response.text();
    return errorPage(request, env, response.status, pageFor(response.status, text));
  },
};
