---
name: palito-b6-meme
description: Short vertical (9:16, 720x1280, 30 fps, 6–60 s) em PORTUGUÊS no estilo "boneco palito meme dinâmico, mundo pintado" — cabeção branco de meme com cabelo pintado, olhar meio fechado, casaco de guache, braços e pernas de palito, cidade pintada à mão com prédios coloridos, câmera andando, objeto (dinheiro, carta, pacote) passando de mão em mão, caras de meme (sorriso, bravo, chocado, desconfiado) e legenda curta no tempo da voz. O Claude PINTA POR CÓDIGO personagens e cenário novos para cada história e anima com o runtime B6 (Python), no próprio PC, de graça. Voz padrão do Andrew +25% (edge-tts). Use quando pedirem "boneco palito", "stickman", "stickman meme", "palito meme", "meme dinâmico", "B6", "mundo pintado", "palito-b6-meme", ou um vídeo curto de historinha com dois bonequinhos trocando dinheiro/objeto.
---

# Palito B6 · Meme dinâmico, mundo pintado

Vídeo curto vertical de historinha: dois (ou mais) bonecos de cabeça branca de meme num mundo pintado, uma ação concreta com as mãos (pagar, emprestar, entregar, pegar), caras de reação e uma virada no fim. Tudo é **desenhado por código** (PIL/numpy/OpenCV) e animado pelo runtime B6 em Python, que confere braços, pescoço, contato da mão com o objeto e a legenda em cada quadro.

Sem API paga, sem chave, sem gerador de imagem por IA. A única coisa que usa internet é a voz grátis do edge-tts.

## Primeiro uso: baixar músicas e sons (uma vez)

As músicas e os sons maiores (uns 17 MB) não vêm no .zip, para ele caber no Discord. Antes do primeiro vídeo, na pasta desta skill, rode `python baixar_arquivos.py`: ele baixa cada arquivo do site original (grátis, sem conta), confere byte por byte e põe no lugar certo. Se der erro, confira a internet e rode de novo; o que já baixou é pulado. Rode também se algum arquivo de música, som ou referência "não for encontrado".

## Fluxo com o usuário (iniciante)

1. **Tema.** Pergunte só o tema/ideia (uma pergunta). Se o usuário já deu, não pergunte. Voz padrão: Andrew +25% em português; só mude se o usuário pedir.
2. **Roteiro curto para aprovar.** Mostre em texto simples, antes de qualquer render:
   - a narração exata (frases curtas, linguagem de criança, público adulto; gancho que pergunta algo sobre "você"; 6–45 s; para Shorts até 60 s);
   - os personagens (nome, roupa e cabelo em uma linha cada), o lugar (rua, praça ou interior + placas), o objeto que passa de mão;
   - 3 a 6 planos: o que se vê e o que acontece em cada um.
   Espere o "ok".
3. **Amostra.** Pinte personagens e cenário, narre, monte a cena e rode o `draft` (rápido, meia resolução). Abra 4 quadros (Read na imagem) e mostre ao usuário a folha de personagem + 2 quadros. Corrija o que ele pedir.
4. **Vídeo final.** Rode o `preview` nativo do vídeo inteiro (até 60 s). O `preview.mp4` é o vídeo final (720x1280, sem faixa de diagnóstico). Entregue o caminho do MP4, a pasta, a legenda `.srt` e os créditos da música para a descrição.

## Instalação (uma vez por PC)

Precisa de Python 3.10+ e FFmpeg no PATH. Rode de dentro da pasta da skill:

```bash
python -m venv .venv
# Windows:
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pip install -r requirements-legendas.txt   # opcional (faster-whisper)
# Mac/Linux:
.venv/bin/python -m pip install -r requirements.txt
```

**Ajustes de Windows testados (use sempre):**
- Use o Python do **venv** (`.venv\Scripts\python`) para tudo; os pacotes travados (numpy 2.0.2, Pillow 11.3.0, OpenCV 4.13) são os que o runtime espera.
- Antes de rodar qualquer script, defina **`PYTHONUTF8=1`** (o runtime lê JSON sem informar a codificação; sem isso, "Você", "Zé" etc. quebram no Windows).
  PowerShell: `$env:PYTHONUTF8="1"` · Git Bash: `export PYTHONUTF8=1`
- Defina **`PYTHONPYCACHEPREFIX` para uma pasta FORA do projeto do vídeo** (ex.: `%TEMP%\b6-pycache`). O runtime audita toda leitura de arquivo; um `__pycache__` dentro do projeto faz o render parar com `Declare project-local code/art dependencies in inputs: ['__pycache__/...']`. Se isso aparecer, apague a pasta `__pycache__` do projeto e rode de novo.
  PowerShell: `$env:PYTHONPYCACHEPREFIX="$env:TEMP\b6-pycache"`
