// Fetch YouTube autocomplete suggestions for seed queries; save raw JSON and print compact summary.
import { writeFileSync } from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const seeds = [
  'how do airplanes fly for kids',
  'airplane for kids',
  'why do planes fly',
  'four forces of flight',
  'how do rockets work',
  'why is the sky blue',
  'dinosaur facts for kids',
  'space for kids',
  'how do trains work',
  'why do boats float',
];
const out = {};
for (const seed of seeds) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&q=${encodeURIComponent(seed)}`;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    const txt = await r.text();
    let arr = [];
    try { arr = JSON.parse(txt)[1] || []; } catch {}
    out[seed] = { status: r.status, suggestions: arr };
  } catch (e) {
    out[seed] = { status: 0, error: String(e), suggestions: [] };
  }
  await new Promise(r => setTimeout(r, 350));
}
writeFileSync(`${rawDir}/autocomplete.json`, JSON.stringify(out, null, 2));
for (const [k, v] of Object.entries(out)) {
  console.log(`${k} [${v.status}] (${v.suggestions.length}): ${v.suggestions.slice(0, 10).join(' | ')}`);
}
