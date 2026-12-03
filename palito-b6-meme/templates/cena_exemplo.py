"""Cena B6 retrato 9:16 (720x1280) -- MODELO para o Claude adaptar a cada historia.

Exemplo: dois personagens pintados por codigo numa rua pintada por codigo.
Quem PAGA (direita, espelhado) pega um objeto da mesa, oferece, os dois seguram
juntos, quem RECEBE fica com ele; reacoes de rosto, aceno, camera andando.

Edite so os blocos marcados EDITE. Unidades do mundo = unidades do personagem
(cabeca ~170 de largura). Pes no CHAO. A camera e uma similaridade uniforme
(escala s, centro cx/cy); o runtime confere bracos, pescoco, contato e legenda.

Regras que o runtime cobra (se quebrar, o render para com a mensagem):
- a mesma instancia de Puppet em quadros seguidos; troca de vista so com allow_cut;
- a mao que segura acompanha o objeto (ContactTimeline e dono do objeto e das maos);
- passagem de mao sempre com um trecho 'shared' (os dois seguram);
- aceno de cabeca no maximo 7 graus por quadro e 20 graus no total;
- alvo fora do alcance do braco = reencene (aproxime ator/mesa), nunca estique.
"""
import numpy as np
from PIL import Image

NATIVE = (720, 1280)
_CACHE = {}

# ============================ EDITE: mundo e elenco ============================
MUNDO = 'art/mundo.png'          # chapa pintada por scripts/pintar_cenario.py
MUNDO_PX = 1.6                    # px_por_unidade do mundo.json
CHAO = 1000                       # chao_y do mundo.json
MESA = 'art/mesa.png'             # ou None
MESA_X, MESA_LARG = 900, 150      # centro e largura da mesa (unidades do mundo)
OBJETO = 'art/objeto.png'         # objeto que troca de mao (scripts/pintar_cenario.py objeto ...)
OBJETO_TAM = (64, 40)             # tamanho do objeto no mundo (largura, altura)

RECEBE = dict(id='ze', x=760, espelhado=False)    # fica a esquerda, olha para a direita
PAGA = dict(id='lu', x=1040, espelhado=True)      # fica a direita, espelhado, olha para a esquerda

# vistas por tempo: (inicio, vista). Troca de vista = giro autoral (corte de desenho).
VISTAS = {
    'ze': [(0, 'front'), (1.9, 'three_quarter'), (2.1, 'side')],
    'lu': [(0, 'front'), (1.6, 'three_quarter'), (1.8, 'side')],
}
# expressoes por tempo: (inicio, nome). None = neutro (olhar de meme).
ROSTOS = {
    'ze': [(0, None), (4.6, 'sorriso')],
    'lu': [(0, 'desconfiado'), (2.2, None), (6.4, 'chocado')],
}
# acenos: (ator, inicio, angulo)
ACENOS = [('ze', 4.7, -5), ('lu', 3.6, 3)]

# camera: planos com (inicio, fim, (s0, cx0, cy0), (s1, cx1, cy1)). Corte seco entre planos.
CAMERA = [
    (0.0, 2.15, (1.15, 860, 600), (1.20, 900, 820)),   # desce das placas da rua ate a dupla
    (2.15, 4.9, (1.38, 900, 840), (1.45, 900, 840)),   # dois-plano, empurra na entrega
    (4.9, 6.3, (1.45, 870, 830), (1.50, 865, 825)),    # quem recebe sorri
    (6.3, 99, (1.48, 930, 815), (1.55, 940, 810)),     # reacao de quem pagou
]
# REGRA: nenhum braco pode ficar cortado pela borda do quadro. Mantenha cada ator
# inteiro dentro (ou inteiro fora) do quadro em todos os planos; meia largura
# visivel = 360 / s unidades do mundo.

