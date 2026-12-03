<a id="b6-painted-puppet-runtime-v1"></a>
# Runtime de puppet pintado do B6 v1

`b6_puppet.py` usa Pillow, NumPy e OpenCV. Importe a cópia instalada por meio do `c.puppet_runtime` do motor de produção. Ele não contém ramificações por nome de papel, chamadas de rede, chamadas de modelo nem reparos específicos de cena.

<a id="character-package"></a>
## Pacote de personagem

`load_character(package_dir)` lê o `package.json` com esquema `b6-puppet/1`. Novos projetos de versão 2 exigem o pacote com `binding_version: 2`; pacotes legados continuam legíveis para projetos legados. Cada vista define:

- `sprites.body` e `sprites.head`: assets RGBA transparentes separados, cada um com `path` relativo, `sha256` verificado e matriz afim 3×3 explícita `image_to_local`. Caminhos do pacote não podem escapar do diretório do personagem. O opcional `sprites.heads` mapeia nomes de expressão para o mesmo formato de asset verificado. Todas as expressões permanecem na mesma vista de geometria, de modo que trocar a expressão não reinicia a continuidade dos membros. `head_anchor` é o ponto local ajustado do pescoço; se omitido, assume por padrão o centro inferior transformado da cabeça padrão. Uma âncora explícita deve permanecer próxima desse pescoço ajustado.
- Exatamente `arms.left` e `arms.right`, usando IDs anatômicos. Cada um precisa de `socket`, `exit_normal` de direção unitária, `exit_center`, `outlet_segment` real (dois pontos locais), `lengths` (dois comprimentos planares fixos), `pole` ±1, `upper_angle_range_deg`, `elbow_bend_range_deg`, `max_ik_offset` finito, `ink_width`, `hand_radius` e o asset `cuff`. O cuff é o alfa real da ponta da manga pintada, não uma silhueta da roupa inteira; seu próprio hash de asset e sua matriz são obrigatórios.
- Cinco pares de ângulos autorados em `poses` de cada braço: `rest`, `reach`, `offer`, `receive`, `retract`. Os ângulos são em graus com y da tela para baixo; o superior é absoluto a partir de +x; o ângulo do antebraço é `upper - pole*bend`. O repouso deve ser quase reto. `layer` é explicitamente `front` ou `back`.
- Cada vista de binding versão 2 exige `neck_attachment`, por exemplo `{"mount_polygon":[[-10,-295],[18,-295],[18,-292],[-10,-292]],"min_overlap_fraction":0.70,"min_overlap_thickness":2.0}`. Ajuste a faixa convexa ao pescoço pintado real, não ao retângulo do sprite nem a um ponto conveniente no tronco. A faixa deve ter área ≥8 unidades locais quadradas e ≥95% de cobertura principal de tinta opaca do corpo. Sua fração de sobreposição declarada não pode ser menor que 0.5; a espessura contínua não pode ser menor que 2 unidades locais. Calibre valores mais fortes contra a arte real e uma varredura completa de aceno/expressão. Reajuste cabeças pintadas existentes ao corpo em vez de desenhar um pescoço de enchimento genérico.
- O opcional `action_envelopes` por braço restringe apenas ações existentes nomeadas, por exemplo `{"reach":{"upper_angle_range_deg":[-10,85]}}`. Cada intervalo deve caber na faixa física da articulação do braço. O opcional `forbid_elbow_above_root_when_wrist_below_root: true` rejeita essa silhueta de mão pendente só para a ação declarada. São restrições de performance calibradas, não uma proibição universal de cotovelos levantados; alcances levantados genuínos precisam de suas próprias poses/envelope de ação autorados apropriados.
- O opcional `ink_path: {"mode":"continuous","sag":12}` por braço desenha um único traço contínuo de pressão variável da raiz da manga ajustada até o pulso exato. Omita-o para manter o caminho visível legado de dois ossos. `sag` é um deslocamento constante para baixo, local ao ator, no ponto médio da curva, finito e entre zero e um quarto do comprimento total dos ossos de controle; zero desenha um único traço reto. Isto é um estilo de desenho, não permissão para mudar alvos de mão nem o alcance fixo.
- Exatamente `legs.left` e `legs.right`: `hip`, `ankle`, `ink_width`, `foot_size`; são pernas de postura estática retas. O opcional `foot_asset` usa o formato RGBA verificado padrão, com `image_to_local` relativo ao tornozelo. Um braço também pode declarar `hand_asset`, relativo ao seu pulso, para preservar a mão pintada. Caminhar exige outro sistema autorado de postura/vista/contato dos pés; esta versão não afirma resolver a marcha.
- `ink_color` como cor hexadecimal CSS.

