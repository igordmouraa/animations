<a id="b6-reusable-actions-and-camera-travel"></a>
# B6 ações reutilizáveis e deslocamento de câmera

Use `c.actions` do contexto de produção instalado. O helper é apenas código e
temporização: não contém imagens de personagem, história de exemplo, performance
de amostra nem vídeo. Ajuste primeiro o pacote de cada personagem novo e depois
reutilize essas interfaces de ação, em vez de reescrever a interpolação de
articulações a cada história nova.

O helper preserva a [API de puppet](api-do-boneco.md) existente e todas as
verificações finais de geometria/alfa pintado. Ele nunca altera comprimentos de
osso, encaixes de manga, limites de articulação, mínimos de visibilidade nem
ativos de vista. Um braço contínuo de um traço só mantém o `ink_path` do seu
pacote; essas temporizações não exigem um cotovelo visível.

<a id="one-acting-arm-continuous-timing"></a>
## Um braço atuando, temporização contínua

Construa as tracks uma única vez na montagem da cena, usando a **mesma instância
de runtime** do compositor:

```python
runtime = c.puppet_runtime
actor = runtime.Puppet(character, 'three_quarter', 'giver')
track = c.actions.offer_track(
    runtime, character.views['three_quarter'].arms['right'],
    start=1.2, reach=.25, offer=.18, hold=.35, retract=.32)

# Every consecutive frame uses this persistent Puppet instance.
frame = actor.pose(frame_index=index, placement=actor_matrix,
    arm_actions={'right': track.sample(t)},
    wrist_targets=contact.targets.get('giver', {}))
```

`offer_track` sequencia repouso → alcançar → oferecer → segurar → recolher →
repouso. `receive_track` sequencia repouso → alcançar → receber → segurar →
reverter receber/alcançar → repouso. O recolhimento começa na pose de
**oferecer** ajustada; usá-lo diretamente depois de uma pose de receber sem
relação causaria um salto. O preset de receber refaz o próprio caminho ajustado.
Só o braço especificado atua; deixe o braço não usado em repouso.

As durações são pontos de partida ajustáveis, não temporização de plano
obrigatória. Um gesto rápido pode falhar no limite temporal do runtime; estenda
a temporização ou refaça a encenação. Não amplie os limites. Um objeto recém-
adquirido deve seguir a retirada realmente suportada da mão que recebe, em vez
de ficar parado enquanto o braço recolhe.

Para uma performance diferente, use
`ArmTrack(runtime, arm, [ArmSegment(action, start, end, phase_start, phase_end), ...])`.
Só as cinco ações ajustadas são suportadas. Os intervalos devem ser contíguos e
os pontos finais reais de ângulo devem coincidir. Ambos os extremos se mantêm
fora da track. A track devolve apenas `{'action': ..., 'phase': ...}`; ela não
consegue contornar `Puppet.pose` nem o QA de raster. Ela não sintetiza uma
virada nem uma caminhada a partir de uma única vista.

<a id="one-prop-and-explicit-ownership"></a>
## Um objeto e posse explícita

```python
timeline = c.actions.handoff_timeline(runtime,
    start=1.4, shared_start=1.9, shared_end=2.15, end=2.7,
    giver={'actor_id': 'giver', 'arm': 'right', 'grip': [.18, .65]},
    recipient={'actor_id': 'recipient', 'arm': 'left', 'grip': [.78, .65]},
    paper_size=(84, 40), initial_pose=[20, -205, 0],
    shared_pose=[0, -205, 0], final_pose=[-20, -210, -3])
contact = runtime.transform_contact(timeline.sample(t), contact_plane_matrix)
```

As coordenadas acima ilustram a API, não uma encenação aprovada. Escolha-as
para os novos atores e para a arte opaca real do objeto. O construtor usa o
`ContactTimeline` estrito já existente: quem entrega sozinho → ambas as mãos de
apoio distintas → quem recebe sozinho. O intervalo compartilhado deve ter
duração positiva. O mesmo retângulo do objeto detém sua pose, as pegadas UV e
cada alvo de mão de apoio. Aproxime a pegada de quem recebe antes do contato
compartilhado e comece a retirada de quem entrega na última pegada suportada;
nenhuma das duas é inferida por esse construtor de posse.

O runtime ainda rejeita alvos inalcançáveis e correções de IK excessivas na pose
autoral. Mova o ator/objeto ou ajuste a pose ajustada quando necessário. O alfa
real do objeto, a saída da manga e ambas as mãos devem continuar legíveis antes,
durante e depois do contato. Uma única timeline de contato legal não consegue
provar atuação natural.

<a id="a-small-reaction-and-a-deliberate-camera-landing"></a>
## Uma reação pequena e um pouso de câmera deliberado

`reaction_nod(t, start=..., attack=.10, settle=.22, angle=3)` devolve um único
acento rígido de cabeça e um retorno a zero. Envie-o como `head_angle_deg`; as
verificações existentes de sobreposição de pescoço e temporais continuam
valendo. Selecione a expressão pintada separadamente. Ele não adiciona balanço
automático de corpo nem tremidas repetidas.

```python
landing = c.actions.camera_landing(base_camera,
    world_anchor=(220, -250, 1400), screen_anchor=(340, 510),
    z=210, focal=1800)
travel = c.actions.CameraTravel(c.space, base_camera,
    start=3.0, end=3.35,
    destination={key: getattr(landing, key) for key in ('x', 'y', 'z', 'focal')},
    purpose='Land on the buyer noticing the unexpected object')
camera = travel.sample(t)
```

`camera_landing` resolve a posição da câmera para um sujeito explícito do mundo
e um destino na tela. `CameraTravel` interpola apenas as coordenadas da câmera e
depois se mantém no pouso. Use deslocamento lateral para uma revelação,
deslocamento em profundidade para uma reação e cortes explícitos para espaços
diferentes. O propósito é metadado de planejamento; não é um sinalizador de
aprovação criativa. `travel.trace(t, anchors)` registra as âncoras reais do
mundo projetadas, para revisão local.

Arte ampla de parede/chão e primeiro plano/plano médio/fundo colocados
separadamente continuam necessários. Projete cada âncora visível ao longo do
deslocamento para pegar interseções com o plano próximo e arte faltante.
Renderize os billboards dos personagens com uma transformação de similaridade
uniforme; nunca estique o personagem para fabricar perspectiva. Não adicione
deslocamento, tremidas nem movimento de ator só para preencher uma cota
arbitrária.

<a id="verification-boundary"></a>
## Limite da verificação

Os testes executáveis exercitam pontos finais contínuos, comprimentos de
controle fixos, isolamento por braço, rejeição de alvos inalcançáveis, contato
compartilhado, coincidência projetada entre mão e objeto, pousos de câmera
estáveis e paralaxe de profundidade. Essas são garantias de implementação
reutilizáveis. Elas **não** certificam pincelada, gesto natural, expressão,
riqueza de câmera nem qualidade igual à da amostra. Revise o novo movimento
codificado real contra a amostra primária, mantendo o padrão de qualidade
existente de 35 itens e a revisão final de áudio/legendas.
