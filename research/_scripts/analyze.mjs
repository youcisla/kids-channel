// Build topic_videos analysis from raw search JSON + watch page details.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const rawDir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const NOW = new Date();
const vidDir = `${rawDir}/videos`;
const details = {};
for (const f of readdirSync(vidDir)) {
  const d = JSON.parse(readFileSync(`${vidDir}/${f}`, 'utf8'));
  if (d.ok) details[d.videoId] = d;
}
function parseCount(txt) {
  // "1,782,583 views" / "No views" / "1.2K views"
  if (!txt) return null;
  const m = txt.replace(/,/g, '').match(/([\d.]+)\s*([KMB]?)/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const mult = { '': 1, k: 1e3, m: 1e6, b: 1e9 }[(m[2] || '').toLowerCase()];
  return Math.round(n * mult);
}
function parseDur(txt) {
  if (!txt) return null;
  const parts = txt.split(':').map(Number);
  if (parts.some(isNaN)) return null;
  return parts.reduce((a, b) => a * 60 + b, 0);
}
function fmtDur(s) { if (s == null) return ''; const m = Math.floor(s / 60), ss = s % 60; return `${m}:${String(ss).padStart(2, '0')}`; }

const files = readdirSync(rawDir).filter(f => /^q[y]?_.*\.json$/.test(f)).sort();
const rows = [];
const byQuery = {};
for (const f of files) {
  const d = JSON.parse(readFileSync(`${rawDir}/${f}`, 'utf8'));
  const filter = f.startsWith('qy_') ? 'this_year' : 'relevance';
  const q = d.query;
  const seen = new Set();
  for (const it of d.items || []) {
    if (seen.has(it.videoId)) continue; seen.add(it.videoId);
    const det = details[it.videoId];
    const published = det?.publishDate ? new Date(det.publishDate) : null;
    const views = det?.viewCount ?? parseCount(it.viewsText);
    const durSec = det?.lengthSeconds ?? parseDur(it.lengthText);
    const ageDays = published ? (NOW - published) / 86400000 : null;
    const viewsPerDay = (ageDays && ageDays > 0.05 && views != null) ? views / ageDays : (views != null && ageDays != null ? views / 0.05 : null);
    const row = {
      query: q, filter, title: det?.title || it.title, channel: det?.channel || it.channel,
      channelId: det?.channelId || it.channelId || '', url: `https://www.youtube.com/watch?v=${it.videoId}`, videoId: it.videoId,
      published: det?.publishDate || '', publishedText: it.publishedText, views, duration: fmtDur(durSec), durationSeconds: durSec,
      ageDays: ageDays != null ? +ageDays.toFixed(1) : null, viewsPerDay: viewsPerDay != null ? +viewsPerDay.toFixed(1) : null,
      withinYear: ageDays != null ? ageDays <= 366 : false,
      isShort: durSec != null ? durSec <= 65 : false,
      meta: { viewsText: it.viewsText, lengthText: it.lengthText, isFamilySafe: det?.isFamilySafe, category: det?.category, keywords: det?.keywords || [] },
    };
    rows.push(row);
    (byQuery[`${filter}::${q}`] ||= []).push(row);
  }
}
writeFileSync(`${rawDir}/analysis_rows.json`, JSON.stringify({ generatedAt: NOW.toISOString(), rows }, null, 2));

const uniq = new Map(); for (const r of rows) if (!uniq.has(r.videoId)) uniq.set(r.videoId, r);
const all = [...uniq.values()];
function stats(arr) {
  const n = arr.length; if (!n) return null;
  const v = arr.map(r => r.views).filter(x => x != null).sort((a, b) => a - b);
  const med = (a) => a.length ? a[Math.floor(a.length / 2)] : null;
  return { n, medianViews: med(v), medianDurationSec: med(arr.map(r => r.durationSeconds).filter(x => x != null).sort((a, b) => a - b)) };
}
const summary = { totalUniqueVideos: all.length, collectedAt: NOW.toISOString() };
// duration buckets
const buckets = [[0, 65, '<=65s (Short-length)'], [66, 240, '66-240s (1-4 min)'], [241, 480, '241-480s (4-8 min)'], [481, 600, '481-600s (8-10 min)'], [601, 1e9, '>600s (>10 min)']];
summary.durationBuckets = buckets.map(([a, b, label]) => {
  const arr = all.filter(r => r.durationSeconds != null && r.durationSeconds >= a && r.durationSeconds <= b);
  const vpd = arr.map(r => r.viewsPerDay).filter(x => x != null).sort((x, y) => x - y);
  return { label, count: arr.length, share: +(arr.length / all.length).toFixed(2), medianViewsPerDay: vpd.length ? +vpd[Math.floor(vpd.length / 2)].toFixed(1) : null, medianViews: stats(arr)?.medianViews };
});
// this-year rows aggregate
const ty = [...new Map(rows.filter(r => r.filter === 'this_year' && r.withinYear).map(r => [r.videoId, r])).values()];
summary.thisYear = { uniqueVideos: ty.length, under1kViews: ty.filter(r => r.views != null && r.views < 1000).length, under10kViews: ty.filter(r => r.views != null && r.views < 10000).length, over100kViews: ty.filter(r => r.views != null && r.views >= 100000).length, distinctChannels: new Set(ty.map(r => r.channel)).size, medianDurationSec: stats(ty)?.medianDurationSec };
// kids titled
const kidsTitle = all.filter(r => /kid|children|toddler|preschool/i.test(r.title));
summary.kidsTitled = { count: kidsTitle.length, medianDurationSec: stats(kidsTitle)?.medianDurationSec };
writeFileSync(`${rawDir}/analysis_summary.json`, JSON.stringify(summary, null, 2));

// Print compact per-query tables
const out = [];
out.push(`TOTAL unique videos: ${all.length}; thisYear unique: ${ty.length}; under1k: ${summary.thisYear.under1kViews}; under10k: ${summary.thisYear.under10kViews}; over100k: ${summary.thisYear.over100kViews}; distinctChannels(thisYear): ${summary.thisYear.distinctChannels}`);
out.push('DURATION BUCKETS (all unique): ' + summary.durationBuckets.map(b => `${b.label}: n=${b.count} medVPD=${b.medianViewsPerDay}`).join(' | '));
for (const key of Object.keys(byQuery).sort()) {
  const arr = byQuery[key];
  out.push(`\n### ${key} (n=${arr.length})`);
  const sorted = key.startsWith('this_year') ? arr.filter(r => r.withinYear).sort((a, b) => (b.viewsPerDay || 0) - (a.viewsPerDay || 0)) : arr;
  for (const r of sorted.slice(0, 12)) {
    out.push(`${r.published.slice(0, 10)} | age=${r.ageDays}d | v=${r.views} | vpd=${r.viewsPerDay} | ${r.duration} | ${r.channel.slice(0, 26)} | ${r.title.slice(0, 72)}`);
  }
}
writeFileSync(`${rawDir}/analysis_tables.txt`, out.join('\n'));
console.log('written analysis_tables.txt lines=' + out.length);
