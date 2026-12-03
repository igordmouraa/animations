"""Cena B6 retrato 9:16 (720x1280) -- Paris 1925: O homem que vendeu a Torre Eiffel.

Victor Lustig (esquerda, elegante de chapeu e bigode) convence o comerciante
Andre Poisson (direita, animado) de que a Torre Eiffel vai virar ferro-velho.
O maco de dinheiro sai da mesinha de bistro, passa de mao em mao com trecho
compartilhado, Lustig some com a grana, Poisson morre de vergonha sozinho...
e no fim Lustig reaparece para tentar vender a torre de novo!
"""
import numpy as np
from PIL import Image

NATIVE = (720, 1280)
_CACHE = {}

# ============================ mundo e elenco ============================
MUNDO = 'art/mundo.png'
MUNDO_PX = 1.6
CHAO = 1000
MESA = 'art/mesa.png'
MESA_X, MESA_LARG = 900, 150
OBJETO = 'art/dinheiro.png'
OBJETO_TAM = (68, 42)

RECEBE = dict(id='lustig', x=760, espelhado=False)     # esquerda, olha para a direita
PAGA = dict(id='poisson', x=1040, espelhado=True)      # direita, espelhado, olha para a esquerda

# vistas por tempo: (inicio, vista)
VISTAS = {
    'lustig': [
        (0.0, 'front'),
        (4.50, 'three_quarter'),
        (7.70, 'side'),
        (20.45, 'front'),       # volta no final encarando a camera com cara de pau
    ],
    'poisson': [
        (0.0, 'front'),
        (4.90, 'three_quarter'),
        (7.70, 'side'),
        (17.30, 'three_quarter'),
        (17.55, 'front'),       # vira para a camera morrendo de vergonha
        (20.45, 'side'),        # vira chocado encarando Lustig que voltou
    ],
}

# expressoes por tempo: (inicio, nome). None = neutro (olhar de meme).
ROSTOS = {
    'lustig': [
        (0.0, None),
        (2.30, 'malandro'),     # "Em 1925, em Paris, o golpista Victor Lustig..."
        (14.45, 'sorriso'),     # pegando a grana do Poisson
        (20.45, 'malandro'),    # voltou!
        (21.60, 'sorriso'),     # "...tentar vender a torre de novo!"
    ],
    'poisson': [
        (0.0, None),
        (3.20, 'sorriso'),
        (4.90, 'desconfiado'),  # ouvindo o "funcionario do governo"
        (9.95, 'chocado'),      # "...ia ser desmontada..."
        (11.55, 'sorriso'),     # "...vendida como ferro-velho."
        (12.40, 'animado'),     # "Poisson ficou animado e pagou na hora!"
        (15.85, 'chocado'),     # Lustig sumiu!
        (16.35, 'vergonha'),    # "De vergonha, Poisson nunca contou para a policia."
        (19.15, 'chocado'),     # "E o pior?" -> segue chocado quando Lustig volta!
    ],
}

# acenos: (ator, inicio, angulo)
ACENOS = [
    ('lustig', 5.05, -5),       # "Victor Lustig"
    ('lustig', 6.40, 4),        # "funcionario do governo"
    ('lustig', 8.40, -4),       # apresentando o "segredo"
    ('poisson', 9.95, -6),      # surpresa com "desmontada"
    ('poisson', 12.45, -7),     # animacao ao comprar!
    ('lustig', 15.00, -5),      # satisfacao pegando o dinheiro
    ('poisson', 16.40, 7),      # abaixa a cabeca de vergonha
    ('poisson', 19.15, -5),     # "E o pior?"
    ('lustig', 20.60, -6),      # "Lustig voltou..."
    ('poisson', 20.80, -6),     # Poisson chocado
    ('lustig', 22.25, -5),      # "...vender a torre de novo!"
]

# camera: (inicio, fim, (s0, cx0, cy0), (s1, cx1, cy1)). Corte seco entre planos.
CAMERA = [
    (0.00, 4.50, (1.16, 865, 575), (1.34, 900, 858)),   # 1) abertura: Torre Eiffel + PARIS 1925 descendo ate a dupla
    (4.50, 7.70, (1.38, 882, 862), (1.44, 888, 858)),   # 2) Lustig finge ser funcionario do governo
    (7.70, 12.40, (1.36, 910, 858), (1.42, 912, 862)),  # 3) historia da torre virando ferro-velho
    (12.40, 15.85, (1.40, 900, 864), (1.47, 900, 862)), # 4) Poisson animado paga; dinheiro passa de mao em mao!
    (15.85, 20.45, (1.46, 975, 858), (1.58, 1020, 852)),# 5) Lustig sumiu! Poisson sozinho de vergonha
    (20.45, 99.0, (1.38, 900, 862), (1.44, 900, 845)),  # 6) Lustig voltou com a Torre Eiffel atras (sem cortar placa!)
]