Limites opcionais de braço: `visibility_min` mapeia `upper`, `forearm`, `hand` para frações legíveis (cada uma ≥0.1); `min_screen_segment_px` tem padrão 4; `max_joint_step_ratio` tem padrão 0.5. A visibilidade é medida depois que todo sprite, manga, papel, outro ator e primeiro plano declarado foram realmente compostos. Reduzir esses valores para ocultar um defeito não é um fluxo de ajuste.

Dados de ajuste ausentes, deriva de hash de arte, sprites que não são RGBA, máscaras de cuff vazias, faixas de articulação inválidas e poses ausentes são rejeitados. Um cuff deve ficar local ao seu socket (extensão máxima de 1.1× o osso superior), sobrepor o alfa real do corpo pintado em pelo menos 98% e conter seu socket declarado; um alfa de roupa inteira é rejeitado. O personagem carregado expõe `views`, `fingerprint`, `package_path`, `character_id` e `art_hashes`. Os arrays do pacote carregado e mapas aninhados são somente leitura, para que uma cena não possa reajustar acidentalmente uma manga ou perna para todos os frames futuros.

<a id="scene-api"></a>
## API de cena

```python
runtime = c.puppet_runtime
keeper = runtime.Puppet(c.character_packages['keeper'], 'three_quarter', 'keeper')
pose = keeper.pose(
    action='offer', phase=0.8,
    placement=[[1, 0, 500], [0, 1, 660], [0, 0, 1]],
    wrist_targets={'right': [640, 500]},
    arm_actions={'left': {'action': 'rest', 'phase': 1}},
    head_variant=None,        # or a name verified in sprites.heads
    head_angle_deg=-5,          # rigid nod about the fitted neck
    frame_index=frame_index,
)
result = runtime.render_scene(
    (1280, 720), [pose],
    background=background_rgba,
    frame_index=frame_index,
)
runtime.validate_render_result(result, expected_actor_ids={'keeper'})
return result
```

`placement` e os alvos de pulso usam **pixels finais de saída**. Componha a transformação de câmera nos placements e nas coordenadas do papel de contato antes de resolver. O placement aceita apenas transformações de similaridade uniforme, incluindo rotações e reflexões. Reflexões transformam os dois membros anatômicos sem trocar seus IDs. Nenhum esticamento não uniforme nem compensação invisível de comprimento em Z é permitido.

`Puppet.pose` interpola pares de ângulos FK autorados (`retract` volta de offer, passando pelo waypoint retract autorado, até o repouso), depois aplica IK planar de 2 ossos limitado apenas às mãos de contato solicitadas. Alvos fora do alcance fixo, das faixas de articulação autoradas ou do raio de correção finito são rejeitados. Os polos do cotovelo não podem inverter. Saltos de articulação entre frames consecutivos são rejeitados. Passe `allow_cut=True` apenas em um corte real. Mudanças de vista exigem `set_view(view_id, allow_cut=True)`; isso não fabrica um desenho intermediário de giro.

Para `ink_path.mode='continuous'`, a cadeia fixa de dois ossos é um controle interno de alcance/ação, não o braço pintado. A quadrática real tem raiz e pulso como extremos e ponto de controle `midpoint(root,wrist) + [0,2*sag]`. Seu comprimento de arco pintado amostrado deve ser no máximo 1.05 vezes o alcance total de controle, as duas metades semânticas devem permanecer legíveis na escala de saída, sua tangente inicial deve emergir ao longo da saída do cuff ajustada, e o progresso ao longo da corda raiz-pulso deve avançar estritamente. Sag excessivo em um alcance curto é rejeitado porque dobra; reduza o sag do pacote ou reencene aquela pose. Encurtamento aparente é permitido para esta projeção de desenho animado; não há afirmação de que suas duas metades semânticas correspondam aos comprimentos anatômicos dos ossos. Nenhuma quina de cotovelo visível é exigida.

O renderizador rasteriza um pincel coerente com variação compartilhada de pressão/pigmento, depois particiona seu alfa no ponto médio real da curva em máscaras disjuntas `upper`/`forearm`. A união delas é o traço completo original, sem junção pintada duas vezes. Esses IDs mantêm a posse de contato, visibilidade e profundidade de objeto; a declaração de profundidade de `forearm` se aplica à metade posterior da curva real. Cuff, junção das metades da curva, pulso/mão e contato com objeto continuam sendo auditados a partir de pixels compostos. Mantenha esse modo de desenho estável durante o plano em vez de trocar de estilo para esconder um frame ruim.

