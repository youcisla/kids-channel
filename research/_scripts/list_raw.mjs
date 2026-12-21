// Compact listing of saved search JSON files.
import { readdirSync, readFileSync } from 'node:fs';
const dir = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const filter = process.argv[2] || '';
const showN = Number(process.argv[3] || 3);
const files = readdirSync(dir).filter(f => f.startsWith('q') && f.endsWith('.json') && f.includes(filter)).sort();
for (const f of files) {
  const d = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
  console.log(`== ${f} | q="${d.query}" | status=${d.status} | videos=${d.items.length} | shorts=${(d.shorts||[]).length}`);
  for (const it of d.items.slice(0, showN)) console.log(`  ${it.videoId} | ${it.title.slice(0,55)} | ${it.channel.slice(0,24)} | ${it.publishedText} | ${it.lengthText} | ${it.viewsText}`);
}
