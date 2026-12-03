#!/usr/bin/env python3
"""Pincel do estilo B6 (meme dinamico, mundo pintado), tudo por codigo.

Funcoes pequenas para pintar arte nova com cara de guache/aquarela fosca:
preenchimento com pigmento irregular, luz quente suave, sombra lilas na borda,
contorno de tinta marrom com pressao variavel e tremidinho de mao.

Uso tipico (dentro de pintar_personagem.py / pintar_cenario.py ou de um script
escrito pelo Claude para a historia):

    from pintura_b6 import Tela
    t = Tela(800, 600, escala=2)              # desenha em 2x e reduz no fim
    t.forma(poligono, '#3f6f5a', seed=3)      # preenche + contorna
    t.traco([(10,10),(200,40)], largura=4)    # linha de tinta
    t.salvar('saida.png')

Coordenadas sempre em pixels da imagem final (a Tela cuida do 2x).
Nada aqui chama rede, IA ou API paga.
"""
from __future__ import annotations

import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageColor

TINTA = '#3a2626'      # marrom escuro do contorno B6
LILAS = (122, 92, 150)  # sombra suave
LUZ = (255, 236, 200)   # luz quente


def rgb(cor):
    if isinstance(cor, str):
        return np.array(ImageColor.getrgb(cor)[:3], float)
    return np.array(cor[:3], float)