- Se o `pip install faster-whisper` falhar (rede/certificado), siga sem ele: o `legendas_b6.py` aceita o arquivo de palavras do próprio edge-tts (`narracao.words.json`). Se o Python do sistema já tiver faster-whisper, pode rodar só o `align_captions.py` com ele.
- Em Git Bash, caminhos dentro de `--sfx "tempo:arquivo:dB"` precisam estar no formato `C:/...` (use `cygpath -m`), não `/c/...`.

## Passo a passo (o Claude executa; o usuário não preenche JSON)

Abaixo, `SK` = pasta da skill, `V` = pasta do vídeo novo, `PY` = Python do venv da skill.

```bash
# 0) projeto
PY SK/scripts/novo_projeto.py V
# 1) personagens: uma ficha JSON por pessoa em V/fichas/, depois pinta e confere
PY SK/scripts/pintar_personagem.py V/fichas/ze.json V/characters/ze
PY SK/scripts/folha_personagem.py V/characters/ze V/folha-ze.png      # OLHE a imagem
# 2) mundo + objetos (pinta por código; ~1 min o mundo)
PY SK/scripts/pintar_cenario.py rua V/art/mundo.png --placas "PADARIA,BANCA,MERCADO" --seed 4
PY SK/scripts/pintar_cenario.py objeto nota V/art/objeto.png
PY SK/scripts/pintar_cenario.py objeto mesa V/art/mesa.png
# 3) voz (texto aprovado, palavra por palavra)
PY SK/scripts/local_tts.py --text V/audio/narracao.txt --output V/audio/narracao.wav
PY SK/scripts/align_captions.py V/audio/narracao.wav --output V/audio/palavras.json --language pt --allow-model-download   # opcional
# 4) faixa final: respiro + voz + música baixinha + efeitos no contato
PY SK/scripts/mixar_audio.py V/audio/narracao.wav V/audio/master.wav --musica SK/assets/audio/musica/bgm-sneaky-snitch.mp3 --musica-db -22 --sfx 3.0:SK/assets/audio/efeitos/papel.wav:-10
# 5) legendas (sem faster-whisper: --palavras V/audio/narracao.words.json)
PY SK/scripts/legendas_b6.py V --texto V/audio/narracao.txt --palavras V/audio/palavras.json
# 6) cena: edite V/scene.py (veio do modelo) e escreva V/planos.json; depois feche o projeto
PY SK/scripts/finalizar_projeto.py V --shots V/planos.json
# 7) checagens e render (de dentro de V)
PY run.py validate . --ratio 9:16                      # precisa dizer "purpose": "production"
PY run.py preflight . --ratio 9:16                     # personagens/pescoço/braços
PY run.py draft . --ratio 9:16 --trusted-code --output outputs/draft-01      # amostra rápida
PY run.py preview . --ratio 9:16 --trusted-code --output outputs/final-01    # vídeo final (até 60 s)
```

Cada saída vai para uma pasta nova (`outputs/draft-02`, `final-02`...); o runtime não sobrescreve. Em cada pasta: `preview.mp4`, `contact-sheet.jpg`, 12 quadros `frame-XXXX.png`, `captions.srt/.vtt`, `report.json`. **Sempre abra o contact-sheet e pelo menos 4 quadros** antes de mostrar ao usuário.

Tempo: o draft leva ~5 s por segundo de vídeo; o preview nativo ~15 s por segundo (8 s de vídeo ≈ 2 min).

## Pintar personagens novos (`scripts/pintar_personagem.py`)

Ficha (`V/fichas/<id>.json`; o `id` é o mesmo usado em `characters.json` e na cena):

```json
{"id": "ze", "nome": "Zé", "cabelo": "curto", "cor_cabelo": "#7a4b2a",
 "roupa": "#c6463d", "camisa": "#f2e4c4", "gravata": "#2f6f5e", "botoes": "#e5a83a",
 "bochecha": true, "oculos": false, "bigode": false,
 "expressoes": ["sorriso", "bravo", "chocado", "desconfiado"], "seed": 3}
```

