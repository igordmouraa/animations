#!/usr/bin/env python3
"""Baixa as músicas e os sons grandes que não vêm dentro do .zip da skill.

Rode uma vez, logo depois de descompactar a skill:

    python baixar_arquivos.py

Lê a lista em baixar-arquivos.json, baixa cada arquivo do site original (grátis, sem conta),
confere byte por byte (sha256) e coloca no lugar certo. Pode rodar de novo quantas vezes quiser:
o que já está certo é pulado. Só usa o Python, sem instalar nada.
"""
import hashlib
import io
import json
import sys
import time
import urllib.request
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
LISTA = RAIZ / 'baixar-arquivos.json'


def sha256(dados):
    return hashlib.sha256(dados).hexdigest()


def baixar(url):
    ultimo = None
    for tentativa in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (skill de video; download de arquivo livre)'})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as e:  # o site às vezes falha de primeira
            ultimo = e
            time.sleep(2 + tentativa * 3)
    raise RuntimeError(f'não consegui baixar {url} ({type(ultimo).__name__}: {ultimo})')


def main():
    itens = json.loads(LISTA.read_text(encoding='utf-8'))['arquivos']
    faltam = []
    for it in itens:
        destino = RAIZ / it['path']
        if destino.exists() and sha256(destino.read_bytes()) == it['sha256']:
            continue
        faltam.append(it)
    if not faltam:
        print(f'Tudo certo: os {len(itens)} arquivos já estão no lugar.')
        return 0
    print(f'Baixando {len(faltam)} de {len(itens)} arquivos (músicas e sons grátis do site original)...')
    por_url = {}
    for it in faltam:
        por_url.setdefault(it['url'], []).append(it)
    erros = 0
    for url, lista in por_url.items():
        try:
            dados = baixar(url)
        except RuntimeError as e:
            print('  ERRO:', e)
            erros += len(lista)
            continue
        membros = {}
        if url.lower().endswith('.zip'):
            with zipfile.ZipFile(io.BytesIO(dados)) as z:
                for nome in z.namelist():
                    if not nome.endswith('/'):
                        b = z.read(nome)
                        membros[sha256(b)] = b
        else:
            membros[sha256(dados)] = dados
        for it in lista:
            b = membros.get(it['sha256'])
            if b is None:
                print(f"  ERRO: o arquivo baixado não bate com {it['path']} (o site pode ter mudado)")
                erros += 1
                continue
            destino = RAIZ / it['path']
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_bytes(b)
            print(f"  ok  {it['path']} ({len(b) / 1e6:.1f} MB)")
    if erros:
        print(f'\n{erros} arquivo(s) não baixaram. Confira a internet e rode de novo: python baixar_arquivos.py')
        return 1
    print('\nPronto: todos os arquivos baixados e conferidos.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
