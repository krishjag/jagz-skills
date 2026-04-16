// ACCEPTED_LIMITATION: links inside fenced code blocks are extracted and checked.
const LINK_RE = /\[(?:[^\]]*)\]\((https?:\/\/[^)]+)\)/g;

export function extractLinks(text) {
  const links = [];
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    let m;
    LINK_RE.lastIndex = 0;
    while ((m = LINK_RE.exec(line)) !== null) {
      links.push({ url: m[1], line: i + 1 });
    }
  });
  return links;
}