- `cabelo`: `curto`, `franja`, `topete`, `coque`, `careca`, `bone`. Expressões: `sorriso`, `bravo`, `chocado`, `desconfiado`, `triste` (a cabeça padrão, sem variante, é o olhar de meme meio fechado).
- Sai um pacote `b6-puppet/1` com `binding_version: 2`: corpo e cabeça separados em 3 vistas (`front`, `three_quarter`, `side` olhando para a direita), cabeças extras por expressão, máscara de manga (cuff) por braço e o **encaixe de pescoço** (`neck_attachment`) que o runtime exige para história nova. O script já carrega o pacote com o runtime real e para se algo não encaixar.
- Personagens diferentes = cores, cabelo, acessórios e `seed` diferentes. Para algo que a ficha não cobre (chapéu de época, avental, uniforme), copie `pintar_personagem.py` para o projeto, mude as funções `pintar_corpo`/`pintar_cabeca` e **não mexa** na geometria das vistas (`VISTAS`: soquetes de braço, quadril, pescoço): ela é o que faz o braço sair da manga certa. Desenhe a roupa em volta desses pontos.
- Quem fica à direita olhando para a esquerda usa a mesma arte **espelhada** pela câmera (`espelhado=True` na cena); não precisa pintar outra vista.
- Visual do estilo: cabeça branca grande e levemente irregular com sombra lilás embaixo, contorno marrom-escuro tremido, roupa em guache fosco com luz quente no alto, braços/pernas de palito de traço único, mãos de bolinha, bochecha rosada. Nada de vetor liso, brilho 3D, olho redondo de emoji no neutro.
- Nunca use personagem, logo ou roupa de marca/franquia de terceiros.

## Pintar o mundo (`scripts/pintar_cenario.py`)

- `rua` (prédios coloridos com janelas, toldos e placas, calçada, rua), `praca` (casario baixo, árvores, bancos), `interior` (parede listrada, janelas com cidade, estante, piso de tábua). `--placas` coloca palavras nas placas (curtas, em maiúsculas). `--seed` muda prédios e cores.
- Sai `mundo.png` (1,6 px por unidade; 1800x1500 unidades) + `mundo.json` (`chao_y` = linha dos pés = 1000). 1 unidade do mundo = 1 unidade do personagem (cabeça ~170, corpo inteiro ~380).
- Objetos de mão: `envelope`, `nota` (R$), `pacote`, `carta`, `saco` (de dinheiro), `celular`, `mesa`. Saem recortados no desenho, para a pegada da mão cair em pixel pintado.
- Para um lugar que não existe nos modelos (escola, feira, banco por dentro, sítio), escreva no projeto um script curto usando `scripts/pintura_b6.py` (`Tela.forma`, `traco`, `texto`, `blob`) seguindo `pintar_cenario.py`: céu/parede ao fundo, prédios/móveis no meio, chão com pinceladas, nada importante atrás do ponto onde as mãos se encontram (x≈900).

## Escrever a cena (`V/scene.py`)

O modelo (`templates/cena_exemplo.py`) já faz: abertura descendo da placa até a dupla, dois-plano, mesa, objeto que sai da mesa, sobe, passa de uma mão para a outra com trecho "os dois seguram", recuo do braço, giro de vista (frente → 3/4 → perfil), troca de expressão, aceno de cabeça, sombra no chão, cortes secos e saída de cena por corte (`SAI_DE_CENA`, ótimo para "e sumiu"). Para uma história nova, edite só os blocos marcados **EDITE**: arquivos, ids/posições, `VISTAS`, `ROSTOS`, `ACENOS`, `CAMERA`, `eventos_objeto()`, `APROXIMA`, `RECUA`, `SAI_DE_CENA`. Use os tempos reais das palavras (arquivo de palavras + 0,3 s do respiro) para casar cada ação e cada corte com a fala. Detalhes da API: `references/api-do-boneco.md` e `references/acoes.md`.

As expressões usadas em `ROSTOS` precisam existir na ficha do personagem (`expressoes`).

`planos.json` (lido por `finalizar_projeto.py`): lista de planos com `id`, `start`, `end`, `composition`, `action`, `camera`, `transition` (os mesmos tempos do `CAMERA` da cena), o elenco (`cast`: id → `role`, `package`, `views` e, se o ator sai de cena, `shot_ids` só com os planos em que aparece) e os `beats`. O último plano é esticado até o fim do áudio. Exemplo:

```json
{"shots": [{"id": "rua", "start": 0, "end": 2.2, "composition": "...", "action": "...", "camera": "...", "transition": "corte seco"}],
 "cast": {"ze": {"role": "quem recebe", "package": "characters/ze", "views": ["front", "three_quarter", "side"]}},
 "beats": [{"start": 0, "end": 2.2, "action": "gancho"}]}
```

### O que o runtime reprova e como consertar

