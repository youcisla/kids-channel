// Fetch YouTube search results page and extract videoRenderer + shorts lockups + initial data to raw file.
// Usage: node fetch_yt_search.mjs "<query>" <outfile-base> [sp]
import { writeFileSync } from 'node:fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const query = process.argv[2];
const outBase = process.argv[3] || 'search';
const sp = process.argv[4] || '';
const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';

function extractJson(html) {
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
          else if (c === '}') { depth--; if (depth === 0) return JSON.parse(html.slice(start, j + 1)); }
        }
      }
    }
  }
  return null;
}

function walk(obj, fn, seen = new Set()) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
  seen.add(obj);
  fn(obj);
  for (const k of Object.keys(obj)) walk(obj[k], fn, seen);
}

const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en&gl=US${sp ? `&sp=${sp}` : ''}`;
const res = await fetch(url, {
  headers: {
    'User-Agent': UA,
    'Accept-Language': 'en-US,en;q=0.9',
    'Cookie': 'CONSENT=YES+cb; SOCS=CAI',
  },
});
const html = await res.text();
const data = extractJson(html);
const items = [];
const shorts = [];
if (data) {
  walk(data, (o) => {
    if (o.videoRenderer) {
      const v = o.videoRenderer;
      const title = v.title?.runs?.map(r => r.text).join('') || v.title?.simpleText || '';
      const channel = v.ownerText?.runs?.[0]?.text || v.longBylineText?.runs?.[0]?.text || '';
      const channelId = v.ownerText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId || '';
      items.push({
        videoId: v.videoId,
        title,
        channel,
        channelId,
        publishedText: v.publishedTimeText?.simpleText || '',
        lengthText: v.lengthText?.simpleText || '',
        viewsText: v.viewCountText?.simpleText || '',
        viewsDetail: v.shortViewCountText?.simpleText || '',
        description: v.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map(r => r.text).join('') || v.descriptionSnippet?.runs?.map(r => r.text).join('') || '',
        isLive: !!v.thumbnailOverlays?.some(t => t.thumbnailOverlayTimeStatusRenderer?.style === 'LIVE'),
      });
    }
    if (o.shortsLockupViewModel) {
      const s = o.shortsLockupViewModel;
      const title = s.overlayMetadata?.primaryText?.content || '';
      const views = s.overlayMetadata?.secondaryText?.content || '';
      let videoId = s.entityId || s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId || '';
      if (!videoId && s.thumbnail?.sources?.[0]?.url) {
        const m = s.thumbnail.sources[0].url.match(/\/vi\/([^/]+)\//);
        if (m) videoId = m[1];
      }
      shorts.push({ videoId, title, views });
    }
  });
}
writeFileSync(`${rawDir}/${outBase}.json`, JSON.stringify({ query, url, status: res.status, htmlLength: html.length, parsed: !!data, items, shorts }, null, 2));
console.log(JSON.stringify({ query, sp, status: res.status, htmlLength: html.length, parsed: !!data, videos: items.length, shorts: shorts.length }));
for (const it of items.slice(0, 4)) console.log(` v ${it.videoId} | ${it.title.slice(0, 70)} | ${it.channel} | ${it.publishedText} | ${it.lengthText} | ${it.viewsText}`);
for (const s of shorts.slice(0, 3)) console.log(` s ${s.videoId} | ${String(s.title).slice(0, 70)} | ${s.views}`);
