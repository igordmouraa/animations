#!/usr/bin/env python3
"""Pintor customizado B6 para a historia de Paris 1925 (Victor Lustig & Andre Poisson).

Mantem EXATAMENTE a geometria de VISTAS, BODY e NECK do pintar_personagem.py
para passar todas as checagens do runtime B6 (binding_version 2), acrescentando:
- chapeu elegante de 1925 (homburg/fedora parisiense com fita) para Lustig
- bigode frances elegante com pontas enroladas para Lustig
- lenco de bolso no terno para Lustig
- expressoes extras: 'malandro' (sorriso de golpista), 'animado' (empolgado) e
  'vergonha' (bochechas coradas + gota de suor + boca envergonhada).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np

SKILL_SCRIPTS = Path(__file__).resolve().parents[2] / 'palito-b6-meme' / 'scripts'
sys.path.insert(0, str(SKILL_SCRIPTS))
from pintura_b6 import TINTA, Tela, blob, rgb  # noqa: E402

CABECA = '#f8f3ef'
INK_LIMB = 4.4
HAND_R = 7.8

# Geometria fixa das vistas (identica a pintar_personagem.py)
VISTAS = {
    'front': {
        'arms': {
            'left': dict(socket=(-60.78, -208.33), normal=(-0.5547, 0.8321), pole=-1, upper=(85, 110),
                         poses={'rest': [90, 10], 'reach': [105, 65], 'offer': [90, 110], 'receive': [102, 95], 'retract': [95, 40]},
                         layer='front', depth='near'),
            'right': dict(socket=(60.78, -208.33), normal=(0.5547, 0.8321), pole=1, upper=(70, 95),
                          poses={'rest': [90, 10], 'reach': [75, 65], 'offer': [90, 110], 'receive': [78, 95], 'retract': [85, 40]},
                          layer='front', depth='near'),
        },
        'legs': {'left': ((-18, -92), (-20, -10.4)), 'right': ((22, -92), (24, -10.4))},
        'torso': [(-40, -247), (40, -247), (66, -98), (0, -93), (-66, -98)],
        'abertura': [(-15, -247), (15, -247), (0, -198)],
        'face_dx': 0, 'olhos': (-24, 24),
    },
    'three_quarter': {
        'arms': {
            'left': dict(socket=(-45.44, -210.93), normal=(-0.5145, 0.8575), pole=-1, upper=(85, 110),
                         poses={'rest': [90, 10], 'reach': [105, 65], 'offer': [90, 110], 'receive': [102, 95], 'retract': [95, 40]},
                         layer='back', depth='far'),
            'right': dict(socket=(51.19, -207.27), normal=(0.5767, 0.8170), pole=1, upper=(70, 95),
                          poses={'rest': [90, 10], 'reach': [75, 65], 'offer': [90, 110], 'receive': [78, 95], 'retract': [85, 40]},
                          layer='front', depth='near'),
        },
        'legs': {'left': ((-14, -92), (-16, -10.4)), 'right': ((20, -92), (22, -10.4))},
        'torso': [(-30, -247), (44, -247), (62, -98), (8, -93), (-48, -98)],
        'abertura': [(-2, -247), (26, -247), (12, -198)],
        'face_dx': 18, 'olhos': (-4, 36),
    },
    'side': {
        'arms': {
            'left': dict(socket=(-28.88, -213.39), normal=(-0.53, 0.848), pole=-1, upper=(85, 110),
                         poses={'rest': [90, 10], 'reach': [105, 65], 'offer': [90, 110], 'receive': [102, 95], 'retract': [95, 40]},
                         layer='back', depth='far'),
            'right': dict(socket=(26.6, -208.2), normal=(0.6, 0.8), pole=1, upper=(45, 106),
                          poses={'rest': [90, 10], 'reach': [75, 65], 'offer': [90, 110], 'receive': [78, 95], 'retract': [85, 40]},
                          layer='front', depth='near'),
        },
        'legs': {'left': ((-11, -92), (-13, -10.4)), 'right': ((13, -92), (15, -10.4))},
        'torso': [(-20, -248), (24, -248), (34, -160), (38, -98), (-22, -98), (-23, -170)],
        'abertura': [(14, -248), (28, -248), (24, -214)],
        'face_dx': 34, 'olhos': (44,),
    },
}

BODY_PX, BODY_OX, BODY_OY, BODY_W = 3, -90, -270, 540
# Expandida para cima para caber o chapeu elegante mantendo a base exata em y=-221 (head_anchor=[0,-221])
HEAD_PX, HEAD_OX, HEAD_OY, HEAD_W, HEAD_H = 2, -100, -435, 400, 428
NECK = [[-12, -258], [12, -258], [12, -248], [-12, -248]]


def bpx(p):
    return ((p[0] - BODY_OX) * BODY_PX, (p[1] - BODY_OY) * BODY_PX)


def hpx(p):
    return ((p[0] - HEAD_OX) * HEAD_PX, (p[1] - HEAD_OY) * HEAD_PX)


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def manga(socket, normal):
    s, n = np.array(socket), np.array(normal)
    t = np.array([n[1], -n[0]])
    c = s + 4 * n
    a, b = c - 10.8 * t, c + 10.8 * t
    q1 = c - 44 * n - 12 * t
    q2 = c - 30 * n + 8 * t
    q0 = c - 46 * n + 10 * t
    pol = [tuple(q1), tuple(a), tuple(b), tuple(q2), tuple(q0)]
    return pol, [list(map(float, a)), list(map(float, b))], [float(c[0]), float(c[1])]


def pintar_corpo(vista, ficha, seed, pasta):
    g = VISTAS[vista]
    roupa, camisa = ficha.get('roupa', '#c2413b'), ficha.get('camisa', '#f1e3c6')
    t = Tela(BODY_W, BODY_W, escala=2)
    P = lambda pts: [bpx(p) for p in pts]  # noqa: E731
    mangas = {}
    ordem = sorted(g['arms'], key=lambda s: 0 if g['arms'][s]['layer'] == 'back' else 1)
    for side in ordem:
        a = g['arms'][side]
        pol, outlet, centro = manga(a['socket'], a['normal'])
        mangas[side] = (pol, outlet, centro)
        if a['layer'] == 'back':
            t.forma(P(pol), roupa, seed=seed + 11, largura=5.8, sombra=.35)
    t.forma(P([(-12, -266), (12, -266), (15, -236), (-15, -236)]), camisa, seed=seed + 1, largura=4.8)
    t.forma(P(g['torso']), roupa, seed=seed + 2, largura=6.7)
    t.forma(P(g['abertura']), camisa, seed=seed + 3, largura=5.1, luz=.1, sombra=.1)
    ab = g['abertura']
    if ficha.get('gravata'):
        cx = ab[2][0]
        t.forma(P([(cx - 5, ab[0][1] + 3), (cx + 5, ab[0][1] + 3), (cx + 7, ab[2][1] - 4), (cx, ab[2][1] + 10), (cx - 7, ab[2][1] - 4)]),
                ficha['gravata'], seed=seed + 4, largura=4.2)
        if ficha.get('lenco'):  # alfinete dourado na gravata do Lustig
            t.ponto(*bpx((cx, ab[0][1] + 22)), 6.5, '#f0c850')
    cx = ab[2][0]
    t.traco(P([ab[0], (cx, ab[2][1])]), largura=4.8, seed=seed + 5)
    t.traco(P([ab[1], (cx, ab[2][1])]), largura=4.8, seed=seed + 6)
    t.traco(P([(cx, ab[2][1]), (cx + (2 if vista == 'front' else 4), -100)]), largura=4.2, seed=seed + 7)
    for y in (-176, -146):
        t.ponto(*bpx((cx + 6, y)), 12, ficha.get('botoes', '#e2a33a'))
        t.ponto(*bpx((cx + 6, y)), 4.5, TINTA)
    bx = -48 if vista == 'front' else (-34 if vista == 'three_quarter' else -20)
    t.contorno(P([(bx, -150), (bx + 22, -150), (bx + 22, -132), (bx, -132)]), largura=3.8, seed=seed + 8)
    # Lenco elegante no bolso do peito (para Lustig)
    if ficha.get('lenco') and vista != 'side':
        px = -34 if vista == 'front' else -22
        py = -196
        t.forma(P([(px - 10, py), (px - 2, py - 14), (px + 8, py - 8), (px + 12, py)]), ficha['lenco'], seed=seed + 19, largura=3.4)
        t.traco(P([(px - 12, py), (px + 14, py)]), largura=4.2, seed=seed + 20)
    for side in ordem:
        if g['arms'][side]['layer'] == 'front':
            t.forma(P(mangas[side][0]), roupa, seed=seed + 12, largura=5.8)
    t.granulado(4, seed)
    out = pasta / vista / 'body.png'
    im = t.salvar(out)
    alpha = np.asarray(im)[:, :, 3]
    cuffs = {}
    from PIL import Image
    for side, (pol, outlet, centro) in mangas.items():
        tm = Tela(BODY_W, BODY_W, escala=1)
        m = tm.mascara(P(pol))
        cuff = (np.clip(m, 0, 1) * 255).astype(np.uint8)
        cuff[alpha < 200] = 0
        img = Image.fromarray(cuff)
        p = pasta / vista / f'cuff-{side}.png'
        img.save(p)
        cuffs[side] = (p, outlet, centro)
    return out, cuffs


def pintar_chapeu(t, H, cx, vista, cor_chapeu, fita, seed):
    """Chapeu elegante parisiense de 1925 (homburg/fedora com aba curvada e fita)."""
    # Copa ligeiramente inclinada com charme
    tilt = 0 if vista == 'front' else 3
    copa = [
        (cx - 56, -352),
        (cx - 46 + tilt, -406),
        (cx - 12 + tilt, -413),
        (cx + 14 + tilt, -408),
        (cx + 46 + tilt, -404),
        (cx + 56, -352),
    ]
    t.forma(H(copa), cor_chapeu, seed=seed + 71, largura=5.8, luz=.24, sombra=.30)
    # Fita de seda vinho/dourada ao redor da base da copa
    faixa = [
        (cx - 55, -366),
        (cx + 55, -366),
        (cx + 56, -352),
        (cx - 56, -352),
    ]
    t.forma(H(faixa), fita, seed=seed + 72, largura=4.2, luz=.2, sombra=.2)
    # Aba elegante curvada (cabe dentro de x=[-96, 96])
    x0 = max(-95, cx - 86)
    x1 = min(95, cx + 86)
    aba = [
        (x0, -351),
        (cx - 40, -342),
        (cx + 40, -342),
        (x1, -351),
        (cx + 52, -358),
        (cx - 52, -358),
    ]
    t.forma(H(aba), cor_chapeu, seed=seed + 73, largura=5.6, luz=.15, sombra=.35)
    # Detalhe de brilho/vinco no topo
    t.traco(H([(cx - 22 + tilt, -399), (cx + 18 + tilt, -397)]), largura=3.4, cor='#555e73', seed=seed + 74)


def pintar_cabeca(vista, ficha, expressao, seed, caminho):
    g = VISTAS[vista]
    dx = g['face_dx']
    t = Tela(HEAD_W, HEAD_H, escala=2)
    H = lambda pts: [hpx(p) for p in pts]  # noqa: E731
    cab = ficha.get('cabelo', 'curto')
    cor_cab = ficha.get('cor_cabelo', '#6b4a2f')
    cx = dx * .25
    if cab == 'topete':
        t.forma(H(blob(cx + 6, -365, 64, 28, seed=seed + 3, tremor=.09)), cor_cab, seed=seed + 3, largura=5.4)
    if cab == 'coque':
        t.forma(H(blob(cx - 8, -380, 22, 16, seed=seed + 4, tremor=.05)), cor_cab, seed=seed + 4, largura=5.4)
    contorno_cab = blob(cx, -300, 84, 76, n=56, tremor=.035, seed=seed, achatar_base=.12)
    if vista == 'side':
        contorno_cab = [(x + (6 * math.exp(-((y + 290) / 10) ** 2) if x > 40 else 0), y) for x, y in contorno_cab]
    mh = t.preencher(H(contorno_cab), CABECA, seed=seed, luz=.10, sombra=.42, pigmento=.03, direcao_luz=(-.4, -1))

    # Cabelo recortado pela cabeca
    if cab == 'chapeu_elegante':
        # Cabelo bem penteado aparecendo nas laterais e nuca sob o chapeu
        yy, xx = np.mgrid[0:mh.shape[0], 0:mh.shape[1]].astype(np.float32)
        lx = xx / (t.k * HEAD_PX) + HEAD_OX
        ly = yy / (t.k * HEAD_PX) + HEAD_OY
        rel = (lx - cx) / 84
        limite_frente = {'front': .74, 'three_quarter': .88}.get(vista, 9)
        borda = -290 - 12 * np.clip(np.abs(rel) - .74, 0, 1)
        lados = (((rel < -.74) | (rel > limite_frente)) & (ly < borda))
        if vista != 'front':
            lados = lados | ((rel < -.35) & (ly < -296 + 28 * (rel + .35)))
        cap = (ly < -344) | lados
        t.preencher(None, cor_cab, seed=seed + 5, luz=.15, sombra=.2, mascara=mh * cap)
    elif cab not in ('careca',):
        yy, xx = np.mgrid[0:mh.shape[0], 0:mh.shape[1]].astype(np.float32)
        lx = xx / (t.k * HEAD_PX) + HEAD_OX
        ly = yy / (t.k * HEAD_PX) + HEAD_OY
        rel = (lx - cx) / 84
        franja = -334 + 6 * np.sin(rel * 9 + seed)
        if cab == 'franja':
            franja = franja + 18
        if cab == 'bone':
            franja = franja + 4
        limite_frente = {'front': .72, 'three_quarter': .88}.get(vista, 9)
        borda = -292 - 10 * np.clip(np.abs(rel) - .72, 0, 1)
        lados = (((rel < -.72) | (rel > limite_frente)) & (ly < borda))
        if vista != 'front':
            lados = lados | ((rel < -.35) & (ly < -300 + 30 * (rel + .35)))
        cap = (ly < franja) | lados
        cor = '#5a6a8c' if cab == 'bone' else cor_cab
        t.preencher(None, cor, seed=seed + 5, luz=.18, sombra=.2, mascara=mh * cap)
        if cab == 'bone':
            x0, x1 = (cx - 50, cx + 60) if vista == 'front' else (cx - 10, 94)
            t.forma(H([(x0, -336), (x1, -338), (x1 + 2, -326), (x0 + 4, -326)]), '#4a5878', seed=seed + 6, largura=5.4)
        else:
            xs = np.linspace(cx - 70, cx + 70, 24)
            t.traco(H([(x, -334 + 6 * math.sin((x - cx) / 84 * 9 + seed) + (18 if cab == 'franja' else 0)) for x in xs]), largura=4.3, seed=seed + 9)
    t.contorno(H(contorno_cab), TINTA, 6.4, seed=seed + 1)

    # Chapeu desenhado por cima do topo da cabeca
    if cab == 'chapeu_elegante':
        pintar_chapeu(t, H, cx, vista, ficha.get('cor_chapeu', '#2f3545'), ficha.get('fita_chapeu', '#9e2f38'), seed)

    # ---- rosto ----
    olhos = [cx + o for o in g['olhos']]
    ye = -300
    e = expressao or 'neutro'
    if ficha.get('bochecha', True) or e == 'vergonha':
        cor_b = '#eb7b78' if e == 'vergonha' else '#f2b7b2'
        rx_b, ry_b = (30, 16) if e == 'vergonha' else (22, 12)
        for ox in olhos:
            t.elipse(*hpx((ox + (10 if ox > cx else -10) * (1 if vista == 'front' else .4), -276)), rx_b, ry_b, cor_b)
        if e == 'vergonha':
            # risquinhos de rubor
            for ox in olhos:
                bx = ox + (8 if ox > cx else -8) * (1 if vista == 'front' else .4)
                for k in (-8, 0, 8):
                    t.traco(H([(bx + k - 2, -280), (bx + k + 2, -272)]), largura=2.6, cor='#c94a4a', seed=seed + 90 + k)
            # gota de suor azulada na testa
            sx = cx - 44 if vista != 'side' else cx + 10
            gota = [(sx, -336), (sx + 7, -321), (sx + 4, -314), (sx - 4, -314), (sx - 7, -321)]
            t.forma(H(gota), '#8ecae6', seed=seed + 95, largura=3.4, luz=.3, sombra=.1)

    for i, ox in enumerate(olhos):
        lado = -1 if (len(olhos) == 2 and i == 0) else 1
        if e == 'chocado':
            if ficha.get('oculos'):
                t.elipse(*hpx((ox, ye)), 13, 12, '#ffffff', seed=seed + i)
            else:
                t.elipse(*hpx((ox, ye)), 22, 24, '#ffffff', contorno=TINTA, largura=4.7, seed=seed + i)
            t.ponto(*hpx((ox + 1, ye + 1)), 7.5, TINTA)
            t.traco(H([(ox - 10, ye - 22), (ox, ye - 27), (ox + 10, ye - 22)]), largura=5.0, seed=seed + 20 + i)
            continue
        if e == 'animado':
            # olhos brilhantes bem abertos + sobrancelhas la no alto
            if not ficha.get('oculos'):
                t.elipse(*hpx((ox, ye - 1)), 18, 19, '#ffffff', contorno=TINTA, largura=4.2, seed=seed + i)
            else:
                t.elipse(*hpx((ox, ye - 1)), 13, 12, '#ffffff', seed=seed + i)
            t.ponto(*hpx((ox + 1, ye)), 9.5, TINTA)
            t.ponto(*hpx((ox - 2.5, ye - 3.5)), 3.2, '#ffffff')
            t.traco(H([(ox - 12, ye - 20), (ox, ye - 26), (ox + 12, ye - 20)]), largura=5.4, seed=seed + 40 + i)
            continue
        px = 2.5 if e in ('desconfiado', 'malandro') else 0
        py_off = 4 if e == 'vergonha' else 1
        t.ponto(*hpx((ox + px, ye + py_off)), 11, TINTA)
        if e == 'neutro':
            t.traco(H([(ox - 11, ye - 3 + lado * .5), (ox + 11, ye - 4 - lado * .5)]), largura=5.8, seed=seed + 30 + i)
            t.traco(H([(ox - 12, ye - 15), (ox + 10, ye - 17 + lado * 2)]), largura=5.0, seed=seed + 40 + i)
        elif e == 'malandro':
            # palpebra semicerrada malandra + sobrancelha arqueada de golpe
            t.traco(H([(ox - 12, ye - 5), (ox + 12, ye - 6)]), largura=6.2, seed=seed + 30 + i)
            up = 6 if i == len(olhos) - 1 else -1
            t.traco(H([(ox - 12, ye - 15 - up), (ox, ye - 20 - up), (ox + 12, ye - 15 - up * .4)]), largura=5.4, seed=seed + 40 + i)
        elif e == 'sorriso':
            t.traco(H([(ox - 12, ye - 13), (ox, ye - 19), (ox + 12, ye - 14)]), largura=5.4, seed=seed + 40 + i)
        elif e == 'bravo':
            inc = 7 * (1 if (len(olhos) == 1 or i == 1) else -1)
            t.traco(H([(ox - 12, ye - 16 - inc), (ox + 12, ye - 16 + inc)]), largura=6.5, seed=seed + 40 + i)
        elif e == 'desconfiado':
            t.traco(H([(ox - 11, ye - 4), (ox + 11, ye - 4)]), largura=5.8, seed=seed + 30 + i)
            up = 7 if i == len(olhos) - 1 else 0
            t.traco(H([(ox - 12, ye - 16 - up), (ox + 11, ye - 19 - up)]), largura=5.0, seed=seed + 40 + i)
        elif e in ('triste', 'vergonha'):
            # sobrancelhas caidas nas pontas externas (triste / envergonhado, nao bravo!)
            slope = -6 if (len(olhos) == 2 and i == 0) else 6
            t.traco(H([(ox - 11, ye - 16 - slope * .6), (ox + 11, ye - 16 + slope * .6)]), largura=5.0, seed=seed + 40 + i)

    if ficha.get('oculos'):
        for ox in olhos:
            t.contorno(H(blob(ox, ye, 15, 13, n=28, tremor=.02, seed=seed)), TINTA, 4.6, seed=seed)
        if len(olhos) == 2:
            t.traco(H([(olhos[0] + 15, ye), (olhos[1] - 15, ye)]), largura=4.3)

    mx = cx + (dx * .9 if vista != 'front' else 0) + (8 if vista == 'side' else 0)
    my = -265

    # Boca
    if e == 'neutro':
        t.traco(H([(mx - 16, my + 2), (mx, my + 3), (mx + 16, my - 3)]), largura=5.4, seed=seed + 60)
    elif e == 'malandro':
        # sorrisinho torto confiante de golpista
        t.traco(H([(mx - 15, my + 4), (mx + 2, my + 5), (mx + 20, my - 5)]), largura=5.8, seed=seed + 68)
    elif e in ('sorriso', 'animado'):
        w_m = 28 if e == 'animado' else 25
        h_m = 14 if e == 'animado' else 11
        boca = [(mx - w_m, my - 6), (mx + w_m, my - 8), (mx + w_m * .7, my + h_m * .6), (mx, my + h_m), (mx - w_m * .7, my + h_m * .6)]
        t.forma(H(boca), '#ffffff', seed=seed + 61, largura=5.4, luz=.05, sombra=.05)
        for k in (-9, 6):
            t.traco(H([(mx + k, my - 7), (mx + k, my + 3)]), largura=3.4, seed=seed + 62 + k)
    elif e == 'bravo':
        t.traco(H([(mx - 18, my + 6), (mx, my - 3), (mx + 18, my + 6)]), largura=6.1, seed=seed + 63)
    elif e == 'chocado':
        t.forma(H(blob(mx, my + 4, 10, 14, seed=seed + 64, tremor=.05)), '#4a2a2a', seed=seed + 64, largura=4.7, luz=.05, sombra=.05)
    elif e == 'desconfiado':
        t.traco(H([(mx - 6, my + 2), (mx + 14, my)]), largura=5.4, seed=seed + 65)
    elif e == 'vergonha':
        # boquinha tremula envergonhada
        t.traco(H([(mx - 14, my + 4), (mx - 6, my + 1), (mx, my + 5), (mx + 6, my + 1), (mx + 14, my + 4)]), largura=5.0, seed=seed + 69)
    elif e == 'triste':
        t.traco(H([(mx - 14, my + 5), (mx, my - 1), (mx + 14, my + 5)]), largura=5.4, seed=seed + 66)
    else:
        t.traco(H([(mx - 12, my), (mx + 12, my)]), largura=5.4, seed=seed + 67)

    # Bigode elegante desenhado acima da boca (para nunca esconder o sorriso!)
    if ficha.get('bigode_elegante'):
        cor_b = ficha.get('cor_cabelo', '#2c2220')
        by = my - 12
        if vista == 'side':
            asa_r = [(mx - 10, by + 1), (mx + 6, by - 5), (mx + 22, by - 2), (mx + 27, by - 8), (mx + 21, by + 3), (mx + 2, by + 4)]
            t.forma(H(asa_r), cor_b, seed=seed + 51, largura=3.4)
        else:
            # duas asas simetricas com pontinhas viradas para cima
            asa_l = [(mx, by - 1), (mx - 12, by - 6), (mx - 26, by - 2), (mx - 31, by - 8), (mx - 24, by + 3), (mx - 8, by + 4)]
            asa_r = [(mx, by - 1), (mx + 12, by - 6), (mx + 26, by - 2), (mx + 31, by - 8), (mx + 24, by + 3), (mx + 8, by + 4)]
            t.forma(H(asa_l), cor_b, seed=seed + 51, largura=3.2)
            t.forma(H(asa_r), cor_b, seed=seed + 52, largura=3.2)
    elif ficha.get('bigode'):
        t.forma(H(blob(mx, my - 10, 20, 6, seed=seed + 50, tremor=.1)), ficha.get('cor_cabelo', '#6b4a2f'), largura=3.6)

    t.salvar(caminho)
    return caminho


def matriz(px, ox, oy):
    return [[1 / px, 0, ox], [0, 1 / px, oy], [0, 0, 1]]


def asset(pasta, caminho, px, ox, oy):
    return {'path': Path(caminho).relative_to(pasta).as_posix(), 'sha256': sha(caminho), 'image_to_local': matriz(px, ox, oy)}


def montar(ficha, pasta, vistas):
    pasta = Path(pasta)
    seed = int(ficha.get('seed', 1))
    views = {}
    for vista in vistas:
        g = VISTAS[vista]
        (pasta / vista).mkdir(parents=True, exist_ok=True)
        body, cuffs = pintar_corpo(vista, ficha, seed, pasta)
        head = pintar_cabeca(vista, ficha, 'neutro', seed, pasta / vista / 'head.png')
        heads = {}
        for e in ficha.get('expressoes', []):
            if e == 'neutro':
                continue
            p = pintar_cabeca(vista, ficha, e, seed, pasta / vista / f'head-{e}.png')
            heads[e] = asset(pasta, p, HEAD_PX, HEAD_OX, HEAD_OY)
        arms = {}
        for side, a in g['arms'].items():
            p, outlet, centro = cuffs[side]
            arms[side] = {
                'socket': list(a['socket']), 'exit_normal': list(a['normal']), 'exit_center': centro,
                'outlet_segment': outlet, 'cuff_depth': 4, 'lengths': [64, 62], 'pole': a['pole'],
                'upper_angle_range_deg': list(a['upper']), 'elbow_bend_range_deg': [5, 115],
                'max_ik_offset': 80, 'ink_width': INK_LIMB, 'hand_radius': HAND_R,
                'depth': a['depth'], 'layer': a['layer'],
                'cuff': asset(pasta, p, BODY_PX, BODY_OX, BODY_OY), 'poses': a['poses'],
            }
        legs = {side: {'hip': list(h), 'ankle': list(k), 'lengths': [41, 41], 'ink_width': INK_LIMB,
                       'foot_size': [15, 5.5], 'foot_forward': 1, 'plant_y': 0} for side, (h, k) in g['legs'].items()}
        views[vista] = {
            'facing': {'front': 'forward', 'three_quarter': 'three-quarter right', 'side': 'profile right'}[vista],
            'sprites': {'body': asset(pasta, body, BODY_PX, BODY_OX, BODY_OY),
                        'head': asset(pasta, head, HEAD_PX, HEAD_OX, HEAD_OY), 'heads': heads},
            'arms': arms, 'legs': legs, 'ink_color': TINTA,
            'arm_depth_order': ['left', 'right'],
            'neck_attachment': {'mount_polygon': NECK, 'min_overlap_fraction': 0.9, 'min_overlap_thickness': 6.0},
        }
    doc = {
        'schema': 'b6-puppet/1', 'binding_version': 2,
        'character_id': ficha['id'], 'display_name': ficha.get('nome', ficha['id']),
        'coordinate_system': {'feet_origin': [0, 0], 'x': 'right', 'y': 'down', 'units': 'local painted stage pixels'},
        'views': views,
        'provenance': {'method': 'Pintado 100% por codigo (geradores/pintar_personagem_paris.py) a partir da ficha; nenhuma arte demo/protegida',
                       'ficha': ficha, 'new_ai_image_calls': 0, 'paid_calls': 0},
        'required_views': list(vistas),
    }
    (pasta / 'package.json').write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return pasta / 'package.json'


def checar(pasta):
    rt = Path(__file__).resolve().parents[2] / 'palito-b6-meme' / 'runtime'
    sys.path.insert(0, str(rt))
    import importlib.util
    spec = importlib.util.spec_from_file_location('b6_puppet_chk', rt / 'b6_puppet.py')
    m = importlib.util.module_from_spec(spec)
    sys.modules['b6_puppet_chk'] = m
    spec.loader.exec_module(m)
    return m.load_character(pasta)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ficha', type=Path)
    ap.add_argument('pasta', type=Path)
    ap.add_argument('--vistas', default='front,three_quarter,side')
    a = ap.parse_args()
    ficha = json.loads(a.ficha.read_text(encoding='utf-8'))
    a.pasta.mkdir(parents=True, exist_ok=True)
    vistas = [v for v in a.vistas.split(',') if v]
    pkg = montar(ficha, a.pasta, vistas)
    ch = checar(a.pasta)
    print(json.dumps({'pacote': str(pkg), 'personagem': ch.character_id, 'vistas': list(ch.views),
                      'expressoes': sorted(ch.views[vistas[0]].heads), 'binding_version': ch.binding_version,
                      'pescoco': 'ok'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
