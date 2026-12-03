#!/usr/bin/env python3
"""Folha de conferencia de um pacote de personagem, renderizada pelo runtime B6 real.

Mostra cada vista em repouso e alcancando, mais todas as expressoes, com as
mesmas checagens de braco/perna/pescoco do render. Use para OLHAR (Read na
imagem) antes de animar.

    python scripts/folha_personagem.py PROJETO/characters/<id> saida.png
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RT = Path(__file__).resolve().parents[1] / 'runtime'


def runtime():
    spec = importlib.util.spec_from_file_location('b6_puppet_folha', RT / 'b6_puppet.py')
    m = importlib.util.module_from_spec(spec)
    sys.modules['b6_puppet_folha'] = m
    spec.loader.exec_module(m)
    return m


def main():
    pasta, saida = Path(sys.argv[1]), Path(sys.argv[2])
    r = runtime()
    ch = r.load_character(pasta)
    tiles = []
    for vid, view in ch.views.items():
        for action, variant in [('rest', None), ('reach', None), *[('rest', h) for h in view.heads]]:
            pup = r.Puppet(ch, vid, 'a')
            pl = np.array([[1.25, 0, 160], [0, 1.25, 520], [0, 0, 1.]])
            fr = pup.pose(action=action, phase=1, placement=pl, head_variant=variant, frame_index=0, allow_cut=True)
            bg = Image.new('RGBA', (320, 560), (236, 214, 190, 255))
            res = r.render_scene((320, 560), [fr], background=bg, frame_index=0)
            im = res.beauty.convert('RGB')
            d = ImageDraw.Draw(im)
            d.text((6, 6), f'{vid} {action} {variant or "neutro"}', fill=(40, 30, 30))
            if res.qa['errors']:
                d.text((6, 20), 'QA: ' + '; '.join(res.qa['errors'])[:60], fill=(200, 0, 0))
            tiles.append(im)
    cols = 6
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * 320, rows * 560), 'white')
    for i, im in enumerate(tiles):
        sheet.paste(im, (i % cols * 320, i // cols * 560))
    sheet.save(saida)
    print(saida, len(tiles), 'quadros')


if __name__ == '__main__':
    main()
