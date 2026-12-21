// Fetch a web page, save raw text, print snippet matches around keywords.
// Usage: node fetch_page_snippets.mjs "<url>" <outName> "<kw1|kw2|...>" [maxMatches]
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const [url, outName, kwStr = '', maxStr = '8'] = process.argv.slice(2);
const dir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw/web';
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
const max = Number(maxStr);
try {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', 'Accept': 'text/html,application/xhtml+xml,application/json' }, redirect: 'follow' });
  const html = await r.text();
  writeFileSync(`${dir}/${outName}.html`, html);
  let text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '-').replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ');
  writeFileSync(`${dir}/${outName}.txt`, text);
  console.log(`URL=${url}\nstatus=${r.status} bytes=${html.length} final=${r.url}`);
  const kws = kwStr.split('|').filter(Boolean);
  let printed = 0;
  const seen = new Set();
  for (const kw of kws) {
    let idx = 0;
    while (printed < max) {
      const i = text.toLowerCase().indexOf(kw.toLowerCase(), idx);
      if (i < 0) break;
      const key = Math.round(i / 150);
      idx = i + kw.length;
      if (seen.has(key)) continue;
      seen.add(key);
      const snip = text.slice(Math.max(0, i - 160), i + 260).trim();
      console.log(`  [${kw}] …${snip}…`);
      printed++;
    }
  }
  if (!printed) console.log('  (no keyword matches)');
} catch (e) { console.log(`URL=${url}\nERROR ${e}`); }
