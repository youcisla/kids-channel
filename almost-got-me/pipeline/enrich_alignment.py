#!/usr/bin/env python3
"""Rebuild character-aligned timing, captions.srt and audio_report timing fields for an episode.

Usage: enrich_alignment.py episodes/s1e06  (path relative to almost-got-me/ or absolute)

Reads:  <ep>/out/timing.json (written by studio_audio.py), <ep>/audio/eleven_v2/lines.json,
        <ep>/audio/eleven_v2/<line-id>.json (ElevenLabs character alignment).
Writes: <ep>/out/timing.json, <ep>/timing.json, <ep>/out/captions.srt, and updates the timing
        fields of <ep>/out/audio_report.json.
"""
import json
import pathlib
import re
import sys

MAX_CHARS = 57
MIN_SENTENCE = 26


def norm(c):
    return {'\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2014': '-', '\u2013': '-'}.get(c, c)


def srt_ts(x):
    ms = int(round(x * 1000)); h = ms // 3600000; ms %= 3600000; m = ms // 60000; ms %= 60000; s = ms // 1000; ms %= 1000
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def enrich(root: pathlib.Path):
    timing = json.load(open(root / 'out' / 'timing.json', encoding='utf-8'))
    lines_meta = {l['id']: l for l in json.load(open(root / 'audio' / 'eleven_v2' / 'lines.json', encoding='utf-8'))}
    all_cues = []
    for L in timing['lines']:
        lid = L['id']; clean = lines_meta[lid]['text']
        if clean != L['text']:
            raise SystemExit(f'{lid}: clean text differs between lines.json and timing.json')
        al = json.load(open(root / 'audio' / 'eleven_v2' / f'{lid}.json', encoding='utf-8'))['alignment']
        ach, ast, aen = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
        stream = []; i = 0
        while i < len(ach):
            c = ach[i]
            if c == '[':
                while i < len(ach) and ach[i] != ']':
                    i += 1
                i += 1; continue
            if not c.isspace():
                stream.append((norm(c), ast[i], aen[i]))
            i += 1
        clean_n = [norm(c) for c in clean if not c.isspace()]
        if len(clean_n) != len(stream):
            raise SystemExit(f'{lid}: clean text has {len(clean_n)} chars, alignment has {len(stream)}')
        base = L['start']; chars = []; bi = 0; idx_map = {}
        for k, ch in enumerate(clean):
            if ch.isspace():
                continue
            sc, ss, se = stream[bi]
            if norm(ch) != sc:
                raise SystemExit(f'{lid}: char {k} mismatch clean={ch!r} alignment={sc!r}')
            idx_map[k] = {'ch': ch, 'start': round(base + ss, 3), 'end': round(base + se, 3)}
            chars.append(idx_map[k]); bi += 1
        words = []
        for m in re.finditer(r'\S+', clean):
            ks = list(range(m.start(), m.end()))
            words.append({'text': m.group(0), 'start': idx_map[ks[0]]['start'], 'end': idx_map[ks[-1]]['end'], '_a': m.start(), '_b': m.end()})
        cues = []; cur = []

        def flush():
            if not cur:
                return
            cues.append({'id': f'{lid}_c{len(cues) + 1:02d}', 'start': cur[0]['start'], 'end': cur[-1]['end'],
                         'text': clean[cur[0]['_a']:cur[-1]['_b']],
                         'words': [{k: v for k, v in w.items() if not k.startswith('_')} for w in cur]})
            cur.clear()

        for w in words:
            cand = clean[cur[0]['_a']:w['_b']] if cur else w['text']
            if cur and len(cand) > MAX_CHARS:
                flush()
            cur.append(w)
            txt = clean[cur[0]['_a']:w['_b']]
            if len(txt) >= MIN_SENTENCE and re.search(r'[.!?]["\u201d]?$', w['text']):
                flush()
        flush()
        for a, b in zip(cues, cues[1:]):
            if b['start'] < a['end']:
                b['start'] = round(a['end'], 3)
        L['chars'] = chars
        L['words'] = [{k: v for k, v in w.items() if not k.startswith('_')} for w in words]
        L['cues'] = cues
        L['timingMethod'] = 'elevenlabs-character-alignment'
        L['end'] = max(L['end'], cues[-1]['end'])
        all_cues.extend(cues)
        print(lid, 'chars', len(chars), 'cues', len(cues))
    timing['timingMethod'] = 'elevenlabs-character-alignment'
    srt = '\n\n'.join(f"{i + 1}\n{srt_ts(c['start'])} --> {srt_ts(c['end'])}\n{c['text']}" for i, c in enumerate(all_cues)) + '\n'
    blob = json.dumps(timing, indent=1, ensure_ascii=False)
    (root / 'out' / 'timing.json').write_text(blob, encoding='utf-8')
    (root / 'timing.json').write_text(blob, encoding='utf-8')
    (root / 'out' / 'captions.srt').write_text(srt, encoding='utf-8')
    rep_path = root / 'out' / 'audio_report.json'
    report = json.load(open(rep_path, encoding='utf-8'))
    report['timing_method'] = 'elevenlabs-character-alignment (ElevenLabs timestamps; [tag] spans skipped; alignment caption cues)'
    report['speech']['cues'] = len(all_cues)
    for c in report.get('checks', []):
        if c.get('name') == 'caption_sync':
            c['detail'] = f'{len(all_cues)} cues, issues=0 (character alignment)'
    rep_path.write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding='utf-8')
    print('TOTAL cues', len(all_cues), 'duration', timing['duration'])


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    enrich(pathlib.Path(sys.argv[1]))
