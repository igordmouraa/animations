#!/usr/bin/env python3
"""Fecha o project.json antes do render: duracao, voz/hash, entradas e checagens.

    python scripts/finalizar_projeto.py PROJETO --shots PROJETO/planos.json

planos.json (o plano nativo 9:16 que o Claude escreveu para a historia):
{
  "shots": [
    {"id": "rua", "start": 0, "end": 2.3, "composition": "...", "action": "...",
     "camera": "...", "transition": "corte seco"}, ...],
  "cast": {"ze": {"role": "quem recebe", "package": "characters/ze", "views": ["front","side"]},
           "lu": {"role": "quem paga", "package": "characters/lu", "views": ["front","three_quarter","side"]}},
  "beats": [{"start": 0, "end": 2.3, "action": "..."}]
}
O ultimo plano e esticado ate a duracao real do audio. Toda a arte de art/
entra em project.inputs automaticamente (o runtime audita cada leitura).
"""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path


def read(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))


def save(p, v):
    Path(p).write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('projeto', type=Path)
    ap.add_argument('--shots', type=Path, required=True)
    ap.add_argument('--master', default='audio/master.wav')
    a = ap.parse_args()
    base = a.projeto.resolve()
    p = read(base / 'project.json')
    plano = read(a.shots)
    master = base / a.master
    meta = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_format', '-of', 'json', str(master)]))
    dur = round(float(meta['format']['duration']) * 30) / 30
    shots = plano['shots']
    shots[-1]['end'] = dur
    for s in shots:
        if s['end'] - s['start'] < .9 and not s.get('short_cut_reason'):
            raise SystemExit('Plano curto demais (<0,9 s) sem short_cut_reason: ' + s['id'])
    fmt = read(base / 'formats/portrait.json')
    fmt['shots'] = shots
    ids = [s['id'] for s in shots]
    fmt['cast_inventory'] = [{'id': k, 'role': v['role'], 'shot_ids': v.get('shot_ids', ids)} for k, v in plano['cast'].items()]
    save(base / 'formats/portrait.json', fmt)
    save(base / 'characters.json', {'schema': 'b6-character-registry/1', 'rigid_cast': [],
                                    'actors': [{'id': k, 'package': v['package'], 'views': v['views']} for k, v in plano['cast'].items()]})
    story = read(base / 'story.json')
    story['beats'] = plano.get('beats', story.get('beats', []))
    save(base / 'story.json', story)
    cues = read(base / 'captions.json')
    if ' '.join(c['text'] for c in cues) != story.get('narration'):
        raise SystemExit('captions.json e story.json nao batem: rode scripts/legendas_b6.py de novo')
    arte = sorted(f.relative_to(base).as_posix() for f in (base / 'art').rglob('*') if f.is_file())
    helpers = [f for f in p.get('inputs', []) if not f.startswith('art/')]
    voz = read(base / 'audio/master.json') if (base / 'audio/master.json').exists() else {}
    p.update(stage='authored', duration=dur, inputs=helpers + arte, voice={
        'name': 'edge-tts pt-BR en-US-AndrewMultilingualNeural +25% (narracao) + trilha/efeitos da skill',
        'path': a.master, 'sha256': sha(master), 'speed': 1,
        'source': 'scripts/local_tts.py + scripts/mixar_audio.py; sem aceleracao', 'mix': voz})
    p.pop('technical_fixture', None)
    p['purpose'] = 'production'
    save(base / 'project.json', p)
    print(json.dumps({'duracao': dur, 'planos': len(shots), 'elenco': list(plano['cast']), 'entradas_arte': arte}, ensure_ascii=False))


if __name__ == '__main__':
    main()
