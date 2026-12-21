// Collect unique videoIds from saved search JSON files, fetch each watch page, extract microformat/player details.
// Usage: node fetch_videos_batch.mjs [maxCount] [prefixFilter]
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const vidDir = `${rawDir}/videos`;
if (!existsSync(vidDir)) mkdirSync(vidDir, { recursive: true });
const maxCount = Number(process.argv[2] || 999);
const prefix = process.argv[3] || '';
const skipShort = process.argv[4] !== 'includelongs';

const idSet = new Set();
for (const f of readdirSync(rawDir).filter(f => f.startsWith('q') && f.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(`${rawDir}/${f}`, 'utf8'));
  for (const it of d.items || []) if (it.videoId) idSet.add(it.videoId);
}
const ids = [...idSet].filter(id => !prefix || id.startsWith(prefix));
let done = 0;
for (const id of ids) {
  if (done >= maxCount) break;
  const outPath = `${vidDir}/${id}.json`;
  if (existsSync(outPath)) { const ex = JSON.parse(readFileSync(outPath, 'utf8')); if (ex && ex.ok) continue; }
  try {
    const r = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en&gl=US`, {
      headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', 'Cookie': 'CONSENT=YES+cb; SOCS=CAI' },
    });
    const html = await r.text();
    const getPlayer = () => {
      const m = html.match(/ytInitialPlayerResponse\s*=\s*(\{.+?\});\s*(?:var\s|const\s|<\/script>)/s);
      if (!m) return null;
      try { return JSON.parse(m[1]); } catch { return null; }
    };
    const pr = getPlayer();
    const vd = pr?.videoDetails || {};
    const mf = pr?.microformat?.playerMicroformatRenderer || {};
    const out = {
      ok: !!(vd.videoId),
      videoId: id,
      status: r.status,
      title: vd.title || '',
      channel: vd.author || '',
      channelId: vd.channelId || '',
      lengthSeconds: vd.lengthSeconds ? Number(vd.lengthSeconds) : null,
      viewCount: vd.viewCount ? Number(vd.viewCount) : null,
      publishDate: mf.publishDate || '',
      uploadDate: mf.uploadDate || '',
      category: mf.category || '',
      isFamilySafe: mf.isFamilySafe,
      keywords: (vd.keywords || []).slice(0, 25),
      description: (vd.shortDescription || '').slice(0, 400),
      playabilityStatus: pr?.playabilityStatus?.status || '',
    };
    writeFileSync(outPath, JSON.stringify(out, null, 2));
    done++;
  } catch (e) {
    writeFileSync(outPath, JSON.stringify({ ok: false, videoId: id, error: String(e) }, null, 2));
  }
  await new Promise(r => setTimeout(r, 700));
}
console.log(`fetched ${done} of ${ids.length} ids`);
