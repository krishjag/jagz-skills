export function buildReport(results) {
  const broken = results.filter(r => !r.ok);
  const lines = broken.map(r => {
    const status = r.status === null ? 'connection error' : r.status;
    return `  ${r.file}:line ${r.line}  ${r.url}  [${status}]`;
  });
  lines.push(`\n${results.length} links checked, ${broken.length} broken`);
  return { output: lines.join('\n'), exitCode: broken.length > 0 ? 1 : 0 };
}
