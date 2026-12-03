#!/usr/bin/env python3
"""Monta a faixa final (master) do video: narracao + musica baixinha + efeitos.

A narracao NUNCA e acelerada nem cortada. Entra depois de um respiro (--lead)
e o video termina um pouco depois da ultima palavra (--tail). A duracao total
sai arredondada para um numero inteiro de quadros (30 fps).

    python scripts/mixar_audio.py PROJETO/audio/narracao.wav PROJETO/audio/master.wav \
        --musica assets/audio/musica/bgm-sneaky-snitch.mp3 --musica-db -21 \
        --sfx 3.10:assets/audio/sfx/papel-1.wav:-8 --sfx 6.70:assets/audio/sfx/boing.mp3:-12

Grava tambem PROJETO/audio/master.json com duracao, lead e os efeitos usados
(o lead e usado por legendas_b6.py para deslocar o tempo das palavras).
"""
import argparse
import json
import math
import re
import shutil
import subprocess
from pathlib import Path


def dur(p):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', str(p)])
    return float(json.loads(out)['format']['duration'])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('narracao', type=Path)
    ap.add_argument('saida', type=Path)
    ap.add_argument('--lead', type=float, default=0.3)
    ap.add_argument('--tail', type=float, default=0.7)
    ap.add_argument('--musica', type=Path)
    ap.add_argument('--musica-db', type=float, default=-21.0)
    ap.add_argument('--musica-inicio', type=float, default=0.0, help='segundo da musica onde comecar')
    ap.add_argument('--sfx', action='append', default=[], help='tempo:arquivo:dB (ex.: 3.1:sfx/papel.wav:-8)')
    a = ap.parse_args()
    if not shutil.which('ffmpeg'):
        ap.error('ffmpeg nao encontrado no PATH')
    if a.saida.exists():
        ap.error('A saida ja existe; escolha outro nome (nao sobrescrevo audio aceito)')
    nd = dur(a.narracao)
    total = math.ceil((a.lead + nd + a.tail) * 30) / 30
    ins = ['-i', str(a.narracao)]
    filtros = [f'[0:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(a.lead * 1000)}:all=1,apad[voz]']
    mix = ['[voz]']
    k = 1
    if a.musica:
        ins += ['-ss', str(a.musica_inicio), '-i', str(a.musica)]
        fade = max(0.1, total - 1.2)
        filtros.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={a.musica_db}dB,'
                       f'afade=t=in:d=0.4,afade=t=out:st={fade:.2f}:d=1.2[mus]')
        mix.append('[mus]')
        k += 1
    efeitos = []
    for item in a.sfx:
        t, resto = item.split(':', 1)
        arq, db = resto, '-10'
        if ':' in resto:
            cab, fim = resto.rsplit(':', 1)
            if re.fullmatch(r'-?\d+(\.\d+)?', fim):
                arq, db = cab, fim
        ins += ['-i', arq]
        filtros.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={float(db)}dB,'
                       f'adelay={int(float(t) * 1000)}:all=1[s{k}]')
        mix.append(f'[s{k}]')
        efeitos.append({'t': float(t), 'arquivo': arq, 'db': float(db)})
        k += 1
    filtros.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0:duration=first,atrim=0:{total:.4f},'
                   'alimiter=limit=0.95[out]')
    a.saida.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', *ins, '-filter_complex', ';'.join(filtros), '-map', '[out]',
                    '-ar', '48000', '-ac', '2', '-t', f'{total:.4f}', str(a.saida)], check=True)
    meta = {'master': a.saida.name, 'duracao': total, 'quadros': round(total * 30), 'lead': a.lead,
            'narracao': a.narracao.name, 'narracao_duracao': nd, 'velocidade': 1,
            'musica': str(a.musica) if a.musica else None, 'musica_db': a.musica_db if a.musica else None,
            'efeitos': efeitos}
    a.saida.with_suffix('.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(meta, ensure_ascii=False))


if __name__ == '__main__':
    main()
