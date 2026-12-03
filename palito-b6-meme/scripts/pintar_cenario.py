#!/usr/bin/env python3
"""Pinta por codigo um MUNDO AMPLO novo (chapa de fundo) e objetos de mao do B6.

Mundos (chapa larga para a camera andar, com frente/meio/fundo):
    python scripts/pintar_cenario.py rua      PROJETO/art/mundo.png --placas "PADARIA,BANCO,BANCA" --seed 4
    python scripts/pintar_cenario.py interior PROJETO/art/mundo.png --placas "CAIXA" --seed 2
    python scripts/pintar_cenario.py praca    PROJETO/art/mundo.png --seed 5

Objetos (o papel/objeto que passa de mao em mao no ContactTimeline):
    python scripts/pintar_cenario.py objeto envelope PROJETO/art/envelope.png
    (envelope | nota | pacote | carta | saco | celular | mesa)
    O arquivo sai recortado no desenho (sem borda transparente), para a pegada
    da mao cair em pixel pintado. Use grip u entre ~0.08 e 0.92.

Cada mundo grava ao lado um .json com: px_por_unidade, largura/altura em
unidades do mundo, chao_y (linha dos pes), centro sugerido e regioes
esquerda/centro/direita para a camera. 1 unidade do mundo = 1 unidade local
do personagem (cabeca ~170 de largura, personagem ~380 de altura).

Isto e um PONTO DE PARTIDA: para cada historia, o Claude pode (e deve) mudar
cores, placas, objetos e acrescentar pecas especificas do tema, editando ou
copiando as funcoes abaixo. Nada aqui usa arte demo, IA ou rede.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pintura_b6 import TINTA, Tela, blob, rgb  # noqa: E402

PX = 1.6            # pixels da chapa por unidade do mundo
LARG, ALT = 1800, 1500
CHAO = 1000         # linha dos pes (y do mundo)

PALETAS = {
    'quente': ['#e8a86b', '#d9785a', '#f0cf8e', '#5f9c95', '#c9927a', '#e7bf73', '#8fb3a0', '#d88b6a'],
    'fria': ['#7fa6b8', '#9fb7a2', '#e0c8a0', '#6e8fb0', '#b8a3c4', '#d7b98f', '#7aa39a', '#c78f7e'],
}


def W(t, pts):
    return [(x * PX, y * PX) for x, y in pts]


def ceu(t, rng, topo='#8fc3dc', baixo='#f6d7a8', ate=900):
    h = int(ate * PX * t.k)
    g = np.linspace(0, 1, h)[:, None]
    cor = rgb(topo) * (1 - g) + rgb(baixo) * g
    t.rgb[:h] = cor[:, None, :]
    t.a[:h] = 1
    for i in range(7):
        cx, cy = rng.uniform(0, LARG), rng.uniform(60, 420)
        for j in range(3):
            t.preencher(W(t, blob(cx + j * 55 - 55, cy + rng.uniform(-10, 10), 70 + 20 * j % 40, 34, seed=i * 7 + j, tremor=.12)),
                        '#fbf3e6', seed=i + j, luz=.05, sombra=.18, pigmento=.04)


def predio(t, rng, x0, x1, topo, base, cor, placa=None, seed=0):
    t.forma(W(t, [(x0, topo), (x1, topo), (x1, base), (x0, base)]), cor, seed=seed, largura=5)
    # telhado/cornija
    t.forma(W(t, [(x0 - 10, topo - 18), (x1 + 10, topo - 18), (x1 + 4, topo + 4), (x0 - 4, topo + 4)]),
            rgb(cor) * .78, seed=seed + 1, largura=4.5)
    larg = x1 - x0
    cols = max(2, int(larg // 95))
    loja = base - 150
    ys = list(np.arange(topo + 45, loja - 70, 120))
    for row, y in enumerate(ys):
        for c in range(cols):
            wx = x0 + (c + .5) * larg / cols
            if rng.random() < .12:
                continue
            t.forma(W(t, [(wx - 24, y), (wx + 24, y), (wx + 24, y + 62), (wx - 24, y + 62)]), '#6f8fa6', seed=seed + 10 + row * 7 + c, largura=4, luz=.35)
            t.traco(W(t, [(wx, y + 2), (wx, y + 60)]), largura=3, seed=seed + c)
            t.traco(W(t, [(wx - 22, y + 30), (wx + 22, y + 30)]), largura=3, seed=seed + c + 1)
            if rng.random() < .5:  # venezianas
                for s in (-1, 1):
                    t.forma(W(t, [(wx + s * 26, y - 2), (wx + s * 40, y - 2), (wx + s * 40, y + 64), (wx + s * 26, y + 64)]),
                            rgb(cor) * .7 + rgb('#3d6b5e') * .3, seed=seed + 30 + c, largura=3)
            t.forma(W(t, [(wx - 30, y + 62), (wx + 30, y + 62), (wx + 28, y + 70), (wx - 28, y + 70)]), '#efe2c8', seed=seed, largura=3)
    # terreo: vitrine, porta, toldo listrado, placa
    t.forma(W(t, [(x0 + 18, loja + 30), (x1 - 18, loja + 30), (x1 - 18, base), (x0 + 18, base)]), rgb(cor) * .62, seed=seed + 40, largura=4.5)
    vit = [(x0 + 34, loja + 50), (x1 - 90, loja + 50), (x1 - 90, base - 8), (x0 + 34, base - 8)]
    t.forma(W(t, vit), '#a9c7cf', seed=seed + 41, largura=4, luz=.4)
    for k in range(int((x1 - 90 - x0 - 34) // 60)):
        bx = x0 + 50 + k * 60
        t.forma(W(t, [(bx, base - 60), (bx + 40, base - 60), (bx + 40, base - 12), (bx, base - 12)]),
                PALETAS['quente'][(k + seed) % 8], seed=seed + 50 + k, largura=3)
    t.forma(W(t, [(x1 - 78, loja + 40), (x1 - 30, loja + 40), (x1 - 30, base), (x1 - 78, base)]), '#7a4e3a', seed=seed + 42, largura=4)
    t.ponto((x1 - 40) * PX, (base - 70) * PX, 3.5, '#e8c15a')
    n = max(3, int(larg // 40))
    for k in range(n):
        a = x0 + 4 + k * (larg - 8) / n
        b = a + (larg - 8) / n
        cor_t = '#f4ead6' if k % 2 else ('#c8473f' if seed % 2 else '#3f7f73')
        t.forma(W(t, [(a, loja), (b, loja), (b + 6, loja + 40), (a + 6, loja + 40)]), cor_t, seed=seed + 60 + k, largura=3)
    t.traco(W(t, [(x0 + 4, loja + 40), (x1 + 2, loja + 40)]), largura=4.5)
    if placa:
        pw = min(larg - 60, 34 * len(placa) + 50)
        cx = (x0 + x1) / 2
        t.forma(W(t, [(cx - pw / 2, loja - 70), (cx + pw / 2, loja - 70), (cx + pw / 2, loja - 18), (cx - pw / 2, loja - 18)]),
                '#f3e2bd', seed=seed + 70, largura=4.5)
        t.texto(placa, cx * PX, (loja - 44) * PX, 34 * PX, '#5a2f2a')


def poste(t, x, seed):
    t.forma(W(t, [(x - 6, 560), (x + 6, 560), (x + 9, 905), (x - 9, 905)]), '#3d4a4f', seed=seed, largura=3)
    t.forma(W(t, blob(x, 545, 26, 30, seed=seed, tremor=.05)), '#f6dd9a', seed=seed, largura=4, luz=.4)
    t.forma(W(t, [(x - 30, 520), (x + 30, 520), (x + 20, 505), (x - 20, 505)]), '#3d4a4f', seed=seed, largura=3)


def arbusto(t, x, y, s, cor, seed):
    for j in range(4):
        t.forma(W(t, blob(x + (j - 1.5) * 26 * s, y - 20 * s - (j % 2) * 14 * s, 34 * s, 30 * s, seed=seed + j, tremor=.1)),
                cor, seed=seed + j, largura=3.6)


def vaso(t, x, seed):
    t.forma(W(t, [(x - 28, 860), (x + 28, 860), (x + 20, 905), (x - 20, 905)]), '#b8654a', seed=seed, largura=4)
    arbusto(t, x, 860, .8, '#5f9a62', seed)


def chao_rua(t, rng):
    t.forma(W(t, [(-20, 880), (LARG + 20, 880), (LARG + 20, 930), (-20, 930)]), '#d9c3a1', seed=3, largura=4)
    t.forma(W(t, [(-20, 930), (LARG + 20, 930), (LARG + 20, ALT + 20), (-20, ALT + 20)]), '#e2b07f', seed=4, largura=0, luz=.12, sombra=.05)
    for i in range(70):  # pedras/pinceladas do calcamento
        y = rng.uniform(950, ALT - 20)
        x = rng.uniform(0, LARG)
        w = rng.uniform(40, 120) * (0.6 + (y - 930) / 900)
        t.traco(W(t, [(x - w, y + rng.uniform(-6, 6)), (x, y + rng.uniform(-4, 4)), (x + w, y + rng.uniform(-6, 6))]),
                largura=2.2, cor='#b5825c', seed=i, tremor=.8)
    for x in range(0, LARG, 60):
        t.traco(W(t, [(x, 882), (x + 4, 928)]), largura=2.4, cor='#a88f6e', seed=x)
    # meio-fio e faixa de rua mais escura la embaixo (da profundidade ao chao vazio)
    t.forma(W(t, [(-20, 1130), (LARG + 20, 1130), (LARG + 20, 1150), (-20, 1150)]), '#cdb08a', seed=5, largura=4)
    t.forma(W(t, [(-20, 1150), (LARG + 20, 1150), (LARG + 20, ALT + 20), (-20, ALT + 20)]), '#8f7f78', seed=6, largura=0, luz=.1, sombra=.05)
    for k in range(0, LARG, 220):
        t.forma(W(t, [(k + 40, 1300), (k + 160, 1300), (k + 156, 1318), (k + 44, 1318)]), '#efe6d0', seed=k, largura=0)
    for i in range(40):
        x, y = rng.uniform(0, LARG), rng.uniform(1170, ALT - 10)
        t.traco(W(t, [(x - 30, y), (x + 30, y + rng.uniform(-3, 3))]), largura=2, cor='#77675f', seed=200 + i, tremor=.6)


def mundo_rua(placas, seed):
    rng = np.random.default_rng(seed)
    t = Tela(LARG * PX, ALT * PX, escala=1)
    ceu(t, rng)
    pal = PALETAS['quente']
    x = -30
    i = 0
    while x < LARG + 30:
        larg = rng.uniform(250, 380)
        topo = rng.uniform(170, 430)
        placa = placas[i % len(placas)] if placas else None
        predio(t, rng, x, x + larg, topo, 880, pal[(i + seed) % len(pal)], placa=placa, seed=seed * 100 + i * 13)
        x += larg + rng.uniform(-8, 14)
        i += 1
    chao_rua(t, rng)
    for px_ in (330, 1480):  # nada atras do centro (900): la acontece a acao
        poste(t, px_ + rng.uniform(-30, 30), seed + px_)
    for vx in (120, 560, 1260, 1700):
        vaso(t, vx + rng.uniform(-40, 40), seed + vx)
    t.granulado(5, seed)
    return t


def mundo_praca(placas, seed):
    rng = np.random.default_rng(seed)
    t = Tela(LARG * PX, ALT * PX, escala=1)
    ceu(t, rng, topo='#86bfd8', baixo='#f8e0b4')
    pal = PALETAS['quente']
    x = -30
    i = 0
    while x < LARG + 30:  # casario mais baixo ao fundo
        larg = rng.uniform(220, 320)
        predio(t, rng, x, x + larg, rng.uniform(420, 560), 840, pal[(i + seed + 3) % len(pal)],
               placa=(placas[i % len(placas)] if placas and i % 2 == 0 else None), seed=seed * 50 + i * 11)
        x += larg + 6
        i += 1
    t.forma(W(t, [(-20, 840), (LARG + 20, 840), (LARG + 20, ALT + 20), (-20, ALT + 20)]), '#9cc27a', seed=7, largura=0, luz=.15)
    t.forma(W(t, [(-20, 900), (LARG + 20, 880), (LARG + 20, 1120), (-20, 1140)]), '#e7c08f', seed=8, largura=4)
    for k in range(6):
        cx = 150 + k * 300 + rng.uniform(-40, 40)
        t.forma(W(t, [(cx - 10, 640), (cx + 10, 640), (cx + 14, 870), (cx - 14, 870)]), '#7a5236', seed=k, largura=3.6)
        arbusto(t, cx, 660, 2.0, '#5d9b5c' if k % 2 else '#6aa86a', seed + k * 5)
    for k in range(40):
        y = rng.uniform(920, 1110)
        xk = rng.uniform(0, LARG)
        t.traco(W(t, [(xk - 50, y), (xk + 50, y + rng.uniform(-5, 5))]), largura=2, cor='#c79a6a', seed=k)
    for vx in (350, 1250):  # bancos
        t.forma(W(t, [(vx - 70, 900), (vx + 70, 900), (vx + 70, 915), (vx - 70, 915)]), '#9a5f3e', seed=vx, largura=3.6)
        for s in (-1, 1):
            t.traco(W(t, [(vx + s * 60, 915), (vx + s * 60, 950)]), largura=4)
    t.granulado(5, seed)
    return t


def mundo_interior(placas, seed):
    rng = np.random.default_rng(seed)
    t = Tela(LARG * PX, ALT * PX, escala=1)
    parede = '#e9c9a0'
    t.forma(W(t, [(-20, -20), (LARG + 20, -20), (LARG + 20, 880), (-20, 880)]), parede, seed=1, largura=0, luz=.15, sombra=.05)
    for x in range(0, LARG, 70):  # papel de parede listrado
        t.forma(W(t, [(x, 0), (x + 26, 0), (x + 26, 700), (x, 700)]), rgb(parede) * .93 + rgb('#d98b6a') * .07, seed=x, largura=0, luz=0, sombra=0)
    t.forma(W(t, [(-20, 700), (LARG + 20, 700), (LARG + 20, 880), (-20, 880)]), '#a9694a', seed=2, largura=5)
    for x in range(30, LARG, 150):
        t.contorno(W(t, [(x, 725), (x + 120, 725), (x + 120, 860), (x, 860)]), largura=3, seed=x)
    t.forma(W(t, [(-20, 880), (LARG + 20, 880), (LARG + 20, ALT + 20), (-20, ALT + 20)]), '#c98a5c', seed=3, largura=4)
    for i in range(14):  # tabuas
        y = 900 + i * 45 + i * i * 1.5
        t.traco(W(t, [(-10, y), (LARG + 10, y + rng.uniform(-4, 4))]), largura=2.4, cor='#8e5a3c', seed=i)
    # janela com cidade
    for jx in (260, 1380):
        t.forma(W(t, [(jx - 150, 160), (jx + 150, 160), (jx + 150, 560), (jx - 150, 560)]), '#8fc3dc', seed=jx, largura=6, luz=.4)
        for k in range(4):
            bx = jx - 140 + k * 72
            t.forma(W(t, [(bx, 400 - k % 2 * 60), (bx + 60, 400 - k % 2 * 60), (bx + 60, 556), (bx, 556)]),
                    PALETAS['fria'][(k + jx) % 8], seed=k + jx, largura=3)
        t.traco(W(t, [(jx, 162), (jx, 558)]), largura=6)
        t.traco(W(t, [(jx - 148, 360), (jx + 148, 360)]), largura=6)
        t.forma(W(t, [(jx - 175, 560), (jx + 175, 560), (jx + 175, 585), (jx - 175, 585)]), '#f1e4cc', seed=jx, largura=4)
    # estante
    sx = 760
    t.forma(W(t, [(sx, 150), (sx + 300, 150), (sx + 300, 700), (sx, 700)]), '#8a5638', seed=9, largura=5)
    for k, y in enumerate((260, 380, 500, 620)):
        t.forma(W(t, [(sx + 10, y), (sx + 290, y), (sx + 290, y + 12), (sx + 10, y + 12)]), '#6e4029', seed=k, largura=3)
        bx = sx + 18
        while bx < sx + 270:
            w = rng.uniform(16, 30)
            h = rng.uniform(60, 95)
            t.forma(W(t, [(bx, y - h), (bx + w, y - h), (bx + w, y), (bx, y)]), PALETAS['quente'][int(rng.integers(8))], seed=int(bx), largura=2.6)
            bx += w + 3
    if placas:
        t.forma(W(t, [(560, 90), (560 + 40 * len(placas[0]) + 60, 90), (560 + 40 * len(placas[0]) + 60, 150), (560, 150)]), '#f3e2bd', seed=5, largura=4.5)
        t.texto(placas[0], (590 + 20 * len(placas[0])) * PX, 120 * PX, 38 * PX, '#5a2f2a')
    # quadro e planta
    t.forma(W(t, [(1120, 260), (1230, 260), (1230, 360), (1120, 360)]), '#d9b45a', seed=11, largura=5)
    t.forma(W(t, [(1132, 272), (1218, 272), (1218, 348), (1132, 348)]), '#7fb09a', seed=12, largura=3)
    t.forma(W(t, [(1620, 820), (1690, 820), (1680, 895), (1630, 895)]), '#c2654b', seed=13, largura=4)
    arbusto(t, 1655, 820, 1.4, '#5f9a62', 14)
    t.granulado(5, seed)
    return t


# ---------------------------------------------------------------------------
def objeto(tipo, caminho, seed=1):
    """Objeto de mao (fica DENTRO do retangulo paper_size do ContactTimeline)."""
    t = Tela(200, 240, escala=2)
    if tipo == 'envelope':
        t.forma([(14, 50), (186, 50), (186, 190), (14, 190)], '#f3e6c6', seed=seed, largura=5)
        t.traco([(16, 52), (100, 128), (184, 52)], largura=4.5)
        t.ponto(100, 128, 14, '#c2463d')
    elif tipo == 'nota':
        t.forma([(10, 60), (190, 60), (190, 180), (10, 180)], '#8fbf86', seed=seed, largura=5)
        t.contorno([(26, 76), (174, 76), (174, 164), (26, 164)], cor='#4c7a4a', largura=3)
        t.elipse(100, 120, 34, 34, '#cfe5c4', contorno='#4c7a4a', largura=3)
        t.texto('R$', 100, 121, 34, '#3f6a3d')
    elif tipo == 'pacote':
        t.forma([(20, 50), (180, 50), (180, 200), (20, 200)], '#c99a62', seed=seed, largura=5)
        t.forma([(88, 50), (112, 50), (112, 200), (88, 200)], '#e6c891', seed=seed + 1, largura=3)
        t.traco([(30, 70), (70, 70)], largura=3)
    elif tipo == 'carta':
        t.forma([(30, 20), (170, 20), (170, 220), (30, 220)], '#f6efdf', seed=seed, largura=5)
        for y in (60, 90, 120, 150):
            t.traco([(50, y), (150, y + 3)], largura=3, cor='#7a6a6a')
        t.ponto(130, 190, 14, '#c2463d')
    elif tipo == 'saco':
        t.forma(blob(100, 140, 78, 72, seed=seed, tremor=.06), '#c8a46a', seed=seed, largura=5)
        t.forma([(80, 50), (120, 50), (126, 74), (74, 74)], '#c8a46a', seed=seed + 1, largura=4)
        t.texto('R$', 100, 148, 52, '#6a4a2a')
    elif tipo == 'celular':
        t.forma([(50, 20), (150, 20), (150, 220), (50, 220)], '#2f3440', seed=seed, largura=5)
        t.forma([(60, 36), (140, 36), (140, 196), (60, 196)], '#8fd0e0', seed=seed + 1, largura=3, luz=.4)
    elif tipo == 'mesa':
        t = Tela(300, 170, escala=2)
        t.forma([(6, 10), (294, 10), (282, 40), (18, 40)], '#a8683f', seed=seed, largura=5)
        for x in (34, 250):
            t.forma([(x, 38), (x + 18, 38), (x + 16, 166), (x + 2, 166)], '#8a5333', seed=seed + x, largura=4)
        t.traco([(40, 24), (120, 22)], largura=3, cor='#7a4a2e')
    else:
        raise SystemExit('Objeto desconhecido: ' + tipo)
    im = t.imagem()
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())  # sem borda transparente
    Path(caminho).parent.mkdir(parents=True, exist_ok=True)
    im.save(caminho, optimize=True)
    return caminho


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('tipo', choices=['rua', 'praca', 'interior', 'objeto'])
    ap.add_argument('a')
    ap.add_argument('b', nargs='?')
    ap.add_argument('--placas', default='')
    ap.add_argument('--seed', type=int, default=4)
    o = ap.parse_args()
    if o.tipo == 'objeto':
        out = Path(o.b)
        out.parent.mkdir(parents=True, exist_ok=True)
        objeto(o.a, out, o.seed)
        print(json.dumps({'objeto': o.a, 'arquivo': str(out)}, ensure_ascii=False))
        return
    out = Path(o.a)
    out.parent.mkdir(parents=True, exist_ok=True)
    placas = [p.strip().upper() for p in o.placas.split(',') if p.strip()]
    t = {'rua': mundo_rua, 'praca': mundo_praca, 'interior': mundo_interior}[o.tipo](placas, o.seed)
    t.salvar(out)
    meta = {'arquivo': out.name, 'px_por_unidade': PX, 'largura': LARG, 'altura': ALT, 'chao_y': CHAO,
            'regioes_x': {'esquerda': LARG * .2, 'centro': LARG * .5, 'direita': LARG * .8},
            'nota': '1 unidade do mundo = 1 unidade local do personagem; pes em y=chao_y'}
    out.with_suffix('.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(meta, ensure_ascii=False))


if __name__ == '__main__':
    main()
