#!/usr/bin/env python3
"""Pinta um personagem NOVO do estilo B6 por codigo e cria o pacote b6-puppet/1.

Sai um pacote pronto para o runtime (binding_version 2): corpo e cabeca
separados por vista (frente, tres quartos, perfil), cabecas extras por
expressao, mascaras de manga (cuff) e o encaixe de pescoco (neck_attachment)
que o runtime exige para historia nova. Nada e copiado de arte demo.

Uso:
    python scripts/pintar_personagem.py ficha.json PROJETO/characters/<id>

ficha.json (exemplo):
{
  "id": "vendedor", "nome": "Seu Ze",
  "cabelo": "curto",            # curto | topete | careca | coque | bone | franja
  "cor_cabelo": "#6b4a2f",
  "roupa": "#c2413b",           # casaco/colete
  "camisa": "#f1e3c6",
  "gravata": "#2f6f5e",         # ou null
  "botoes": "#e2a33a",
  "bochecha": true,
  "bigode": false,
  "oculos": false,
  "expressoes": ["sorriso", "bravo", "chocado", "desconfiado"],
  "seed": 3
}
A cabeca padrao (sem variante) e a expressao 'neutro' (olhar de meme meio fechado).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pintura_b6 import TINTA, Tela, blob  # noqa: E402

CABECA = '#f8f3ef'
INK_LIMB = 4.4      # traco dos membros (unidades locais, cabeca ~170 de largura)
HAND_R = 7.8

# ---- geometria fixa das vistas (unidades locais, pes em y=0, y para baixo) ----
# soquetes = onde o braco sai da manga; normal = direcao da saida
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

# telas (imagem -> local): corpo 3 px/unidade, cabeca 2 px/unidade
BODY_PX, BODY_OX, BODY_OY, BODY_W = 3, -90, -270, 540
HEAD_PX, HEAD_OX, HEAD_OY, HEAD_W, HEAD_H = 2, -100, -399, 400, 356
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
    if np.cross(np.r_[b - a, 0], np.r_[q2 - b, 0])[2] < 0:  # mantem orientacao estavel
        pass
    return pol, [list(map(float, a)), list(map(float, b))], [float(c[0]), float(c[1])]


# ---------------------------------------------------------------------------
def pintar_corpo(vista, ficha, seed, pasta):
    g = VISTAS[vista]
    roupa, camisa = ficha.get('roupa', '#c2413b'), ficha.get('camisa', '#f1e3c6')
    t = Tela(BODY_W, BODY_W, escala=2)
    P = lambda pts: [bpx(p) for p in pts]  # noqa: E731
    mangas = {}
    # manga de tras primeiro (fica atras do tronco)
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
    cx = ab[2][0]
    # lapela, botoes, bolso
    t.traco(P([ab[0], (cx, ab[2][1])]), largura=4.8, seed=seed + 5)
    t.traco(P([ab[1], (cx, ab[2][1])]), largura=4.8, seed=seed + 6)
    t.traco(P([(cx, ab[2][1]), (cx + (2 if vista == 'front' else 4), -100)]), largura=4.2, seed=seed + 7)
    for y in (-176, -146):
        t.ponto(*bpx((cx + 6, y)), 12, ficha.get('botoes', '#e2a33a'))
        t.ponto(*bpx((cx + 6, y)), 4.5, TINTA)
    bx = -48 if vista == 'front' else (-34 if vista == 'three_quarter' else -20)
    t.contorno(P([(bx, -150), (bx + 22, -150), (bx + 22, -132), (bx, -132)]), largura=3.8, seed=seed + 8)
    for side in ordem:
        if g['arms'][side]['layer'] == 'front':
            t.forma(P(mangas[side][0]), roupa, seed=seed + 12, largura=5.8)
    t.granulado(4, seed)
    out = pasta / vista / 'body.png'
    im = t.salvar(out)
    alpha = np.asarray(im)[:, :, 3]
    # cuffs: so a ponta real da manga, dentro do alfa pintado do corpo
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


# ---------------------------------------------------------------------------
def pintar_cabeca(vista, ficha, expressao, seed, caminho):
    g = VISTAS[vista]
    dx = g['face_dx']
    t = Tela(HEAD_W, HEAD_H, escala=2)
    H = lambda pts: [hpx(p) for p in pts]  # noqa: E731
    cab = ficha.get('cabelo', 'curto')
    cor_cab = ficha.get('cor_cabelo', '#6b4a2f')
    cx = dx * .25
    # topete/coque ficam atras do contorno superior
    if cab == 'topete':
        t.forma(H(blob(cx + 6, -362, 62, 26, seed=seed + 3, tremor=.08)), cor_cab, seed=seed + 3, largura=5.4)
    if cab == 'coque':
        t.forma(H(blob(cx - 8, -380, 22, 16, seed=seed + 4, tremor=.05)), cor_cab, seed=seed + 4, largura=5.4)
    contorno_cab = blob(cx, -300, 84, 76, n=56, tremor=.035, seed=seed, achatar_base=.12)
    if vista == 'side':  # nariz de perfil
        contorno_cab = [(x + (6 * math.exp(-((y + 290) / 10) ** 2) if x > 40 else 0), y) for x, y in contorno_cab]
    mh = t.preencher(H(contorno_cab), CABECA, seed=seed, luz=.10, sombra=.42, pigmento=.03, direcao_luz=(-.4, -1))
    # cabelo = parte de cima da cabeca, recortada pela propria cabeca
    if cab not in ('careca',):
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
        if vista != 'front':  # cabelo de tras aparece mais
            lados = lados | ((rel < -.35) & (ly < -300 + 30 * (rel + .35)))
        cap = (ly < franja) | lados
        cor = '#5a6a8c' if cab == 'bone' else cor_cab
        t.preencher(None, cor, seed=seed + 5, luz=.18, sombra=.2, mascara=mh * cap)
        if cab == 'bone':
            # aba do bone: na frente centrada; de lado aponta para onde ele olha (cabe na tela da cabeca: x <= 96)
            x0, x1 = (cx - 50, cx + 60) if vista == 'front' else (cx - 10, 94)
            t.forma(H([(x0, -336), (x1, -338), (x1 + 2, -326), (x0 + 4, -326)]), '#4a5878', seed=seed + 6, largura=5.4)
        else:
            xs = np.linspace(cx - 70, cx + 70, 24)
            t.traco(H([(x, -334 + 6 * math.sin((x - cx) / 84 * 9 + seed) + (18 if cab == 'franja' else 0)) for x in xs]), largura=4.3, seed=seed + 9)
    elif cab == 'careca':
        for s in (-1, 1):
            if vista != 'front' and s > 0:
                continue
            t.forma(H(blob(cx + s * 79, -290, 7, 15, seed=seed + 7 + s, tremor=.1)), ficha.get('cor_cabelo', '#9a9a9a'), seed=seed, largura=3.2)
    t.contorno(H(contorno_cab), TINTA, 6.4, seed=seed + 1)

    # ---- rosto ----
    olhos = [cx + o for o in g['olhos']]
    ye = -300
    e = expressao or 'neutro'
    if ficha.get('bochecha', True):
        for ox in olhos:
            t.elipse(*hpx((ox + (10 if ox > cx else -10) * (1 if vista == 'front' else .4), -276)), 22, 12, '#f2b7b2')
    for i, ox in enumerate(olhos):
        lado = -1 if (len(olhos) == 2 and i == 0) else 1
        if e == 'chocado':
            t.elipse(*hpx((ox, ye)), 11 * HEAD_PX / 2 * 2, 12 * HEAD_PX / 2 * 2, '#ffffff', contorno=TINTA, largura=4.7, seed=seed + i)
            t.ponto(*hpx((ox + 1, ye + 1)), 7.5, TINTA)
            t.traco(H([(ox - 10, ye - 22), (ox, ye - 27), (ox + 10, ye - 22)]), largura=5.0, seed=seed + 20 + i)
            continue
        px = 2.5 if e == 'desconfiado' else 0
        t.ponto(*hpx((ox + px, ye + 1)), 11, TINTA)
        if e == 'neutro':  # palpebra de meme
            t.traco(H([(ox - 11, ye - 3 + lado * .5), (ox + 11, ye - 4 - lado * .5)]), largura=5.8, seed=seed + 30 + i)
            t.traco(H([(ox - 12, ye - 15), (ox + 10, ye - 17 + lado * 2)]), largura=5.0, seed=seed + 40 + i)
        elif e == 'sorriso':
            t.traco(H([(ox - 12, ye - 13), (ox, ye - 19), (ox + 12, ye - 14)]), largura=5.4, seed=seed + 40 + i)
        elif e == 'bravo':
            inc = 7 * (1 if (len(olhos) == 1 or i == 1) else -1)
            t.traco(H([(ox - 12, ye - 16 - inc), (ox + 12, ye - 16 + inc)]), largura=6.5, seed=seed + 40 + i)
        elif e == 'desconfiado':
            t.traco(H([(ox - 11, ye - 4), (ox + 11, ye - 4)]), largura=5.8, seed=seed + 30 + i)
            up = 7 if i == len(olhos) - 1 else 0
            t.traco(H([(ox - 12, ye - 16 - up), (ox + 11, ye - 19 - up)]), largura=5.0, seed=seed + 40 + i)
        elif e == 'triste':
            t.traco(H([(ox - 11, ye - 18 + 5 * lado), (ox + 11, ye - 18 - 5 * lado)]), largura=5.0, seed=seed + 40 + i)
    if ficha.get('oculos'):
        for ox in olhos:
            t.contorno(H(blob(ox, ye, 15, 13, n=28, tremor=.02, seed=seed)), TINTA, 4.6, seed=seed)
        if len(olhos) == 2:
            t.traco(H([(olhos[0] + 15, ye), (olhos[1] - 15, ye)]), largura=4.3)
    mx = cx + (dx * .9 if vista != 'front' else 0) + (8 if vista == 'side' else 0)
    my = -266
    if ficha.get('bigode'):
        t.forma(H(blob(mx, my - 9, 20, 6, seed=seed + 50, tremor=.1)), ficha.get('cor_cabelo', '#6b4a2f'), largura=3.6)
    if e == 'neutro':
        t.traco(H([(mx - 16, my + 1), (mx, my + 2), (mx + 16, my - 4)]), largura=5.4, seed=seed + 60)
    elif e == 'sorriso':
        boca = [(mx - 26, my - 8), (mx + 26, my - 10), (mx + 18, my + 6), (mx, my + 12), (mx - 18, my + 6)]
        t.forma(H(boca), '#ffffff', seed=seed + 61, largura=5.4, luz=.05, sombra=.05)
        for k in (-8, 6):
            t.traco(H([(mx + k, my - 9), (mx + k, my + 2)]), largura=3.6, seed=seed + 62 + k)
    elif e == 'bravo':
        t.traco(H([(mx - 18, my + 6), (mx, my - 3), (mx + 18, my + 6)]), largura=6.1, seed=seed + 63)
    elif e == 'chocado':
        t.forma(H(blob(mx, my + 2, 10, 14, seed=seed + 64, tremor=.05)), '#4a2a2a', seed=seed + 64, largura=4.7, luz=.05, sombra=.05)
    elif e == 'desconfiado':
        t.traco(H([(mx - 6, my), (mx + 14, my - 2)]), largura=5.4, seed=seed + 65)
    elif e == 'triste':
        t.traco(H([(mx - 14, my + 5), (mx, my - 1), (mx + 14, my + 5)]), largura=5.4, seed=seed + 66)
    else:
        t.traco(H([(mx - 12, my), (mx + 12, my)]), largura=5.4, seed=seed + 67)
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
        'provenance': {'method': 'Pintado 100% por codigo (scripts/pintar_personagem.py) a partir da ficha; nenhuma arte demo/protegida',
                       'ficha': ficha, 'new_ai_image_calls': 0, 'paid_calls': 0},
        'required_views': list(vistas),
    }
    (pasta / 'package.json').write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return pasta / 'package.json'


def checar(pasta):
    """Carrega com o runtime B6 real (mesmas regras do render)."""
    rt = Path(__file__).resolve().parents[1] / 'runtime'
    sys.path.insert(0, str(rt))
    import importlib.util
    spec = importlib.util.spec_from_file_location('b6_puppet_chk', rt / 'b6_puppet.py')
    m = importlib.util.module_from_spec(spec)
    sys.modules['b6_puppet_chk'] = m
    spec.loader.exec_module(m)
    ch = m.load_character(pasta)
    return ch


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('ficha', type=Path)
    ap.add_argument('pasta', type=Path)
    ap.add_argument('--vistas', default='front,three_quarter,side')
    a = ap.parse_args()
    ficha = json.loads(a.ficha.read_text(encoding='utf-8'))
    if a.pasta.exists() and any(a.pasta.iterdir()):
        ap.error('Pasta do personagem ja existe; escolha outra ou apague a antiga')
    a.pasta.mkdir(parents=True, exist_ok=True)
    vistas = [v for v in a.vistas.split(',') if v]
    pkg = montar(ficha, a.pasta, vistas)
    ch = checar(a.pasta)
    print(json.dumps({'pacote': str(pkg), 'personagem': ch.character_id, 'vistas': list(ch.views),
                      'expressoes': sorted(ch.views[vistas[0]].heads), 'binding_version': ch.binding_version,
                      'pescoco': 'ok'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
