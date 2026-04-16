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
