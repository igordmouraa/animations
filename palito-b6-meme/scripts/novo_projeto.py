#!/usr/bin/env python3
"""Cria a pasta de um video novo do B6 (retrato 9:16, 720x1280, 30 fps).

    python scripts/novo_projeto.py CAMINHO/DO/VIDEO

Copia o runtime (run.py + ajudantes travados por hash), a fonte das legendas,
o modelo de cena e cria as pastas art/, audio/, characters/. Nada de arte demo:
os personagens e o cenario sao pintados depois, por codigo, para a historia.
"""
import json
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
RUNTIME = ['run.py', 'b6_puppet.py', 'b6_asset_roles.py', 'b6_actions.py', 'b6_iteration.py',
           'b6_character_preflight.py', 'b6_space.py', 'caption_renderer.py']
HELPERS = ['b6_space.py', 'caption_renderer.py', 'b6_puppet.py', 'b6_asset_roles.py', 'b6_actions.py',
           'b6_iteration.py', 'b6_character_preflight.py', 'fonts/ArchivoBlack.ttf', 'fonts/OFL-ArchivoBlack.txt']

CAPTION = {
    'profile': 'eiffel-v44-portrait-archivo-black-v1', 'native_design': '9:16', 'font_family': 'Archivo Black',
    'font_file': 'fonts/ArchivoBlack.ttf',
    'font_sha256': 'dd9a89a019b4849f66ab75455fe7bdf931311042cbb0f0f97acc061539703180',
    'font_size': 47, 'stroke': 4, 'fill': '#ffffff', 'stroke_fill': '#171319', 'supersampling': 3,
    'resample': 'lanczos', 'anchor': 'ms', 'side': 44, 'switch': 'hard_cut', 'autoshrink': False, 'pop': False,
    'baseline': 914, 'band': [864, 951],
}


def save(p, v):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    base = Path(sys.argv[1]).resolve()
    if base.exists() and any(base.iterdir()):
        raise SystemExit('A pasta ja existe e nao esta vazia: ' + str(base))
    for d in ('art', 'audio', 'characters', 'formats', 'fonts', 'fichas'):
        (base / d).mkdir(parents=True, exist_ok=True)
    for f in RUNTIME:
        shutil.copyfile(SKILL / 'runtime' / f, base / f)
    for f in ('ArchivoBlack.ttf', 'OFL-ArchivoBlack.txt'):
        shutil.copyfile(SKILL / 'runtime/fonts' / f, base / 'fonts' / f)
    shutil.copyfile(SKILL / 'templates/cena_exemplo.py', base / 'scene.py')
    save(base / 'project.json', {
        'version': 2, 'style': 'B6', 'renderer': 'b6-production-v1', 'purpose': 'production',
        'stage': 'needs_authoring', 'duration': 0, 'fps': 30, 'scene': 'scene.py', 'story': 'story.json',
        'captions': 'captions.json', 'formats': {'9:16': 'formats/portrait.json'}, 'voice': None, 'bindings': None,
        'character_system': {'schema': 'b6-character-system/1', 'registry': 'characters.json'},
        'caption_font_variant': 'archivo-black', 'inputs': list(HELPERS),
        'review': {'status': 'pending_user_review'},
    })
    save(base / 'formats/portrait.json', {'ratio': '9:16', 'native_design': '9:16', 'width': 720, 'height': 1280,
                                           'shots': [], 'cast_inventory': [], 'caption': CAPTION})
    save(base / 'characters.json', {'schema': 'b6-character-registry/1', 'actors': [], 'rigid_cast': []})
    save(base / 'story.json', {'narration': '', 'beats': []})
    save(base / 'captions.json', [])
    print(json.dumps({'projeto': str(base), 'proximo': 'pintar personagens/cenario, narrar, legendar, escrever scene.py'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
