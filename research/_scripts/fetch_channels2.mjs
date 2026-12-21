// Fetch channel metadata (resolved IDs) + RSS feeds. Saves _raw/channels_v2.json
import { writeFileSync } from 'node:fs';
import { extractJson, walk, fetchText } from './yt_util.mjs';

const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const channels = [
  ['SciShow Kids', 'UCRFIPG2u1DxKLNuE3y2SjHA'],
  ['Peekaboo Kidz', 'UCxlJ45KjG4XVcQ_hd8j227A'],
  ['Smile and Learn - English', 'UCxoDMG0tvaYO5Xobvtqw5nw'],
  ['Happy Learning English', 'UC8eJxPzmvTb12v7LlZUJcLQ'],
  ['Homeschool Pop', 'UCfPyVJEBD7Di1YYjTdS2v8g'],
  ['Learn Bright', 'UCKCsVSA5THlkHbnkZTPm6-g'],
  ['Crash Course Kids', 'UCONtPx56PSebXJOxbFv-2jQ'],
  ['Netflix Jr.', 'UCAJnyTWJPpKXuwgWQDdNWrQ'],
  ['Numberblocks', 'UCPlwvN0w4qFSP1FllALB92w'],
  ['Alphablocks', 'UC_qs3c0ehDvZkbiEbOj6Drg'],
  ['Octonauts', 'UCXLLQkbYE-G9jYrra7R4Qsw'],
  ['Wild Kratts', 'UCxEmDFo1yUbbxjEb9RjitVA'],
  ['Kurzgesagt - In a Nutshell', 'UCsXVk37bltHxD1rDPwtNM8Q'],
  ['Mystery Science (Mystery Doug)', 'UCPRCRM3JKm3sw55lB_427qg'],
  ["It's AumSum Time", 'UCobgOt3poNKlml3Y5TnVU8Q'],
  ['Brain Candy TV', 'UCC-o1DSa6pJjLqlmr9s3w8A'],
  ['TED-Ed', 'UCsooa4yRKGN_zEE8iknghZA'],
  ['Free School', 'UCebMFnw6WxozGmqGekJHOJg'],
  ['Learning Junction', 'UCkuJJrqFRjR_8VD_fpX7L6g'],
  ['Kiddopedia', 'UCFU1IubzLAHnoPA8uRt-SMA'],
  ['Woohoo Storytime', 'UCOqnAEejGqVwzTBOVz9DhZA'],
  ['Kids Academy', 'UCqb89GqploCXgz4lsdR-_ww'],
];

function parseRss(xml) {
  const entries = [];
  const re = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const e = m[1];
    const g = (r) => { const x = e.match(r); return x ? x[1] : ''; };
    entries.push({
      videoId: g(/<yt:videoId>([^<]+)<\/yt:videoId>/),
      title: g(/<title>([^<]*)<\/title>/).replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
      published: g(/<published>([^<]+)<\/published>/),
      views: g(/<media:statistics views="(\d+)"/),
      link: g(/<link rel="alternate" href="([^"]+)"/),
    });
  }
  return entries;
}

const out = {};
for (const [name, id] of channels) {
  const rec = { name, channelId: id, url: `https://www.youtube.com/channel/${id}` };
  try {
    const { status, text } = await fetchText(`https://www.youtube.com/channel/${id}?hl=en&gl=US`);
    rec.pageStatus = status;
    const data = extractJson(text);
    const ph = data?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
    rec.title = data?.header?.pageHeaderRenderer?.pageTitle || data?.metadata?.channelMetadataRenderer?.title || '';
    rec.handle = (ph?.metadata?.contentMetadataViewModel?.metadataRows || []).flatMap(r => (r.metadataParts || []).map(p => p.text?.content)).find(x => x && x.startsWith('@')) || '';
    const labels = [];
    walk(data?.header || {}, (o) => { if (o.accessibilityLabel && /subscriber/i.test(o.accessibilityLabel)) labels.push(o.accessibilityLabel); });
    rec.subsVideosLabel = labels[0] || '';
    rec.description = (data?.metadata?.channelMetadataRenderer?.description || '').replace(/\s+/g, ' ').slice(0, 400);
    rec.keywords = (data?.metadata?.channelMetadataRenderer?.keywords || '').slice(0, 200);
    rec.isFamilySafe = data?.metadata?.channelMetadataRenderer?.isFamilySafe;
    const tabs = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.map(t => t.tabRenderer?.title).filter(Boolean) || [];
    rec.tabs = tabs;
    rec.hasShortsTab = tabs.includes('Shorts');
    // rss
    const rss = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, false);
    rec.rssStatus = rss.status;
    rec.recentUploads = parseRss(rss.text);
  } catch (e) { rec.error = String(e); }
  out[name] = rec;
  const up = rec.recentUploads || [];
  const span = up.length ? `${up[up.length - 1].published.slice(0, 10)}..${up[0].published.slice(0, 10)}` : '-';
  console.log(`${name} | ${rec.handle} | ${rec.subsVideosLabel} | tabs=${(rec.tabs || []).join(',')} | rss=${up.length} ${span}`);
  await new Promise(r => setTimeout(r, 500));
}
writeFileSync(`${rawDir}/channels_v2.json`, JSON.stringify(out, null, 2));
