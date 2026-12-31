#!/usr/bin/env python3
"""Builds the repo's two pages (index.html = visual story, game.html = the game)
from the shared source in src/ and templates/, and points the story at the
narration files under voice/<lang>/sNN.mp3 (no embedding: Vercel just serves them).

Run from the repo root:  python3 tools/build.py
"""
import glob, json, os, shutil, subprocess as sp

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()

def mp3_duration(path):
    if shutil.which('ffprobe'):
        return float(sp.check_output(['ffprobe', '-v', '0', '-show_entries',
                    'format=duration', '-of', 'csv=p=0', path]))
    # Pure-Python MPEG Layer III frame duration fallback
    data = open(path, 'rb').read()
    pos = 0
    if data[:3] == b'ID3' and len(data) >= 10:
        size = ((data[6] & 0x7f) << 21) | ((data[7] & 0x7f) << 14) | ((data[8] & 0x7f) << 7) | (data[9] & 0x7f)
        pos = 10 + size
    br_v1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    br_v2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    sr_tbl = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}
    dur = 0.0
    n = len(data)
    while pos + 4 <= n:
        if data[pos] != 0xff or (data[pos + 1] & 0xe0) != 0xe0:
            pos += 1
            continue
        ver = (data[pos + 1] >> 3) & 3
        layer = (data[pos + 1] >> 1) & 3
        br_i = (data[pos + 2] >> 4) & 0xf
        sr_i = (data[pos + 2] >> 2) & 3
        pad = (data[pos + 2] >> 1) & 1
        if ver == 1 or layer != 1 or br_i in (0, 15) or sr_i == 3:
            pos += 1
            continue
        sr = sr_tbl[ver][sr_i]
        br = (br_v1 if ver == 3 else br_v2)[br_i] * 1000
        spf = 1152 if ver == 3 else 576
        flen = (spf // 8) * br // sr + pad
        if flen <= 0 or pos + flen > n:
            break
        dur += spf / sr
        pos += flen
    return dur

def narration_table():
    vo = {'id': {}, 'en': {}}
    for lang in vo:
        for f in sorted(glob.glob(os.path.join(ROOT, 'voice', lang, 's*.mp3'))):
            i = int(os.path.basename(f)[1:-4])
            dur = mp3_duration(f)
            vo[lang][i] = [f'voice/{lang}/s{i:02}.mp3', round(dur, 2)]
    return vo

def build(template, sources, out, theme, vo=None):
    code = '\n'.join(R(f'src/{f}') for f in sources)
    html = R(f'templates/{template}').replace('/*THEME*/', R(f'templates/{theme}')).replace('/*CODE*/', code)
    if vo is not None:
        html = html.replace('/*VO*/{id:{},en:{}}/*END*/', json.dumps(vo))
    open(os.path.join(ROOT, out), 'w', encoding='utf-8').write(html)

vo = narration_table()
build('page.html', ['engine.js', 'world.js', 'audio.js', 'game.js'], 'game.html', 'theme_game.css')
build('story.html', ['engine.js', 'world.js', 'audio.js', 'story.js'], 'index.html', 'theme_story.css', vo)
print('built index.html and game.html; narration lines:', {k: len(v) for k, v in vo.items()})