| Mensagem | Causa | Conserto |
|---|---|---|
| `forearm/upper not sufficiently readable` | braço cortado pela borda do quadro, ou escondido atrás de outro | cada ator inteiro dentro (ou inteiro fora) do quadro em todo plano; meia largura visível = 360 / s |
| `IK solution outside approved joint ranges` | mão alvo perto demais do ombro (cotovelo dobraria além do limite) ou atrás do corpo | afaste o objeto/ator; objeto a ~90–115 unidades do ator na horizontal e 170–190 acima dos pés |
| `Unreachable planar IK target` / `exceeds ... correction range` | alvo longe demais | aproxime ator e objeto (atores a ~280 unidades um do outro funcionam) |
| salto de articulação / `allow_cut` | troca de vista ou pulo sem corte | troca de vista só com `set_view(..., allow_cut=True)`; aproxime a mão pela pose `reach` (como no modelo) |
| `head ... neck` | aceno grande demais | até 20° no total e 7° por quadro (`reaction_nod` cuida) |
| `Declare project-local ... inputs` | arquivo lido que não está em `project.inputs` (ou `__pycache__`) | ponha a arte em `V/art/` e rode `finalizar_projeto.py` de novo; `PYTHONPYCACHEPREFIX` fora do projeto |
| `Caption text differs from exact narration` | legenda e story.json diferentes | rode `legendas_b6.py` de novo |
| `Protected B6 reference/example/test media` | arte demo/teste copiada | pinte arte nova; nunca copie arte de demo |

Nunca "conserte" alargando limites, mudando o `b6_puppet.py`/`caption_renderer.py` (são travados por hash: o runtime recusa cópia editada) ou marcando o projeto como diagnóstico.

## Legendas

- Fonte Archivo Black travada, branco com contorno escuro, baseline fixa no terço de baixo (perfil `eiffel-v44-portrait-archivo-black-v1`).
- `legendas_b6.py` corta em 1–3 palavras (até 4 se fecha a frase) e **no máximo 480 px = 2/3 da largura**, uma linha, nunca de borda a borda; troca seca entre frases. O texto aprovado manda; o arquivo de palavras só dá o tempo.

## Som

- Voz: `scripts/local_tts.py` (edge-tts, Andrew Multilingual, +25%). Se o vídeo ficar longo, corte palavras; nunca acelere mais.
- Música (CC BY 4.0, Kevin MacLeod) em `assets/audio/musica/`: `bgm-sneaky-snitch` (tramoia), `bgm-monkeys-spinning-monkeys` (meme leve), `bgm-fluffing-a-duck` (cartoon bobo), `bgm-investigations` (mistério cômico). Use −20 a −24 dB.
- Efeitos (CC0) em `assets/audio/efeitos/`: `papel`, `dinheiro-nota`, `moedas`, `whoosh`, `bing`, `squeak`. Coloque o efeito no quadro do contato (pegar, passar) ou da reação; não ponha whoosh em todo movimento de câmera.
- **Crédito obrigatório da música na descrição do vídeo** (texto pronto em `CREDITOS.md`).

## Limites honestos

- Bonecos **parados no lugar**: viram (frente/3/4/perfil), mexem braços (pegar, oferecer, receber, recolher), acenam a cabeça e trocam de cara. Não há caminhada, corrida, vista de costas nem sentar.
- Uma troca de mão por vez com um objeto (o modelo); mais objetos usam `props=[...]` (ver `references/api-do-boneco.md`).
- Só 9:16 nativo (720x1280). O `preview` cobre até 60 s; para mais, renderize em partes e junte no FFmpeg.
- O `report.json` sempre diz `delivery_ready: false`: a aprovação formal de 35 itens do projeto original (`approve`/`render`) não está nesta skill. O MP4 do `preview` é o arquivo final (qualidade nativa, sem faixa de diagnóstico, `purpose: production`). Revisar quadros e assistir é trabalho do Claude e do usuário.
- A voz do edge-tts é para o próprio canal, não para vídeo vendido a cliente.

## Arquivos

- `runtime/` — runtime B6 (run.py adaptado sem o motor V90 de demo; ajudantes travados por hash) e a fonte das legendas.
- `scripts/` — `novo_projeto`, `pintar_personagem`, `folha_personagem`, `pintar_cenario`, `pintura_b6` (pincel), `local_tts`, `align_captions`, `mixar_audio`, `legendas_b6`, `finalizar_projeto`.
- `templates/cena_exemplo.py` — cena modelo comentada.
- `references/` — API do boneco e ações (detalhes técnicos).
- `assets/audio/` — 4 músicas CC BY e 6 efeitos CC0 + licenças.
- `LICENSE` (MIT) e `CREDITOS.md`.