def eventos_objeto():
    mesa_y = CHAO - 146          # tampo da mesa de bistro (altura 146 u)
    pousado = [MESA_X + 15, mesa_y - OBJETO_TAM[1] / 2 + 5, 0]
    no_ar = [MESA_X, CHAO - 186, 0]
    final = [MESA_X - 22, CHAO - 176, -6]
    poisson = dict(actor_id='poisson', arm='right', grip=[.88, .5])
    lustig = dict(actor_id='lustig', arm='right', grip=[.12, .5])
    return [
        dict(t0=0.0, t1=13.05, state='release', holders=[], paper_start=pousado),
        dict(t0=13.05, t1=13.65, state='owner', holders=[poisson], paper_start=pousado, paper_end=no_ar),
        dict(t0=13.65, t1=14.30, state='owner', holders=[poisson], paper_start=no_ar),
        dict(t0=14.30, t1=14.90, state='shared', holders=[poisson, lustig], paper_start=no_ar),
        dict(t0=14.90, t1=15.50, state='owner', holders=[lustig], paper_start=no_ar, paper_end=final),
        dict(t0=15.50, t1=60.0, state='owner', holders=[lustig], paper_start=final),
    ]


# aproximacoes e recuos (em sincronia exata com eventos_objeto)
APROXIMA = [
    ('poisson', 12.45, 13.05, 'pousado_poisson'),
    ('lustig', 13.70, 14.30, 'no_ar_lustig'),
]
RECUA = [
    ('poisson', 14.90, 15.65),
]

# janela de ausencia por corte: Lustig some em 15.85 ("e sumiu!") e volta em 20.45 ("Lustig voltou!")
AUSENTE = {
    'lustig': (15.85, 20.45),
}
OBJETO_ATE = 15.85   # o dinheiro some junto com Lustig em 15.85 e nao volta no plano 6
# ==============================================================================


def smooth(v):
    v = float(np.clip(v, 0, 1))
    return v * v * (3 - 2 * v)


def mix(a, b, u):
    return np.asarray(a, float) * (1 - u) + np.asarray(b, float) * u


def camera(t):
    for i, (t0, t1, a, b) in enumerate(CAMERA):
        if t0 <= t < t1 or i == len(CAMERA) - 1:
            dur = max(.01, min(t1, 24.67) - t0)
            u = smooth((t - t0) / dur * 1.05)
            s, cx, cy = mix(a, b, u)
            return s, cx, cy, i
    raise ValueError


def cam_matrix(t, v):
    s, cx, cy, plano = camera(t)
    W, H = NATIVE
    return np.array([[s * v, 0, v * (W / 2 - s * cx)], [0, s * v, v * (H / 2 - s * cy)], [0, 0, 1.]]), plano


def placement(x, y, espelhado):
    f = -1. if espelhado else 1.
    return np.array([[f, 0, x], [0, 1., y], [0, 0, 1.]])


def no_tempo(lista, t):
    atual = lista[0][1]
    for t0, valor in lista:
        if t >= t0:
            atual = valor
    return atual


def esta_presente(aid, t):
    if aid not in AUSENTE:
        return True
    a, b = AUSENTE[aid]
    return not (a <= t < b)


def setup(c):
    r = c.puppet_runtime
    mundo = Image.open(c.base / MUNDO).convert('RGBA')
    if MESA:
        mesa = Image.open(c.base / MESA).convert('RGBA')
        k = MESA_LARG * MUNDO_PX / mesa.width
        mesa = mesa.resize((round(mesa.width * k), round(mesa.height * k)), Image.Resampling.LANCZOS)
        mundo.alpha_composite(mesa, (round((MESA_X - MESA_LARG / 2) * MUNDO_PX), round(CHAO * MUNDO_PX - mesa.height)))
    objeto = Image.open(c.base / OBJETO).convert('RGBA')
    atores = {}
    for ator in (RECEBE, PAGA):
        atores[ator['id']] = r.Puppet(c.character_packages[ator['id']], VISTAS[ator['id']][0][1], ator['id'])
    return dict(r=r, mundo=mundo, objeto=objeto, atores=atores, last=None,
                timeline=r.ContactTimeline(eventos_objeto(), paper_size=OBJETO_TAM))


def fk_wrist(r, pup, side, mat, action='rest', phase=1.):
    arm = pup.character.views[pup.view_id].arms[side]
    p = r.forward_kinematics(arm, r.PoseLibrary.sample(arm, action, phase))[2]
    return (mat @ np.r_[p, 1])[:2]


def grip_point(ev, holder, M):
    cx, cy, ang = ev['paper_start']
    w, h = OBJETO_TAM
    u, v = holder['grip']
    a = np.radians(ang)
    lx, ly = (u - .5) * w, (v - .5) * h
    p = [cx + lx * np.cos(a) - ly * np.sin(a), cy + lx * np.sin(a) + ly * np.cos(a)]
    return (M @ np.r_[p, 1])[:2]


