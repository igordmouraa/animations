#!/usr/bin/env python3
"""Alinhamento local de palavras (faster-whisper; openai-whisper como reserva).

Roda no próprio PC. Não baixa modelo sem --allow-model-download.
"""
import argparse
import json
import os
from pathlib import Path


def com_faster_whisper(args):
    from faster_whisper import WhisperModel
    try:
        model = WhisperModel(args.model, device=args.device, compute_type='int8',
                             local_files_only=not args.allow_model_download)
    except Exception as e:  # modelo ausente no cache
        raise SystemExit(f'Modelo faster-whisper "{args.model}" não está no cache; use --allow-model-download ({type(e).__name__})')
    segs, _ = model.transcribe(str(args.audio), language=args.language, word_timestamps=True, vad_filter=False)
    words = [{'start': round(w.start, 3), 'end': round(w.end, 3), 'word': w.word}
             for s in segs for w in (s.words or []) if w.end > w.start]
    return words, 'faster-whisper word_timestamps; revisão humana de texto/tempo obrigatória'


def com_openai_whisper(args):
    import whisper
    if args.model not in whisper.available_models():
        raise SystemExit('Use um nome de modelo oficial do Whisper')
    cache = Path(os.environ.get('XDG_CACHE_HOME', Path.home() / '.cache')) / 'whisper'
    cached = cache / f'{args.model}.pt'
    if not cached.is_file() and not args.allow_model_download:
        raise SystemExit('Modelo fora do cache; --allow-model-download é necessário para baixar')
    model = whisper.load_model(args.model if args.allow_model_download else str(cached), device=args.device, download_root=str(cache))
    result = model.transcribe(str(args.audio), language=args.language, word_timestamps=True, fp16=False, verbose=False)
    words = [{k: w[k] for k in ('start', 'end', 'word')} for s in result['segments'] for w in s.get('words', []) if w['end'] > w['start']]
    return words, 'openai-whisper word_timestamps; revisão humana de texto/tempo obrigatória'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('audio', type=Path)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--model', default='small')
    parser.add_argument('--language', help='ex.: pt ou en')
    parser.add_argument('--device', default='cpu')
    parser.add_argument('--allow-model-download', action='store_true')
    args = parser.parse_args()
    if args.output.exists():
        parser.error('A saída já existe; não sobrescrevo')
    if not args.audio.is_file():
        parser.error('Áudio não encontrado')
    try:
        import faster_whisper  # noqa: F401
        words, method = com_faster_whisper(args)
    except ImportError:
        try:
            import whisper  # noqa: F401
        except ImportError:
            parser.error('Instale com: pip install faster-whisper (ou forneça legendas já alinhadas)')
        words, method = com_openai_whisper(args)
    if not words:
        parser.error('Nenhuma palavra alinhada; confira o áudio')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open('x', encoding='utf-8') as output:
        json.dump({'words': words, 'method': method}, output, ensure_ascii=False, indent=2)
    print(json.dumps({'output': str(args.output.resolve()), 'words': len(words)}))


if __name__ == '__main__':
    main()
