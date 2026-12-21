// Fetch YouTube channel pages (subscriber/video counts, channelId) + RSS feed (last 15 uploads).
// Usage: node fetch_channels.mjs
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const chDir = `${rawDir}/channels`;
if (!existsSync(chDir)) mkdirSync(chDir, { recursive: true });

const channels = [
  { name: 'SciShow Kids', handle: '@SciShowKids' },
  { name: 'Peekaboo Kidz', handle: '@PeekabooKidz' },
  { name: 'Learny Bird', handle: null, search: 'Learny Bird' },
  { name: 'Smile and Learn', handle: '@SmileandLearn' },
  { name: 'Happy Learning English', handle: '@HappyLearningEnglish' },
  { name: 'Homeschool Pop', handle: '@HomeschoolPop' },
  { name: 'Learn Bright', handle: '@LearnBright' },
  { name: 'Crash Course Kids', handle: '@crashcoursekids' },
  { name: 'StoryBots', handle: '@StoryBots' },
  { name: 'Numberblocks', handle: '@numberblocks' },
  { name: 'Alphablocks', handle: '@Alphablocks' },
  { name: 'Octonauts', handle: '@Octonauts' },
  { name: 'Wild Kratts', handle: '@WildKratts' },
  { name: 'Kurzgesagt', handle: '@kurzgesagt' },
  { name: 'Mystery Doug', handle: '@MysteryDoug' },
  { name: "It's AumSum Time", handle: '@aumsume' },
  { name: 'Brain Candy TV', handle: '@BrainCandyTV' },
  { name: 'TED-Ed', handle: '@TEDEd' },
  { name: 'Free School', handle: '@FreeSchool' },
  { name: 'Kids Academy', handle: '@KidsAcademy' },
  { name: 'Learning Junction', handle: '@learningjunction' },
  { name: 'Kiddopedia', handle: '@Kiddopedia' },
  { name: 'Woohoo Storytime', handle: null, search: 'Woohoo Storytime' },
];

function parseChannelHtml(html) {
  const grab = (re) => { const m = html.match(re); return m ? m[1] : ''; };
  const extId = grab(/"externalId":"(UC[\w-]+)"/);
  const title = grab(/<meta property="og:title" content="([^"]*)"/) || grab(/"channelMetadataRenderer":\{"title":"([^"]*)"/);
  const desc = grab(/<meta property="og:description" content="([^"]*)"/);
  const subsM = html.match(/"content":"([\d.,]+[KMB]? subscribers)"/) || html.match(/([\d.,]+[KMB]?) subscribers/);
  const vidsM = html.match(/"content":"([\d.,]+[KMB]? videos)"/) || html.match(/([\d.,]+[KMB]?) videos/);
  const handle = grab(/"canonicalBaseUrl":"(@[^"]+)"/) || grab(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/(@[^"]+)"/);
  const joined = grab(/"joinedDateText":\{"content":"Joined ([^"]+)"/);
  const views = grab(/"viewCountText":\{"content":"([^"]+)"/);
  return { title: decodeHtml(title), desc: decodeHtml(desc).slice(0, 500), subscriberText: subsM ? subsM[1] : '', videoCountText: vidsM ? vidsM[1] : '', joined, totalViewsText: views, handle };
}
function decodeHtml(s) {
  return (s || '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
async function fetchText(url, cookie = true) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', ...(cookie ? { Cookie: 'CONSENT=YES+cb; SOCS=CAI' } : {}) } });
  return { status: r.status, text: await r.text() };
}
function parseRss(xml) {
  const entries = [];
  const re = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const e = m[1];
    const g = (r) => { const x = e.match(r); return x ? x[1] : ''; };
    entries.push({
      videoId: g(/<yt:videoId>([^<]+)<\/yt:videoId>/),
      title: decodeHtml(g(/<title>([^<]*)<\/title>/)),
      published: g(/<published>([^<]+)<\/published>/),
      updated: g(/<updated>([^<]+)<\/updated>/),
      views: g(/<media:statistics views="(\d+)"/),
      link: g(/<link rel="alternate" href="([^"]+)"/),
      channelId: g(/<yt:channelId>([^<]+)<\/yt:channelId>/),
    });
  }
  return entries;
}
async function searchChannelId(query) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAg%253D%253D&hl=en&gl=US`;
  const { text } = await fetchText(url);
  const out = [];
  const re = /"channelRenderer":\{"channelId":"(UC[\w-]+)".{0,2500}?"title":\{"simpleText":"([^"]+)"/g;
  let m;
  while ((m = re.exec(text)) && out.length < 3) out.push({ channelId: m[1], title: m[2] });
  return out;
}

const results = {};
for (const ch of channels) {
  const rec = { name: ch.name, fetchedAt: new Date().toISOString() };
  try {
    let channelId = '';
    let html = '';
    if (ch.handle) {
      const r = await fetchText(`https://www.youtube.com/${ch.handle}?hl=en&gl=US`);
      rec.pageStatus = r.status;
      html = r.text;
      channelId = (html.match(/"externalId":"(UC[\w-]+)"/) || [])[1] || '';
    }
    if (!channelId && ch.search) {
      const cands = await searchChannelId(ch.search);
      rec.searchCandidates = cands;
      if (cands[0]) {
        channelId = cands[0].channelId;
        const r = await fetchText(`https://www.youtube.com/channel/${channelId}?hl=en&gl=US`);
        rec.pageStatus = r.status;
        html = r.text;
      }
    }
    if (channelId && html) {
      rec.channelId = channelId;
      rec.channelUrl = `https://www.youtube.com/channel/${channelId}`;
      Object.assign(rec, parseChannelHtml(html));
      // RSS
      const rss = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, false);
      rec.rssStatus = rss.status;
      const entries = parseRss(rss.text);
      rec.rssCount = entries.length;
      rec.recentUploads = entries;
      if (entries.length) {
        rec.latestUpload = entries[0].published;
        rec.oldestInRss = entries[entries.length - 1].published;
      }
      writeFileSync(`${chDir}/${channelId}.html`, html.slice(0, 400000));
    }
  } catch (e) {
    rec.error = String(e);
  }
  results[ch.name] = rec;
  console.log(`${ch.name} -> ${rec.channelId || 'NOT FOUND'} | ${rec.title || ''} | ${rec.subscriberText || rec.subscribers || ''} | ${rec.videoCountText || ''} | rss=${rec.rssCount ?? '-'} | latest=${rec.latestUpload || '-'}`);
  await new Promise(r => setTimeout(r, 600));
}
writeFileSync(`${rawDir}/channels.json`, JSON.stringify(results, null, 2));