Todo braço pode sobrescrever a ação/fase global com `arm_actions`. Uma única mão que oferece não deve levantar o braço não usado. Autore a preparação/alcance/fase de oferta FK daquele braço antes de aplicar o IK de contato limitado; não o deixe em `rest` e compense um objeto distante alargando `max_ik_offset`, faixas de articulação ou comprimentos de osso. Escolha a altura do alvo do objeto para caber no alcance de controle autorado, no tronco e nas silhuetas legíveis de mão/objeto pintadas. No modo visível de dois ossos, um alvo alto alcançável ainda pode produzir um cotovelo triangular de pico agudo; reencene o alvo ou o corpo em vez de aceitá-lo porque o IK passou. No modo contínuo, julgue a curva realmente desenhada em vez de exigir que seu cotovelo de controle oculto apareça. Quando um alvo excede o envelope aprovado, mude a pose ou a encenação. Preserve a instância de Puppet entre frames consecutivos para que as verificações temporais rodem.

O opcional `head_variant` escolhe um asset pertencente à vista atual. `head_angle_deg` é uma rotação rígida em torno de `view.head_anchor`, limitada a ±20° e 7° entre frames consecutivos. Um `head_pivot` explícito deve ser igual à âncora ajustada; deformação da cabeça ou pivôs arbitrários são rejeitados. `set_view` serve para mudanças reais de geometria, não para expressões comuns.

A âncora é um pivô de rotação, não evidência de fixação. Para uma montagem de pescoço declarada, o carregamento verifica cada expressão em neutro; cada aceno/expressão enviado é verificado de novo a partir dos componentes principais opacos reais de cabeça/corpo com amostragem local 4×. A sobreposição deles deve atingir a fração de área declarada e a espessura contínua em pelo menos metade da largura da montagem. Pontos de tinta soltos e destacados não podem fornecer a conexão. O compositor registra de forma independente o contato a partir do alfa RGBA de saída real; uma montagem totalmente cortada continua sendo verificada geometricamente. Uma aprovação em neutro não pode desculpar uma lacuna que apareça durante um aceno.

Os opcionais `ankle_targets={'left':[x,y], 'right':[x,y]}` mantêm os pés de postura em pontos de contato em pixels finais enquanto o tronco faz uma pequena inclinação. Cada alvo é limitado a 25% do comprimento autorado da perna a partir do tornozelo de postura transformado; o comprimento real do eixo reto deve ficar entre 92% e 108% da postura autorada. O QA registra o comprimento local real e `planted_space='screen_target'`, e define `fixed_length=None` para esse ajuste de postura limitado. Isso não deve ser descrito como marcha exata de comprimento fixo. Sem alvo, a perna mantém seu comprimento de postura local ao ator fixo. Os alvos realmente enviados são reverificados antes da rasterização.

<a id="single-contact-owner"></a>
## Dono único do contato

```python
timeline = runtime.ContactTimeline([
    {'t0': 0, 't1': 1, 'state': 'owner',
     'holders': [{'actor_id': 'keeper', 'arm': 'right', 'grip': [0, .5]}],
     'paper_start': [680, 500, 0]},
    {'t0': 1, 't1': 2, 'state': 'shared',
     'holders': [{'actor_id': 'keeper', 'arm': 'right', 'grip': [0, .5]},
                 {'actor_id': 'runner', 'arm': 'left', 'grip': [1, .5]}],
     'paper_start': [680, 500, 0]},
    {'t0': 2, 't1': 3, 'state': 'owner',
     'holders': [{'actor_id': 'runner', 'arm': 'left', 'grip': [1, .5]}],
     'paper_start': [680, 500, 0], 'paper_end': [710, 510, -5]},
], paper_size=(80, 36))
contact = timeline.sample(t)
# Each Puppet uses wrist_targets=contact.targets.get(actor_id, {}).
result = runtime.render_scene(size, actor_frames, paper=contact,
    paper_art=painted_letter_rgba, background=background,
    frame_index=frame_index)
```

