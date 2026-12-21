// Classify each channel's last-15 RSS uploads as Short or long-form via /shorts/<id> redirect.
import { readFileSync, writeFileSync } from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const ch = JSON.parse(readFileSync(`${rawDir}/channels_v2.json`, 'utf8'));
const out = {};
for (const [name, rec] of Object.entries(ch)) {
  const ups = (rec.recentUploads || []).map(u => ({ ...u }));
  let shorts = 0, longs = 0, failed = 0;
  for (const u of ups) {
    try {
      const r = await fetch(`https://www.youtube.com/shorts/${u.videoId}?hl=en&gl=US`, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+cb; SOCS=CAI' } });
      if (r.status === 200) { u.isShort = true; shorts++; }
      else if (r.status === 303 || r.status === 302 || r.status === 301) { u.isShort = false; longs++; }
      else { u.isShort = null; failed++; }
    } catch { u.isShort = null; failed++; }
    await new Promise(r => setTimeout(r, 120));
  }
  // cadence: dates sorted ascending
  const dates = ups.map(u => new Date(u.published).getTime()).filter(Boolean).sort((a, b) => a - b);
  let cadence = null;
  if (dates.length >= 2) {
    const spanDays = (dates[dates.length - 1] - dates[0]) / 86400000;
    const gaps = []; for (let i = 1; i < dates.length; i++) gaps.push((dates[i] - dates[i - 1]) / 86400000);
    gaps.sort((a, b) => a - b);
    cadence = { spanDays: +spanDays.toFixed(1), uploadsPerWeek: +(((dates.length - 1) / spanDays) * 7).toFixed(2), medianGapDays: +gaps[Math.floor(gaps.length / 2)].toFixed(2), maxGapDays: +gaps[gaps.length - 1].toFixed(1), minGapDays: +gaps[0].toFixed(2) };
  }
  out[name] = { name, channelId: rec.channelId, subsVideosLabel: rec.subsVideosLabel, last15: { shorts, longs, failed }, cadence, uploads: ups.map(u => ({ videoId: u.videoId, title: u.title, published: u.published, views: u.views, isShort: u.isShort })) };
  console.log(`${name} | shorts=${shorts} longs=${longs} failed=${failed} | ${cadence ? `span=${cadence.spanDays}d rate=${cadence.uploadsPerWeek}/wk medianGap=${cadence.medianGapDays}d` : 'n/a'}`);
}
writeFileSync(`${rawDir}/channel_uploads_classified.json`, JSON.stringify(out, null, 2));
