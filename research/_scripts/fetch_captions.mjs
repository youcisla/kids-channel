// Fetch opening captions (first 30s) for selected videos. Saves _raw/captions/<id>.json, prints compact summary.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const dir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw/captions';
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
const ids = process.argv.slice(2);

async function getCues(id) {
  const r = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en&gl=US`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+cb; SOCS=CAI' } });
  const html = await r.text();
  const m = html.match(/ytInitialPlayerResponse\s*=\s*(\{.+?\});\s*(?:var\s|const\s|<\/script>)/s);
  if (!m) return { error: 'no playerResponse' };
  let pr; try { pr = JSON.parse(m[1]); } catch { return { error: 'parse' }; }
  const tracks = pr?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
  if (!tracks.length) return { error: 'no tracks' };
  const en = tracks.find(t => t.languageCode === 'en' && !t.kind) || tracks.find(t => t.languageCode === 'en') || tracks[0];
  let xml = '';
  for (const suffix of ['&fmt=json3', '']) {
    const cr = await fetch(en.baseUrl + suffix, { headers: { 'User-Agent': UA } });
    const t = await cr.text();
    if (t && t.length > 20) { xml = t; break; }
  }
  if (!xml) return { error: 'empty caption body' };
  const cues = [];
  try {
    const j = JSON.parse(xml);
    for (const ev of j.events || []) {
      if (!ev.segs) continue;
      cues.push({ t: (ev.tStartMs || 0) / 1000, d: (ev.dDurationMs || 0) / 1000, text: ev.segs.map(s => s.utf8 || '').join('').replace(/\n/g, ' ').trim() });
    }
  } catch {
    const re = /<text start="([\d.]+)" dur="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g;
    let x; while ((x = re.exec(xml))) cues.push({ t: Number(x[1]), d: Number(x[2]), text: x[3].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]+>/g, '') });
  }
  return { auto: en.kind === 'asr', lang: en.languageCode, cues };
}

for (const id of ids) {
  try {
    const res = await getCues(id);
    writeFileSync(`${dir}/${id}.json`, JSON.stringify({ id, ...res }, null, 2));
    if (res.error) { console.log(`${id}: ERROR ${res.error}`); continue; }
    const txt = (a, b) => res.cues.filter(c => c.t >= a && c.t < b).map(c => c.text).join(' ').replace(/\s+/g, ' ').trim();
    const first15 = txt(0, 15), first30 = txt(0, 30);
    const wc = (s) => s.split(/\s+/).filter(Boolean).length;
    console.log(`${id} [${res.auto ? 'ASR' : 'manual'}] cues=${res.cues.length} words15=${wc(first15)} words30=${wc(first30)}`);
    console.log(`   0-30s: ${first30.slice(0, 330)}`);
  } catch (e) { console.log(`${id}: EXC ${e}`); }
  await new Promise(r => setTimeout(r, 600));
}