`owner` tem um portador, `shared` tem dois portadores distintos de ator/braço, `release` não tem nenhum. Intervalos e extremos do papel devem ser contínuos. A transferência direta entre donos disjuntos é rejeitada; inclua um intervalo compartilhado. As pegadas UV ficam em `[0,1]²`, relativas ao único retângulo de papel. `paper_start/end` são `[center_x, center_y, angle_degrees]` em pixels finais. A linha do tempo é dona do papel e dos alvos de mão em conjunto; não anime outro papel nem reescreva os pulsos separadamente.

O opcional `paper_art` é uma imagem RGBA, ajustada uniformemente dentro de `paper_size`, com seu alfa real deformado usado no QA de contato. As pegadas devem ficar sobre pixels de papel visíveis; preenchimento transparente não é uma pegada válida. O papel padrão continua sendo um retângulo simples.

Uma pegada compartilhada usa um objeto físico com duas silhuetas de mão legíveis. Coloque quem entrega e quem recebe em UVs de pegada válidos e próximos em vez de empilhar as duas mãos completas em um pixel. Leve quem recebe ao longo do seu arco pré-contato até seu UV final antes de o intervalo compartilhado começar. A primeira pose de retirada de quem entrega começa em sua última pegada apoiada e segue uma rota clara além do alfa real do objeto, em vez de passar por trás do papel e parecer destacada. Inspecione os frames de aproximação e de liberação além da pose segurada; não esconda um antebraço apagado reduzindo os limiares de visibilidade.

<a id="multiple-props-and-a-projected-contact-plane"></a>
## Vários objetos e um plano de contato projetado

`transform_contact(contact, placement)` projeta um `ContactState` amostrado por uma similaridade de câmera uniforme e recalcula de forma independente seus alvos de mão. Isso preserva um retângulo de papel autorado e os UVs de pegada sob um pan, escala ou reflexão de câmera. Transformações não uniformes são rejeitadas.

Para um rasgo autorado em código ou dois objetos segurados simultaneamente, use linhas do tempo independentes e IDs estáveis:

```python
left = runtime.transform_contact(left_timeline.sample(t), camera_matrix)
right = runtime.transform_contact(right_timeline.sample(t), camera_matrix)
result = runtime.render_scene(size, actor_frames,
    props=[runtime.PropFrame('bill-left', left, left_painted_rgba),
           runtime.PropFrame('bill-right', right, right_painted_rgba)],
    background=background, frame_index=frame_index)
```

`props` e o `paper` legado não podem ser fornecidos juntos. Os IDs devem ser únicos. Cada `PropFrame` é dono da sua geometria de contato e do alfa da arte renderizada verificada. Uma única mão pode segurar dois pedaços reunidos apenas quando suas pegadas projetadas de forma independente coincidem em 0.75 pixel; alvos incompatíveis são rejeitados. Cada objeto emite seus próprios registros de identidade, pose, portadores, hash de arte e contato. Valores `ContactState` diretos também são revalidados quanto a estado, número de portadores, faixa UV e geometria uniforme antes da renderização; use `ContactTimeline` para manter as verificações de transferência de posse e continuidade de evento. Uma mudança de topologia, como um rasgo, precisa de um evento de cena explícito e linhas do tempo de pedaços autoradas de forma independente; o runtime não infere um rasgo nem fabrica sua animação. Ao reunir pedaços rasgados, termine a convergência física das pegadas antes de soltar a segunda mão de apoio. Mantenha um intervalo compartilhado legível na pose reunida, depois retire-se da última posição apoiada. Ajuste pivôs/ângulos/posições dos pedaços quando suas pegadas UV não convergirem; sobrescrever um alvo de mão conflitante ou limitar um UV fora da faixa não é um reparo.

Se um antebraço que alcança ou solta passa fisicamente na frente de um objeto, declare a profundidade real: `PropFrame('bill', contact, art, front_limb_parts=('giver:arm:right:forearm',))`. Só partes `upper`/`forearm` existentes nomeadas são aceitas. O compositor desenha a parte uma vez depois daquele objeto, mantendo a oclusão posterior original de corpo/cabeça/cuff/outro ator e o traço original completo como denominador de visibilidade. Ele registra a declaração no QA do objeto. As mãos continuam renderizando acima dos objetos e o primeiro plano final continua ocluindo todas as partes. Para um leque de peças adjacentes, declare a parte em todo objeto do seu grupo de profundidade contíguo; um grupo não contíguo é rejeitado. Isso muda a beleza real e o alfa auditado antes do QA, em vez de dispensar contato ou legibilidade. As partes padrão permanecem atrás do objeto; não use declarações de profundidade para reparar uma aproximação incorreta nem um cruzamento corporal impossível.