def ruido(h, w, seed, tamanho=40.0, oitavas=3):
    """Ruido suave em [-1,1] (pigmento irregular)."""
    rng = np.random.default_rng(seed)
    total = np.zeros((h, w), np.float32)
    amp = 1.0
    soma = 0.0
    for o in range(oitavas):
        s = max(2, int(tamanho / (2 ** o)))
        small = rng.standard_normal((h // s + 3, w // s + 3)).astype(np.float32)
        big = cv2.resize(small, (w + 3 * s, h + 3 * s), interpolation=cv2.INTER_CUBIC)[:h, :w]
        total += amp * big
        soma += amp
        amp *= .5
    total /= soma
    return np.clip(total / (np.abs(total).max() + 1e-6), -1, 1)


def blob(cx, cy, rx, ry, n=48, tremor=0.04, seed=0, achatar_base=0.0):
    """Contorno irregular de 'bolinha' (cabeca de meme, nuvem, arbusto)."""
    rng = np.random.default_rng(seed)
    fases = rng.uniform(0, 2 * math.pi, 3)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 1 + tremor * (math.sin(3 * a + fases[0]) * .6 + math.sin(5 * a + fases[1]) * .3 + math.sin(2 * a + fases[2]) * .4)
        x = cx + rx * r * math.cos(a)
        y = cy + ry * r * math.sin(a)
        if achatar_base and math.sin(a) > 0:
            y = cy + (y - cy) * (1 - achatar_base * math.sin(a) ** 4)
        pts.append((x, y))
    return pts


def densificar(pts, passo, fechado=True):
    pts = [np.asarray(p, float) for p in pts]
    seq = pts + ([pts[0]] if fechado else [])
    out = []
    for a, b in zip(seq[:-1], seq[1:]):
        n = max(1, int(np.linalg.norm(b - a) / passo))
        for k in range(n):
            out.append(a + (b - a) * k / n)
    if not fechado:
        out.append(seq[-1])
    return np.array(out)


class Tela:
    """Canvas RGBA em supersample. Tudo em pixels da imagem final."""

    def __init__(self, largura, altura, escala=2, fundo=None):
        self.w, self.h, self.k = int(largura), int(altura), int(escala)
        W, H = self.w * self.k, self.h * self.k
        self.rgb = np.zeros((H, W, 3), np.float32)
        self.a = np.zeros((H, W), np.float32)
        if fundo is not None:
            self.rgb[:] = rgb(fundo)
            self.a[:] = 1

    # ---- utilidades -------------------------------------------------------
    def _pts(self, pts):
        return np.round(np.asarray(pts, float) * self.k * 4).astype(np.int32)  # 2 bits de subpixel

    def mascara(self, pts):
        m = np.zeros(self.a.shape, np.uint8)
        cv2.fillPoly(m, [self._pts(pts)], 255, cv2.LINE_AA, shift=2)
        return m.astype(np.float32) / 255

    def compor(self, cor_img, alfa, caixa=None):
        """Compoe por cima. caixa=(y0,y1,x0,x1) limita a regiao (rapido)."""
        if caixa is None:
            nz = np.nonzero(alfa > 0)
            if not len(nz[0]):
                return
            caixa = (nz[0].min(), nz[0].max() + 1, nz[1].min(), nz[1].max() + 1)
            alfa = alfa[caixa[0]:caixa[1], caixa[2]:caixa[3]]
            if cor_img.ndim == 3 and cor_img.shape[:2] == self.a.shape:
                cor_img = cor_img[caixa[0]:caixa[1], caixa[2]:caixa[3]]
        y0, y1, x0, x1 = caixa
        al = np.clip(alfa, 0, 1)[..., None]
        reg = self.rgb[y0:y1, x0:x1]
        self.rgb[y0:y1, x0:x1] = cor_img * al + reg * (1 - al)
        self.a[y0:y1, x0:x1] = al[..., 0] + self.a[y0:y1, x0:x1] * (1 - al[..., 0])

    # ---- pintura ----------------------------------------------------------
    def preencher(self, pts, cor, seed=0, luz=0.18, sombra=0.22, pigmento=0.07, direcao_luz=(-0.6, -0.8), mascara=None):
        """Preenche com pigmento irregular, luz quente e sombra lilas na borda."""
        m = self.mascara(pts) if mascara is None else mascara
        if m.max() <= 0:
            return m
        ys, xs = np.nonzero(m > 0)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = m[y0:y1, x0:x1]
        hh, ww = sub.shape
        base = rgb(cor)
        n = ruido(hh, ww, seed, tamanho=max(8, min(hh, ww) / 5))
        fino = ruido(hh, ww, seed + 99, tamanho=6 * self.k, oitavas=2)
        # luz em gradiente na direcao escolhida
        gy, gx = np.mgrid[0:hh, 0:ww].astype(np.float32)
        dx, dy = direcao_luz
        proj = (gx / max(ww, 1) - .5) * dx + (gy / max(hh, 1) - .5) * dy
        proj = (proj - proj.min()) / (np.ptp(proj) + 1e-6)
        # sombra perto da borda oposta a luz
        dist = cv2.distanceTransform((sub > .5).astype(np.uint8), cv2.DIST_L2, 5)
        borda = np.exp(-dist / (6.0 * self.k))
        lado = 1 - proj
        cor_img = np.empty((hh, ww, 3), np.float32)
        cor_img[:] = base
        cor_img *= (1 + pigmento * n[..., None] + .025 * fino[..., None])
        cor_img = cor_img * (1 - luz * proj[..., None]) + rgb(LUZ) * (luz * proj[..., None])
        sh = (sombra * borda * lado)[..., None]
        cor_img = cor_img * (1 - sh) + (base * .55 + rgb(LILAS) * .45) * sh
        self.compor(np.clip(cor_img, 0, 255), sub, (y0, y1, x0, x1))
        return m

    def contorno(self, pts, cor=TINTA, largura=3.0, seed=0, fechado=True, tremor=0.6, pressao=0.35):
        """Contorno de tinta com pressao variavel e tremor de mao."""
        rng = np.random.default_rng(seed + 7)
        d = densificar(pts, 2.0, fechado)
        if len(d) < 2:
            return
        n = len(d)
        t = np.linspace(0, 1, n)
        fase = rng.uniform(0, 6.28, 2)
        off = tremor * (np.sin(t * 13 + fase[0]) * .6 + np.sin(t * 31 + fase[1]) * .4)
        tang = np.gradient(d, axis=0)
        norm = np.stack([-tang[:, 1], tang[:, 0]], 1)
        norm /= np.linalg.norm(norm, axis=1, keepdims=True) + 1e-6
        d = d + norm * off[:, None]
        larg = largura * (1 + pressao * np.sin(t * 9 + fase[1]) * .5 + pressao * .5 * np.sin(t * 23))
        m = np.zeros(self.a.shape, np.uint8)
        P = np.round(d * self.k * 4).astype(np.int32)
        for i in range(n - 1 + (1 if fechado else 0)):
            a, b = P[i % n], P[(i + 1) % n]
            th = max(1, int(round(larg[i % n] * self.k)))
            cv2.line(m, tuple(a), tuple(b), 255, th, cv2.LINE_AA, shift=2)
        self.compor(rgb(cor).astype(np.float32), m.astype(np.float32) / 255 * .96)

    def forma(self, pts, cor, seed=0, largura=3.0, tinta=TINTA, **kw):
        m = self.preencher(pts, cor, seed=seed, **kw)
        if largura:
            self.contorno(pts, tinta, largura, seed=seed)
        return m

    def traco(self, pts, largura=3.0, cor=TINTA, seed=0, tremor=0.4):
        self.contorno(pts, cor, largura, seed=seed, fechado=False, tremor=tremor)

    def ponto(self, x, y, r, cor=TINTA):
        m = np.zeros(self.a.shape, np.uint8)
        cv2.circle(m, (int(x * self.k * 4), int(y * self.k * 4)), max(1, int(r * self.k * 4)), 255, -1, cv2.LINE_AA, shift=2)
        self.compor(rgb(cor).astype(np.float32), m.astype(np.float32) / 255)

    def elipse(self, cx, cy, rx, ry, cor, contorno=None, largura=2.5, seed=0):
        pts = blob(cx, cy, rx, ry, n=40, tremor=.02, seed=seed)
        self.preencher(pts, cor, seed=seed, luz=.1, sombra=.1)
        if contorno:
            self.contorno(pts, contorno, largura, seed=seed)

    def texto(self, txt, x, y, tamanho, cor=TINTA, fonte=None, ancora='mm'):
        from PIL import ImageDraw, ImageFont
        fonte = fonte or str(Path(__file__).resolve().parents[1] / 'runtime/fonts/ArchivoBlack.ttf')
        f = ImageFont.truetype(fonte, int(tamanho * self.k))
        layer = Image.new('L', (self.a.shape[1], self.a.shape[0]), 0)
        ImageDraw.Draw(layer).text((x * self.k, y * self.k), txt, font=f, fill=255, anchor=ancora)
        self.compor(rgb(cor).astype(np.float32), np.asarray(layer, np.float32) / 255 * .92)

    def granulado(self, forca=6, seed=1):
        """Grao de papel leve na imagem toda (so onde ha tinta)."""
        n = ruido(self.a.shape[0], self.a.shape[1], seed, tamanho=2 * self.k, oitavas=1)
        self.rgb = np.clip(self.rgb + forca * n[..., None], 0, 255)

    # ---- saida ------------------------------------------------------------
    def imagem(self):
        rgba = np.dstack([self.rgb, self.a * 255]).astype(np.float32)
        # premultiplica para reduzir sem halo
        pre = rgba.copy()
        pre[..., :3] *= self.a[..., None]
        small = cv2.resize(pre, (self.w, self.h), interpolation=cv2.INTER_AREA)
        a = small[..., 3:4] / 255
        small[..., :3] = np.where(a > 1e-4, small[..., :3] / np.maximum(a, 1e-4), 0)
        return Image.fromarray(np.clip(small, 0, 255).astype(np.uint8), 'RGBA')

    def salvar(self, caminho):
        Path(caminho).parent.mkdir(parents=True, exist_ok=True)
        im = self.imagem()
        im.save(caminho, optimize=True)
        return im
