// Resolve channel candidates via YouTube channel-filtered search.
import { extractJson, walk, fetchText } from './yt_util.mjs';
const names = process.argv.slice(2);
for (const q of names) {
  const { status, text } = await fetchText(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAg%253D%253D&hl=en&gl=US`);
  const data = extractJson(text);
  const cands = [];
  if (data) walk(data, (o) => {
    if (o.channelRenderer) {
      const c = o.channelRenderer;
      cands.push({
        channelId: c.channelId,
        title: c.title?.simpleText || c.title?.runs?.map(r => r.text).join('') || '',
        handle: c.subscriberCountText?.simpleText || '',
        subs: c.videoCountText?.simpleText || '',
        desc: (c.descriptionSnippet?.runs?.map(r => r.text).join('') || '').slice(0, 60),
      });
    }
  });
  console.log(`Q="${q}" status=${status} n=${cands.length}`);
  for (const c of cands.slice(0, 4)) console.log(`  ${c.channelId} | ${c.title} | ${c.handle} | ${c.subs} | ${c.desc}`);
  await new Promise(r => setTimeout(r, 500));
}
