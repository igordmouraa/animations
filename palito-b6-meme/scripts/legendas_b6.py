#!/usr/bin/env python3
"""Cria captions.json + story.json do projeto a partir do texto aprovado e do tempo real das palavras.

    python scripts/legendas_b6.py PROJETO --texto PROJETO/audio/narracao.txt \
        --palavras PROJETO/audio/palavras.json [--lead 0.3]

--palavras aceita a saida do align_captions.py (faster-whisper, preferido) ou o
.words.json do local_tts.py. O texto aprovado manda nas palavras; o arquivo de
palavras so da o TEMPO. --lead vem do master.json (respiro antes da voz);
se omitido, e lido de PROJETO/audio/master.json.

Regras do estilo:
- 1 linha por legenda, no maximo ~2/3 da largura do quadro (480 px em 720),
  1 a 3 palavras, quebra em pontuacao. Nunca de borda a borda.
- Troca seca entre frases (sem buraco piscando); buraco so em pausa real (>0,35 s).
"""
import argparse
import difflib
import json
import re
import unicodedata
from pathlib import Path

from PIL import ImageFont

MAX_PX = 480          # 2/3 de 720 (perfil retrato do B6: 720x1280, Archivo Black 47 px)
MAX_PALAVRAS = 3


def norm(w):
    w = unicodedata.normalize('NFKD', w.lower())
    w = ''.join(c for c in w if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]', '', w)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('projeto', type=Path)
    ap.add_argument('--texto', type=Path, required=True)
    ap.add_argument('--palavras', type=Path, required=True)
    ap.add_argument('--lead', type=float)
    a = ap.parse_args()
    base = a.projeto.resolve()
    master = json.loads((base / 'audio/master.json').read_text(encoding='utf-8'))
    lead = master['lead'] if a.lead is None else a.lead
    total = master['duracao']
    fonte = ImageFont.truetype(str(base / 'fonts/ArchivoBlack.ttf'), 47)
    largura = lambda s: fonte.getlength(s) + 8  # noqa: E731  (contorno de 4 px dos dois lados)

    texto = ' '.join(a.texto.read_text(encoding='utf-8').split())
    tokens = texto.split(' ')
    dados = json.loads(a.palavras.read_text(encoding='utf-8'))
    ws = [w for w in dados['words'] if norm(w['word'])]
    # casa o texto aprovado com as palavras cronometradas
    sm = difflib.SequenceMatcher(a=[norm(t) for t in tokens], b=[norm(w['word']) for w in ws], autojunk=False)
    tempo = [None] * len(tokens)
    for bloco in sm.get_matching_blocks():
        for k in range(bloco.size):
            w = ws[bloco.b + k]
            tempo[bloco.a + k] = (w['start'] + lead, w['end'] + lead)
    conhecidos = [i for i, t in enumerate(tempo) if t]
    if not conhecidos:
        ap.error('Nenhuma palavra casou com o texto; confira o arquivo de palavras')
    for i, t in enumerate(tempo):  # interpola palavras que o alinhador nao achou
        if t is None:
            ant = max([j for j in conhecidos if j < i], default=None)
            pro = min([j for j in conhecidos if j > i], default=None)
            s = tempo[ant][1] if ant is not None else lead
            e = tempo[pro][0] if pro is not None else s + .3
            tempo[i] = (s, max(s + .05, e))

    cues, atual = [], []
    for i, tok in enumerate(tokens):
        teste = ' '.join(t for t, _ in atual + [(tok, None)])
        fecha_frase = re.search(r'[.,!?;:…]$', tok) and largura(teste) <= MAX_PX
        if atual and ((len(atual) >= MAX_PALAVRAS and not fecha_frase) or largura(teste) > MAX_PX):
            cues.append(atual)
            atual = []
        atual.append((tok, tempo[i]))
        if re.search(r'[.,!?;:…]$', tok):
            cues.append(atual)
            atual = []
    if atual:
        cues.append(atual)
    # nao termina legenda em palavrinha solta ("pegou o" -> "pegou" / "o envelope...")
    SOLTAS = {'o', 'a', 'os', 'as', 'um', 'uma', 'de', 'da', 'do', 'das', 'dos', 'e', 'que', 'pra', 'pro',
              'em', 'no', 'na', 'com', 'por', 'se', 'the', 'an', 'of', 'to', 'and'}
    for n in range(len(cues) - 1):
        while len(cues[n]) > 1 and norm(cues[n][-1][0]) in SOLTAS and not re.search(r'[.,!?;:…]$', cues[n][-1][0]):
            junto = [cues[n][-1]] + cues[n + 1]
            if largura(' '.join(t for t, _ in junto)) > MAX_PX or len(junto) > MAX_PALAVRAS + 1:
                break
            cues[n + 1] = junto
            cues[n] = cues[n][:-1]
    out = []
    for n, c in enumerate(cues):
        txt = ' '.join(t for t, _ in c)
        if largura(txt) > MAX_PX:
            print('AVISO: legenda larga demais (palavra muito longa):', txt)
        ini = c[0][1][0]
        fim_fala = c[-1][1][1]
        prox = cues[n + 1][0][1][0] if n + 1 < len(cues) else None
        if prox is not None and prox - fim_fala <= .35:
            fim = prox
        else:
            fim = min(total, fim_fala + .25) if prox is None else fim_fala + .2
        out.append({'start': round(ini, 3), 'end': round(fim, 3), 'text': txt})
    # ordem estrita e dentro da duracao
    for i in range(len(out)):
        if i:
            out[i]['start'] = max(out[i]['start'], out[i - 1]['end'])
        out[i]['end'] = round(min(max(out[i]['end'], out[i]['start'] + .1), total), 3)
    (base / 'captions.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    story_p = base / 'story.json'
    story = json.loads(story_p.read_text(encoding='utf-8')) if story_p.exists() else {}
    story['narration'] = ' '.join(c['text'] for c in out)
    story_p.write_text(json.dumps(story, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for c in out:
        print(f"{c['start']:6.2f}-{c['end']:6.2f}  {c['text']}  ({largura(c['text']):.0f}px)")


if __name__ == '__main__':
    main()
