#!/usr/bin/env python3
"""Builds the repo's two pages (index.html = visual story, game.html = the game)
from the shared source in src/ and templates/, and points the story at the
narration files under voice/<lang>/sNN.mp3 (no embedding: Vercel just serves them).

Run from the repo root:  python3 tools/build.py
"""
import glob, json, os, subprocess as sp

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()

def narration_table():
    vo = {'id': {}, 'en': {}}
    for lang in vo:
        for f in sorted(glob.glob(os.path.join(ROOT, 'voice', lang, 's*.mp3'))):
            i = int(os.path.basename(f)[1:-4])
            dur = float(sp.check_output(['ffprobe', '-v', '0', '-show_entries',
                        'format=duration', '-of', 'csv=p=0', f]))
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
