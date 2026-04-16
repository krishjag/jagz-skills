// ACCEPTED_LIMITATION: redirects (3xx) are reported as broken — HEAD requests
// do not follow redirects. Concurrency is unbounded (Promise.all).
export async function checkLinks(links, fetch) {
  return Promise.all(links.map(async (link) => {
    try {
      const { status } = await fetch(link.url);
      return { ...link, ok: status >= 200 && status < 300, status };
    } catch {
      return { ...link, ok: false, status: null };
    }
  }));
}
