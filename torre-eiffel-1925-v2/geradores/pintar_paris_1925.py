#!/usr/bin/env python3
"""Pinta o cenario de Paris 1925 (Torre Eiffel + predios Haussmann + Champ de Mars),
a mesa de bistro parisiense e o maco de notas/dinheiro no estilo guache B6.
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np

SKILL_SCRIPTS = Path(__file__).resolve().parents[2] / 'palito-b6-meme' / 'scripts'
sys.path.insert(0, str(SKILL_SCRIPTS))
from pintura_b6 import TINTA, Tela, blob, rgb  # noqa: E402

PX = 1.6
LARG, ALT = 1800, 1500
CHAO = 1000


def W(pts):
    return [(x * PX, y * PX) for x, y in pts]


def pintar_ceu(t, rng):
    ate = 900
    h = int(ate * PX * t.k)
    g = np.linspace(0, 1, h)[:, None]
    # Ceu dourado parisiense suave
    cor = rgb('#7cb7d9') * (1 - g) + rgb('#f7d8a8') * g
    t.rgb[:h] = cor[:, None, :]
    t.a[:h] = 1
    # Nuvens fofas de guache
    nuvens = [(220, 180), (540, 130), (920, 140), (1320, 170), (1600, 230), (700, 310), (1140, 290)]
    for i, (cx, cy) in enumerate(nuvens):
        for j in range(3):
            t.preencher(W(blob(cx + (j - 1) * 58, cy + (j % 2) * 12, 74 - j * 6, 30, seed=40 + i * 7 + j, tremor=.12)),
                        '#fcf5e8', seed=40 + i + j, luz=.06, sombra=.15, pigmento=.04)


def pintar_torre_eiffel(t, cx=900, base_y=872):
    """Torre Eiffel iconica em guache bronze-ferro, atras da praca."""
    ferro = '#8a6c5a'
    ferro_esc = '#664d40'
    ferro_claro = '#a78874'
    traco_cor = '#4e3932'

    # 1) Silhueta principal da parte superior (2o andar ate o topo)
    # Coordenadas em unidades do mundo (cx=900, topo~95, base~872)
    topo_y = 148
    andar2_y = 468
    andar1_y = 650

    # Antena/agulha do topo
    t.forma(W([(cx - 5, 92), (cx + 5, 92), (cx + 9, topo_y), (cx - 9, topo_y)]), ferro_esc, seed=101, largura=3.4, tinta=traco_cor)
    # Cúpula / mirante do topo
    t.forma(W([(cx - 18, topo_y), (cx + 18, topo_y), (cx + 22, topo_y + 30), (cx - 22, topo_y + 30)]), ferro, seed=102, largura=3.8, tinta=traco_cor)

    # Corpo afunilado (topo+30 ate andar2) com contorno curvo
    ys_up = np.linspace(topo_y + 30, andar2_y, 18)
    left_up, right_up = [], []
    for y in ys_up:
        u = (y - (topo_y + 30)) / (andar2_y - (topo_y + 30))
        hw = 17 + 44 * (u ** 1.55)
        left_up.append((cx - hw, y))
        right_up.append((cx + hw, y))
    t.forma(W(left_up + right_up[::-1]), ferro, seed=103, largura=4.2, tinta=traco_cor, luz=.22, sombra=.22)

    # Trelicas (X) no trecho superior
    for k in range(6):
        y0 = topo_y + 38 + k * 46
        y1 = min(andar2_y - 4, y0 + 44)
        u0 = (y0 - (topo_y + 30)) / (andar2_y - (topo_y + 30))
        u1 = (y1 - (topo_y + 30)) / (andar2_y - (topo_y + 30))
        w0 = 14 + 38 * (u0 ** 1.55)
        w1 = 14 + 38 * (u1 ** 1.55)
        t.traco(W([(cx - w0, y0), (cx + w1, y1)]), largura=2.4, cor=traco_cor, seed=110 + k)
        t.traco(W([(cx + w0, y0), (cx - w1, y1)]), largura=2.4, cor=traco_cor, seed=120 + k)
        t.traco(W([(cx - w1, y1), (cx + w1, y1)]), largura=2.4, cor=traco_cor, seed=130 + k)

    # Pernas entre 2o e 1o andar (dois pilares curvos abrindo para fora, com ceu no meio!)
    for s in (-1, 1):
        out_pts, in_pts = [], []
        for y in np.linspace(andar2_y + 12, andar1_y, 10):
            u = (y - andar2_y) / (andar1_y - andar2_y)
            x_out = cx + s * (64 + 62 * (u ** 1.25))
            x_in = cx + s * (26 + 44 * (u ** 1.25))
            out_pts.append((x_out, y))
            in_pts.append((x_in, y))
        pol = out_pts + in_pts[::-1] if s > 0 else out_pts[::-1] + in_pts
        t.forma(W(pol), ferro, seed=140 + s, largura=4.0, tinta=traco_cor, luz=.2, sombra=.25)
        # Trelica nas pernas do meio
        for k in range(3):
            y0 = andar2_y + 20 + k * 52
            y1 = min(andar1_y - 4, y0 + 50)
            u0 = (y0 - andar2_y) / (andar1_y - andar2_y)
            u1 = (y1 - andar2_y) / (andar1_y - andar2_y)
            xo0, xi0 = cx + s * (64 + 62 * (u0 ** 1.25)), cx + s * (26 + 44 * (u0 ** 1.25))
            xo1, xi1 = cx + s * (64 + 62 * (u1 ** 1.25)), cx + s * (26 + 44 * (u1 ** 1.25))
            t.traco(W([(xo0, y0), (xi1, y1)]), largura=2.4, cor=traco_cor, seed=150 + k + s)
            t.traco(W([(xi0, y0), (xo1, y1)]), largura=2.4, cor=traco_cor, seed=160 + k + s)

    # Base: duas pernas largas ate o chao + o famoso arco central (bem aberto atras dos atores!)
    for s in (-1, 1):
        out_pts, in_pts = [], []
        for y in np.linspace(andar1_y + 16, base_y, 12):
            u = (y - andar1_y) / (base_y - andar1_y)
            x_out = cx + s * (128 + 94 * (u ** 1.2))
            x_in = cx + s * (70 + 78 * (u ** 1.15))
            out_pts.append((x_out, y))
            in_pts.append((x_in, y))
        pol = out_pts + in_pts[::-1] if s > 0 else out_pts[::-1] + in_pts
        t.forma(W(pol), ferro, seed=170 + s, largura=4.4, tinta=traco_cor, luz=.18, sombra=.24)
        for k in range(3):
            y0 = andar1_y + 24 + k * 64
            y1 = min(base_y - 6, y0 + 62)
            u0 = (y0 - andar1_y) / (base_y - andar1_y)
            u1 = (y1 - andar1_y) / (base_y - andar1_y)
            xo0, xi0 = cx + s * (128 + 94 * (u0 ** 1.2)), cx + s * (70 + 78 * (u0 ** 1.15))
            xo1, xi1 = cx + s * (128 + 94 * (u1 ** 1.2)), cx + s * (70 + 78 * (u1 ** 1.15))
            t.traco(W([(xo0, y0), (xi1, y1)]), largura=2.6, cor=traco_cor, seed=180 + k + s)
            t.traco(W([(xi0, y0), (xo1, y1)]), largura=2.6, cor=traco_cor, seed=190 + k + s)

    # Arco decorativo gracioso sob o 1o andar (alto, acima das cabecas)
    arch_top = []
    arch_bot = []
    for a in np.linspace(math.pi * 0.14, math.pi * 0.86, 22):
        ax = cx - 115 * math.cos(a)
        ay_b = andar1_y + 110 - 82 * math.sin(a)
        ay_t = andar1_y + 18
        arch_top.append((ax, ay_t))
        arch_bot.append((ax, ay_b))
    t.forma(W(arch_top + arch_bot[::-1]), ferro_claro, seed=201, largura=3.4, tinta=traco_cor, luz=.2, sombra=.18)

    # Plataformas (2o andar e 1o andar) por cima para fechar as juncoes
    t.forma(W([(cx - 76, andar2_y - 10), (cx + 76, andar2_y - 10), (cx + 72, andar2_y + 16), (cx - 72, andar2_y + 16)]),
            ferro_esc, seed=205, largura=4.2, tinta=traco_cor)
    t.forma(W([(cx - 144, andar1_y - 12), (cx + 144, andar1_y - 12), (cx + 138, andar1_y + 20), (cx - 138, andar1_y + 20)]),
            ferro_esc, seed=206, largura=4.4, tinta=traco_cor)
    # Detalhe de arcos na balaustrada do 1o andar
    for xk in np.linspace(cx - 122, cx + 122, 11):
        t.traco(W([(xk, andar1_y - 8), (xk, andar1_y + 16)]), largura=2.2, cor='#c7aa94', seed=int(xk))


def predio_haussmann(t, rng, x0, x1, topo, base, cor, placa=None, seed=0):
    # Telhado mansarda cinza-azulado parisiense
    t.forma(W([(x0 + 14, topo - 82), (x1 - 14, topo - 82), (x1 + 6, topo + 4), (x0 - 6, topo + 4)]),
            '#5b6d7e', seed=seed + 1, largura=4.8, luz=.2, sombra=.25)
    # Aguas-furtadas no telhado
    larg = x1 - x0
    nd = max(2, int(larg // 120))
    for c in range(nd):
        dx = x0 + (c + .5) * larg / nd
        t.forma(W([(dx - 20, topo - 62), (dx + 20, topo - 62), (dx + 20, topo - 12), (dx - 20, topo - 12)]),
                '#d9ccb4', seed=seed + 5 + c, largura=3.6)
        t.forma(W([(dx - 13, topo - 54), (dx + 13, topo - 54), (dx + 13, topo - 18), (dx - 13, topo - 18)]),
                '#6f8fa6', seed=seed + 9 + c, largura=2.8, luz=.35)
    # Fachada de pedra calcarea
    t.forma(W([(x0, topo), (x1, topo), (x1, base), (x0, base)]), cor, seed=seed, largura=5.0)
    # Cornija horizontal
    t.forma(W([(x0 - 8, topo - 6), (x1 + 8, topo - 6), (x1 + 6, topo + 12), (x0 - 6, topo + 12)]),
            '#f2e6cf', seed=seed + 2, largura=4.0)
    cols = max(2, int(larg // 95))
    loja = base - 155
    ys = list(np.arange(topo + 42, loja - 75, 118))
    for row, y in enumerate(ys):
        # Sacada de ferro forjado continua no penultimo andar
        for c in range(cols):
            wx = x0 + (c + .5) * larg / cols
            t.forma(W([(wx - 22, y), (wx + 22, y), (wx + 22, y + 66), (wx - 22, y + 66)]),
                    '#6e8fa8', seed=seed + 10 + row * 7 + c, largura=3.8, luz=.35)
            t.traco(W([(wx, y + 2), (wx, y + 64)]), largura=2.6, seed=seed + c)
            t.traco(W([(wx - 20, y + 32), (wx + 20, y + 32)]), largura=2.6, seed=seed + c + 1)
            # Venezianas
            for s in (-1, 1):
                t.forma(W([(wx + s * 24, y), (wx + s * 36, y), (wx + s * 36, y + 66), (wx + s * 24, y + 66)]),
                        '#5c7c73' if seed % 2 else '#8a6b54', seed=seed + 30 + c, largura=2.6)
            # Gradil da sacadinha
            t.traco(W([(wx - 28, y + 48), (wx + 28, y + 48)]), largura=3.0, cor='#363a42', seed=seed + row + c)
            t.traco(W([(wx - 28, y + 66), (wx + 28, y + 66)]), largura=3.4, cor='#363a42', seed=seed + row + c + 3)

    # Terreo: cafe/bistro parisiense
    t.forma(W([(x0 + 16, loja + 30), (x1 - 16, loja + 30), (x1 - 16, base), (x0 + 16, base)]), rgb(cor) * .60, seed=seed + 40, largura=4.5)
    t.forma(W([(x0 + 30, loja + 48), (x1 - 84, loja + 48), (x1 - 84, base - 8), (x0 + 30, base - 8)]), '#a9c7cf', seed=seed + 41, largura=3.8, luz=.4)
    t.forma(W([(x1 - 74, loja + 40), (x1 - 28, loja + 40), (x1 - 28, base), (x1 - 74, base)]), '#734937', seed=seed + 42, largura=4.0)
    # Toldo listrado
    n = max(4, int(larg // 38))
    for k in range(n):
        a = x0 + 4 + k * (larg - 8) / n
        b = a + (larg - 8) / n
        cor_t = '#f4ead6' if k % 2 else ('#b83d39' if seed % 2 else '#336b5c')
        t.forma(W([(a, loja), (b, loja), (b + 5, loja + 38), (a + 5, loja + 38)]), cor_t, seed=seed + 60 + k, largura=2.8)
    t.traco(W([(x0 + 4, loja + 38), (x1 + 2, loja + 38)]), largura=4.4)
    if placa:
        pw = min(larg - 36, 32 * len(placa) + 46)
        cxp = (x0 + x1) / 2
        t.forma(W([(cxp - pw / 2, loja - 66), (cxp + pw / 2, loja - 66), (cxp + pw / 2, loja - 14), (cxp - pw / 2, loja - 14)]),
                '#f5e6c4', seed=seed + 70, largura=4.4)
        t.texto(placa, cxp * PX, (loja - 40) * PX, 30 * PX, '#4d2724')


def arbusto(t, x, y, s, cor, seed):
    for j in range(4):
        t.forma(W(blob(x + (j - 1.5) * 26 * s, y - 20 * s - (j % 2) * 14 * s, 34 * s, 30 * s, seed=seed + j, tremor=.1)),
                cor, seed=seed + j, largura=3.4)


def poste_paris(t, x, seed):
    # Poste parisiense classico verde-escuro com lanterna quente
    t.forma(W([(x - 7, 560), (x + 7, 560), (x + 11, 902), (x - 11, 902)]), '#2f4542', seed=seed, largura=3.2)
    t.forma(W([(x - 16, 865), (x + 16, 865), (x + 20, 904), (x - 20, 904)]), '#2f4542', seed=seed + 1, largura=3.2)
    t.forma(W(blob(x, 540, 24, 30, seed=seed, tremor=.04)), '#fae19c', seed=seed, largura=3.8, luz=.45)
    t.forma(W([(x - 28, 514), (x + 28, 514), (x + 16, 496), (x - 16, 496)]), '#2f4542', seed=seed + 2, largura=3.2)


def pintar_chao_paris(t, rng):
    # Gramado distante do Champ de Mars (faixa fina ao fundo da torre)
    t.forma(W([(-20, 845), (LARG + 20, 845), (LARG + 20, 895), (-20, 895)]), '#8ab06e', seed=31, largura=3.5, luz=.15)
    # Calcada de pedra parisiense
    t.forma(W([(-20, 888), (LARG + 20, 888), (LARG + 20, 934), (-20, 934)]), '#d9c5a6', seed=32, largura=4.0)
    # Esplanada quente onde ficam os personagens (CHAO = 1000)
    t.forma(W([(-20, 934), (LARG + 20, 934), (LARG + 20, ALT + 20), (-20, ALT + 20)]), '#e4ba8c', seed=33, largura=0, luz=.12, sombra=.06)
    for i in range(75):
        y = rng.uniform(950, 1120)
        x = rng.uniform(0, LARG)
        w = rng.uniform(35, 105) * (0.6 + (y - 934) / 800)
        t.traco(W([(x - w, y + rng.uniform(-5, 5)), (x, y + rng.uniform(-3, 3)), (x + w, y + rng.uniform(-5, 5))]),
                largura=2.0, cor='#ba8d64', seed=300 + i, tremor=.8)
    for x in range(0, LARG, 62):
        t.traco(W([(x, 890), (x + 4, 932)]), largura=2.2, cor='#ac9474', seed=x)
    # Meio-fio e paralelepipedo parisiense em primeiro plano
    t.forma(W([(-20, 1132), (LARG + 20, 1132), (LARG + 20, 1154), (-20, 1154)]), '#cfb490', seed=34, largura=4.0)
    t.forma(W([(-20, 1154), (LARG + 20, 1154), (LARG + 20, ALT + 20), (-20, ALT + 20)]), '#8e827d', seed=35, largura=0, luz=.1, sombra=.06)
    for i in range(55):
        x, y = rng.uniform(0, LARG), rng.uniform(1170, ALT - 12)
        t.traco(W([(x - 28, y), (x + 28, y + rng.uniform(-3, 3))]), largura=2.2, cor='#746762', seed=400 + i, tremor=.6)


def pintar_placa_paris_1925(t):
    """Placa charmosa de rua parisiense 'PARIS 1925' posicionada na parte superior
    para o plano de abertura descer da Torre Eiffel + placa ate os dois personagens."""
    # Placa azul esmaltada classica de Paris no predio esquerdo alto
    x0, y0, x1, y1 = 560, 290, 770, 355
    # Vamos por uma faixa/placa limpa no alto a esquerda da torre (visivel no plano 1!)
    t.forma(W([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), '#25446b', seed=501, largura=4.8, luz=.15, sombra=.18)
    t.contorno(W([(x0 + 8, y0 + 8), (x1 - 8, y0 + 8), (x1 - 8, y1 - 8), (x0 + 8, y1 - 8)]), cor='#e8e2d2', largura=2.6, seed=502)
    t.texto('PARIS 1925', ((x0 + x1) / 2) * PX, ((y0 + y1) / 2 + 1) * PX, 28 * PX, '#f7f2e6')


def gerar_mundo(out: Path):
    rng = np.random.default_rng(1925)
    t = Tela(LARG * PX, ALT * PX, escala=1)
    pintar_ceu(t, rng)

    # Torre Eiffel ao centro-fundo
    pintar_torre_eiffel(t, cx=900, base_y=874)

    # Predios Haussmann nas laterais (deixando o centro aberto para a Torre Eiffel!)
    predio_haussmann(t, rng, -30, 280, 260, 888, '#e8d4b2', placa='CAFÉ', seed=10)
    predio_haussmann(t, rng, 276, 560, 320, 888, '#dfbe94', placa='BISTRÔ', seed=23)
    predio_haussmann(t, rng, 1245, 1540, 305, 888, '#e6cfb0', placa='PARIS', seed=37)
    predio_haussmann(t, rng, 1536, 1835, 250, 888, '#d7aa86', placa='HOTEL', seed=49)

    # Arvores/arbustos do Champ de Mars emoldurando a base da torre (longe de x=900)
    for tx, sc, cor in [(595, 1.45, '#5b925b'), (685, 1.15, '#6ca368'), (1115, 1.15, '#6ca368'), (1205, 1.45, '#5b925b')]:
        t.forma(W([(tx - 8, 760), (tx + 8, 760), (tx + 12, 878), (tx - 12, 878)]), '#6f4c36', seed=tx, largura=3.0)
        arbusto(t, tx, 780, sc, cor, seed=tx + 7)

    # Placa azul parisiense "PARIS 1925" na lateral do predio/alto esquerdo perto da torre
    pintar_placa_paris_1925(t)

    # Chao e postes nas laterais
    pintar_chao_paris(t, rng)
    poste_paris(t, 335, seed=701)
    poste_paris(t, 1465, seed=702)

    t.granulado(5, seed=1925)
    t.salvar(out)
    meta = {
        'arquivo': out.name, 'px_por_unidade': PX, 'largura': LARG, 'altura': ALT, 'chao_y': CHAO,
        'regioes_x': {'esquerda': LARG * .2, 'centro': LARG * .5, 'direita': LARG * .8},
        'nota': 'Paris 1925 com Torre Eiffel pintada em guache B6; pes em y=1000',
    }
    out.with_suffix('.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('mundo salvo:', out)


def gerar_mesa(out: Path):
    """Mesinha alta de bistro parisiense (altura ~142 u quando largura = 150 u, para o dinheiro pousar certinho no tampo)."""
    t = Tela(300, 290, escala=2)
    # Tampo de madeira
    t.forma([(10, 10), (290, 10), (278, 42), (22, 42)], '#9c5d3a', seed=11, largura=5.0, luz=.2, sombra=.2)
    t.traco([(36, 24), (165, 23)], largura=3.0, cor='#784226', seed=12)
    # Pes altos de ferro forjado estilo bistro parisiense
    for x in (40, 244):
        t.forma([(x, 40), (x + 16, 40), (x + 14, 282), (x + 2, 282)], '#3a424a', seed=20 + x, largura=4.2)
    # Travessas de ferro
    t.traco([(48, 120), (252, 120)], largura=4.5, cor='#3a424a', seed=25)
    t.traco([(48, 224), (252, 224)], largura=4.5, cor='#3a424a', seed=26)
    im = t.imagem()
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, optimize=True)
    print('mesa salva:', out, im.size)


def gerar_dinheiro(out: Path):
    """Maco gordo de notas/dinheiro com cinta dourada (recortado sem borda transparente)."""
    t = Tela(220, 150, escala=2)
    # Pilha lateral (espessura do maco)
    t.forma([(14, 40), (206, 40), (206, 128), (14, 128)], '#5d8e58', seed=31, largura=5.0)
    # Nota do topo
    t.forma([(14, 24), (206, 24), (206, 112), (14, 112)], '#87be7d', seed=32, largura=5.2, luz=.2, sombra=.18)
    # Moldura interna da nota
    t.contorno([(28, 36), (192, 36), (192, 100), (28, 100)], cor='#457042', largura=3.2, seed=33)
    # Cinta dourada no meio segurando o maco
    t.forma([(88, 22), (132, 22), (132, 130), (88, 130)], '#e5b84b', seed=34, largura=4.2, luz=.22, sombra=.2)
    # Medalhao com $ bem legivel
    t.elipse(110, 68, 25, 25, '#f6e7b8', contorno='#7d5c24', largura=3.2, seed=35)
    t.texto('$', 110, 70, 36, '#396136')
    # Risquinhos de folhas na lateral
    for y in (118, 123):
        t.traco([(20, y), (84, y)], largura=2.2, cor='#3f663b', seed=y)
        t.traco([(136, y), (200, y)], largura=2.2, cor='#3f663b', seed=y + 5)
    im = t.imagem()
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, optimize=True)
    print('dinheiro salvo:', out)


def main():
    base = Path(__file__).resolve().parents[1] / 'art'
    gerar_mundo(base / 'mundo.png')
    gerar_mesa(base / 'mesa.png')
    gerar_dinheiro(base / 'dinheiro.png')


if __name__ == '__main__':
    main()