# linha do tempo do objeto (mundo). grip u: 0.1 = borda esquerda, 0.9 = direita.
def eventos_objeto():
    mesa_y = CHAO - 142          # tampo da mesa
    pousado = [MESA_X + 15, mesa_y - OBJETO_TAM[1] / 2 + 6, 0]
    no_ar = [MESA_X, CHAO - 185, 0]
    final = [MESA_X - 20, CHAO - 172, -6]   # perto demais do ombro = cotovelo dobra alem do limite
    lu = dict(actor_id='lu', arm='right', grip=[.9, .5])
    ze = dict(actor_id='ze', arm='right', grip=[.1, .5])
    return [
        dict(t0=0, t1=3.0, state='release', holders=[], paper_start=pousado),
        dict(t0=3.0, t1=3.8, state='owner', holders=[lu], paper_start=pousado, paper_end=no_ar),
        dict(t0=3.8, t1=4.4, state='owner', holders=[lu], paper_start=no_ar),
        dict(t0=4.4, t1=5.0, state='shared', holders=[lu, ze], paper_start=no_ar),
        dict(t0=5.0, t1=5.8, state='owner', holders=[ze], paper_start=no_ar, paper_end=final),
        dict(t0=5.8, t1=60, state='owner', holders=[ze], paper_start=final),
    ]

# aproximacoes (mao vai do repouso ate a pegada antes de segurar) e recuos
APROXIMA = [('lu', 2.4, 3.0, 'pousado_lu'), ('ze', 3.8, 4.4, 'no_ar_ze')]
RECUA = [('lu', 5.0, 6.0)]

# saida de cena por corte: a partir deste tempo o ator (e o objeto que ele segura)
# nao e mais desenhado. Tire tambem o plano dele de 'shot_ids' no planos.json
# (campo "shot_ids" do elenco), senao o runtime cobra o ator no quadro.
SAI_DE_CENA = {}                  # ex.: {'ze': 6.55}
# ==============================================================================


def smooth(v):
    v = float(np.clip(v, 0, 1))
    return v * v * (3 - 2 * v)


def mix(a, b, u):
    return np.asarray(a, float) * (1 - u) + np.asarray(b, float) * u


def camera(t):
    for i, (t0, t1, a, b) in enumerate(CAMERA):
        if t0 <= t < t1 or i == len(CAMERA) - 1:
            u = smooth((t - t0) / max(.01, min(t1, 60) - t0) * 1.15)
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
    """Onde a mao fica pela pose autoral (sem IK). Base segura para aproximar/recuar."""
    arm = pup.character.views[pup.view_id].arms[side]
    p = r.forward_kinematics(arm, r.PoseLibrary.sample(arm, action, phase))[2]
    return (mat @ np.r_[p, 1])[:2]


def grip_point(ev, holder, M):
    """Ponto da pegada (na tela) no inicio do evento em que o ator passa a segurar."""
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
    presentes = [a for a in (RECEBE, PAGA) if t < SAI_DE_CENA.get(a['id'], 1e9)]
    sombra(bg, M, presentes)

    contato = r.transform_contact(s['timeline'].sample(t), M)
    sumidos = {a['id'] for a in (RECEBE, PAGA)} - {a['id'] for a in presentes}
    objeto_visivel = not (sumidos & set(contato.targets))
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
        for quem, t0, t1, _ in APROXIMA:
            if quem == aid and t0 <= t < t1:
                ev = next(e for e in eventos if any(h['actor_id'] == aid for h in e['holders']))
                h = next(h for h in ev['holders'] if h['actor_id'] == aid)
                u = smooth((t - t0) / (t1 - t0))
                # segue a pose 'reach' autoral e so no fim encosta na pegada (IK pequeno)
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
    """Sombrinha suave no chao embaixo de cada ator presente (desenhada na tela)."""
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
    """Onde a mao estava no ultimo quadro em que segurou (comeco do recuo)."""
    st = r.transform_contact(s['timeline'].sample(max(0, t0 - 1 / 30)), M)
    return np.asarray(st.targets[aid][holder['arm']], float)


def frame(t, context):
    return draw(t, context, 1.0)


def draft_frame(t, context):
    return draw(t, context, context.viewport.scale)