def draw(t, c, v):
    key = (str(c.base), c.fingerprint, v)
    if key not in _CACHE:
        _CACHE.clear()
        _CACHE[key] = setup(c)
    s = _CACHE[key]
    r = s['r']
    i = round(t * 30)
    size = (int(NATIVE[0] * v), int(NATIVE[1] * v))
    M, plano = cam_matrix(t, v)
    cut = s['last'] is None or s['last'][0] + 1 != i or s['last'][1] != plano
    s['last'] = (i, plano)

    to_screen = M @ np.diag([1 / MUNDO_PX, 1 / MUNDO_PX, 1.])
    inv = np.linalg.inv(to_screen)
    bg = s['mundo'].transform(size, Image.Transform.AFFINE, tuple(inv[:2].flatten()), resample=Image.Resampling.BILINEAR)
    presentes = [a for a in (RECEBE, PAGA) if esta_presente(a['id'], t)]
    sombra(bg, M, presentes)

    objeto_visivel = t < OBJETO_ATE
    contato = r.transform_contact(s['timeline'].sample(t), M) if objeto_visivel else None
    eventos = eventos_objeto()
    frames = []
    for ator in presentes:
        aid = ator['id']
        pup = s['atores'][aid]
        vista = no_tempo(VISTAS[aid], t)
        virou = False
        if pup.view_id != vista:
            pup.set_view(vista, allow_cut=True)
            virou = True
        mat = M @ placement(ator['x'], CHAO, ator['espelhado'])
        alvo, fase = {}, 1.
        if objeto_visivel and aid in contato.targets:
            alvo.update(contato.targets[aid])
        if objeto_visivel:
            for quem, t0, t1, _ in APROXIMA:
                if quem == aid and t0 <= t < t1:
                    ev = next(e for e in eventos if any(h['actor_id'] == aid for h in e['holders']))
                    h = next(h for h in ev['holders'] if h['actor_id'] == aid)
                    u = smooth((t - t0) / (t1 - t0))
                    alvo[h['arm']] = mix(fk_wrist(r, pup, h['arm'], mat, 'reach', u), grip_point(ev, h, M), u * u).tolist()
                    fase = u
            for quem, t0, t1 in RECUA:
                if quem == aid and t0 <= t < t1:
                    ultimo = [e for e in eventos if any(h['actor_id'] == aid for h in e['holders']) and e['t0'] < t0][-1]
                    h = next(h for h in ultimo['holders'] if h['actor_id'] == aid)
                    u = smooth((t - t0) / (t1 - t0))
                    alvo[h['arm']] = mix(contato_ultimo(s, r, aid, h, t0, M), fk_wrist(r, pup, h['arm'], mat, 'reach', 1 - u), 1 - (1 - u) ** 2).tolist()
                    fase = 1 - u
        acao = 'reach' if alvo else 'rest'
        livres = {side: {'action': 'rest', 'phase': 1} for side in ('left', 'right') if side not in alvo}
        aceno = 0.
        if hasattr(c, 'actions'):
            for quem, t0, ang in ACENOS:
                if quem == aid:
                    aceno += float(c.actions.reaction_nod(t, start=t0, attack=.12, settle=.3, angle=ang))
        frames.append(pup.pose(action=acao, phase=fase, placement=mat, wrist_targets=alvo, arm_actions=livres,
                               frame_index=i, allow_cut=cut or virou, head_angle_deg=aceno,
                               head_variant=no_tempo(ROSTOS[aid], t)))
    if not objeto_visivel:
        return r.render_scene(size, actors=frames, background=bg, frame_index=i)
    return r.render_scene(size, actors=frames, paper=contato, background=bg, frame_index=i, paper_art=s['objeto'])


def sombra(bg, M, atores):
    from PIL import ImageDraw, ImageFilter
    m = Image.new('L', bg.size, 0)
    d = ImageDraw.Draw(m)
    esc = M[0, 0]
    for ator in atores:
        x, y = (M @ np.r_[ator['x'], CHAO, 1])[:2]
        d.ellipse((x - 55 * esc, y - 9 * esc, x + 55 * esc, y + 9 * esc), fill=95)
    m = m.filter(ImageFilter.GaussianBlur(max(1, 4 * esc)))
    escuro = Image.new('RGBA', bg.size, (70, 40, 60, 255))
    escuro.putalpha(m)
    bg.alpha_composite(escuro)


def contato_ultimo(s, r, aid, holder, t0, M):
    st = r.transform_contact(s['timeline'].sample(max(0, t0 - 1 / 30)), M)
    return np.asarray(st.targets[aid][holder['arm']], float)


def frame(t, context):
    return draw(t, context, 1.0)


def draft_frame(t, context):
    return draw(t, context, context.viewport.scale)
