#!/usr/bin/env python3
"""Narração grátis com edge-tts (voz Andrew), sem chave de API nem conta.

Gera narration.wav (48 kHz mono) e, ao lado, <saida>.words.json com o tempo de
cada palavra informado pelo próprio serviço. As legendas finais continuam sendo
alinhadas ao áudio real com scripts/align_captions.py (faster-whisper).

Observação: o edge-tts é gratuito, mas usa a internet (serviço de voz da
Microsoft). Para tudo 100% offline, troque por um TTS local como o Kokoro.
"""
import argparse
import asyncio
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

VOZES = {
    'en': 'en-US-AndrewNeural',
    'pt': 'en-US-AndrewMultilingualNeural',  # fala português com o timbre do Andrew
}
TAXA_PADRAO = '+25%'


async def sintetizar(texto, voz, taxa, mp3, palavras):
    import edge_tts
    com = edge_tts.Communicate(texto, voz, rate=taxa, boundary='WordBoundary')
    with open(mp3, 'wb') as f:
        async for parte in com.stream():
            if parte['type'] == 'audio':
                f.write(parte['data'])
            elif parte['type'] == 'WordBoundary':
                ini = parte['offset'] / 1e7
                palavras.append({'start': round(ini, 3), 'end': round(ini + parte['duration'] / 1e7, 3), 'word': parte['text']})


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--text', type=Path, required=True, help='arquivo .txt só com as palavras faladas aprovadas')
    p.add_argument('--output', type=Path, required=True, help='ex.: narration.wav')
    p.add_argument('--lang', choices=sorted(VOZES), default='pt')
    p.add_argument('--voice', help='sobrescreve a voz (padrão: Andrew do idioma)')
    p.add_argument('--rate', default=TAXA_PADRAO, help='padrão +25%%; corte palavras em vez de acelerar mais')
    a = p.parse_args()
    if a.output.exists():
        p.error('A saída já existe; não sobrescrevo áudio aceito')
    if not shutil.which('ffmpeg'):
        p.error('ffmpeg não encontrado no PATH')
    try:
        import edge_tts  # noqa: F401
    except ImportError:
        p.error('Instale com: pip install edge-tts')
    texto = a.text.read_text(encoding='utf-8').strip()
    if not texto:
        p.error('Texto vazio')
    voz = a.voice or VOZES[a.lang]
    palavras = []
    a.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = Path(tmp) / 'voz.mp3'
        for tentativa in range(3):  # o serviço grátis às vezes não responde de primeira
            palavras.clear()
            try:
                asyncio.run(sintetizar(texto, voz, a.rate, mp3, palavras))
                break
            except Exception as e:
                if tentativa == 2:
                    p.error(f'edge-tts falhou 3 vezes ({type(e).__name__}); confira a internet e tente de novo')
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp3), '-ar', '48000', '-ac', '1', str(a.output)], check=True)
    info = {'provider': 'edge-tts', 'voice': voz, 'rate': a.rate, 'lang': a.lang, 'words': palavras,
            'method': 'edge-tts WordBoundary; alinhe as legendas finais ao áudio real com align_captions.py'}
    (a.output.with_suffix('.words.json')).write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'output': str(a.output.resolve()), 'voice': voz, 'rate': a.rate, 'words': len(palavras)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
