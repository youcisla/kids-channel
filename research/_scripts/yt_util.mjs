// Shared helper: extract ytInitialData JSON and traverse.
export const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

export function extractJson(html) {
  const markers = ['var ytInitialData = ', 'ytInitialData = '];
  for (const m of markers) {
    const i = html.indexOf(m);
    if (i >= 0) {
      let start = i + m.length;
      while (start < html.length && html[start] !== '{') start++;
      let depth = 0, inStr = false, esc = false;
      for (let j = start; j < html.length; j++) {
        const c = html[j];
        if (inStr) {
          if (esc) esc = false;
          else if (c === '\\') esc = true;
          else if (c === '"') inStr = false;
        } else {
          if (c === '"') inStr = true;
          else if (c === '{') depth++;
          else if (c === '}') { depth--; if (depth === 0) { try { return JSON.parse(html.slice(start, j + 1)); } catch { return null; } } }
        }
      }
    }
  }
  return null;
}

export function walk(obj, fn, seen = new Set()) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
  seen.add(obj);
  fn(obj);
  for (const k of Object.keys(obj)) walk(obj[k], fn, seen);
}

export async function fetchText(url, cookie = true) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', ...(cookie ? { Cookie: 'CONSENT=YES+cb; SOCS=CAI' } : {}) } });
  return { status: r.status, text: await r.text() };
}