O opcional `foreground` deve vir acompanhado de `foreground_occlusion_mask` correspondendo exatamente ao seu alfa. O compositor atualiza os mattes finais reais de membros visíveis. Uma declaração explícita não desculpa um membro ilegível.

<a id="returned-evidence-and-acceptance"></a>
## Evidência retornada e aceite

`RenderResult` contém `beauty` (PIL RGBA final), `limb_masks`, `part_masks`, `id_image` (IDs estáveis uint32) e `qa`:

- `frame_index`, `errors`, `actors` (impressão digital do pacote/vista/hashes de arte).
- `arms` / `arm_records`, `legs` / `leg_records`, `contact_records`, `contact_errors` em pixels de saída reais.
- `neck_records`: cobertura da montagem pintada, fração e área de sobreposição cabeça/corpo, vão que atende à espessura contínua, pixels de sobreposição de saída reais, estado de corte e os hashes de alfa de cabeça/corpo renderizados.
- `arm_ids`, `leg_ids`, hashes SHA256 de parte/membro/beauty/ID.
- Contato real da saída da manga, frações de visibilidade de superior/antebraço/mão, conectividade da junção do caminho pintado, conectividade de pulso/mão, conectividade de perna reta/pé e contato objeto-mão projetado de forma independente. Os braços contínuos registram adicionalmente `ink_path_local/screen`, `ink_arclength_local/screen`, a `ink_join_screen` real e o hash completo da tinta sem oclusão. Seu `nodes_role` é `internal_fixed_reach_controls`; `control_fixed_lengths` e `control_actual_planar_lengths` descrevem esses controles. `fixed_lengths`, `actual_planar_lengths`, `elbow_connected` e `elbow_in_frame` são `None` para um braço pintado contínuo, de modo que a geometria interna não possa se passar por evidência de segmento pintado. Use `ink_halves_connected` e `ink_join_in_frame` para a junção real.
- O corte pelo viewport da câmera é distinto da oclusão: as frações de visibilidade comparam o alfa real da parte cortada sem oclusão com o alfa composto final. Uma parte totalmente fora da tela tem fração `None` e um sinalizador explícito `viewport_clipped_parts`; a conectividade é exigida quando o ponto final/centro de junção pintado real está dentro do canvas (`0 ≤ x < width`, `0 ≤ y < height`), sem margem expandida de raio de traço. O modo contínuo usa aqui o ponto médio real da curva, nunca seu cotovelo de controle oculto. Um socket logo fora da borda não deve ser falsamente obrigado a mostrar uma conexão de cuff invisível; as partes visíveis do braço que entra ainda usam os mesmos limiares de visibilidade. Pernas e pegadas de objetos totalmente fora da tela também são explícitas. Um personagem ou membro dentro do viewport engolido por um primeiro plano ou outra arte ainda reprova nos mesmos limiares de visibilidade. Atores fora da tela mantêm sua geometria, IDs de membro e identidade de elenco; o corte não pode esconder um osso inválido nem um cuff ajustado.

`render_scene` reverifica a geometria real do ActorFrame enviado (coordenadas finitas, raízes de socket, comprimentos planares fixos, ângulos de articulação permitidos, polo, direção de saída do cuff, tamanho de saída e correção de pose limitada), mesmo que o código da cena tenha editado nós depois de `Puppet.pose`. `validate_render_result(result, expected_actor_ids)` rejeita saída que não seja RenderResult, divergência de inventário de elenco ou de membros, erros de QA anteriores, ou beauty/máscaras/pixels de ID alterados após a auditoria. Adicione legendas pelo estágio de legenda da produção, não substituindo `result.beauty` no código da cena. Não contorne o QA de visibilidade retornando uma imagem separada.

Uma aprovação por máquina apenas permite a revisão visual. Verifique as silhuetas pintadas reais de pose final e as direções de traço na escala de saída nativa, depois assista à ação codificada em velocidade normal de reprodução. Inclua aproximação, passagem, rasgo e recuperação: pixels conectados e IK legal não conseguem estabelecer movimento natural nem desculpar um cotovelo visível quadrado ou uma curva dobrada. Inspecione também saídas de manga, as duas silhuetas de mão, transições de posse da pegada, ordem de oclusão e pés. Revise com a amostra primária escolhida em tamanho de cabeça equivalente; nunca use uma aprovação por máquina como evidência de que estilo ou performance foram aprovados.
