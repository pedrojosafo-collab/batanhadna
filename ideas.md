# Direção visual do NutriGame

## Três caminhos considerados

### Abordagem 1 — Sala de Aula Editorial
**Very Brief Intro:** Uma interface didática com textura de papel, verde folha e amarelo cítrico, equilibrando jogo e material pedagógico.
**Probability:** 0.07

### Abordagem 2 — Arena Neon de Competição
**Very Brief Intro:** Uma sala escura, energética e competitiva, com contrastes luminosos e feedbacks rápidos para enfatizar o ritmo multiplayer.
**Probability:** 0.04

### Abordagem 3 — Caderno de Campo Avícola
**Very Brief Intro:** Um sistema mais artesanal, inspirado em cadernos de observação e ilustrações de produção, com sinais visuais orgânicos.
**Probability:** 0.08

## Abordagem escolhida: Sala de Aula Editorial

### Design Movement
Editorial educacional contemporâneo, combinando materialidade de papel, sinalização de jogos de tabuleiro e organização de interfaces de laboratório.

### Core Principles
1. **Estado legível:** prontidão, turno, presença e bloqueios devem ser entendidos sem depender apenas de cor.
2. **Trilha espacial clara:** o tabuleiro deve comunicar a ordem do percurso visualmente.
3. **Contraste funcional:** superfícies escuras e acentos cítricos dão foco às ações importantes.
4. **Feedback honesto:** nenhum jogador ou estado é simulado; o que aparece vem do estado real da sala.

### Color Philosophy
Verde profundo comunica crescimento e nutrição; amarelo cítrico sinaliza ação e atenção; vermelho e azul aparecem como estados pedagógicos específicos, não como decoração. O fundo escuro mantém os avatares e as casas legíveis em telas menores.

### Layout Paradigm
A interface usa blocos assimétricos e áreas de contexto: a sala prioriza a lista viva de jogadores, enquanto a partida mantém o tabuleiro como núcleo e concentra controles na lateral.

### Signature Elements
- Marcadores circulares de jogadores sobre as casas.
- Faixas de cor nas casas para indicar dificuldade.
- Microcopy de estado com verbos claros: “Aguardando”, “Pronto”, “Sua vez”.

### Interaction Philosophy
Toda ação confirma o estado compartilhado: clicar em “Estou pronto” altera a lista de todos; iniciar só é possível quando a sala realmente atende às regras; ações indisponíveis continuam explicadas.

### Animation
Transições curtas, com entrada suave de jogadores e mudança de estado sem deslocar o layout. Peças podem receber elevação discreta ao mudar de casa; mensagens de bloqueio aparecem sem saltos de layout. Respeitar `prefers-reduced-motion`.

### Typography System
Títulos em uma fonte display arredondada e legível; corpo em uma sans humanista. Hierarquia: título da tela, código da sala em monoespaçada, nomes dos jogadores em peso semibold e status em tamanho menor, mas sempre legível.

### Brand Essence
**Um jogo de nutrição avícola para turmas e grupos que aprendem competindo juntos, com estado multiplayer transparente e tabuleiro didático.** Personalidade: claro, cooperativo, enérgico.

### Brand Voice
Headlines e CTAs são diretos, encorajadores e específicos; microcopy explica o motivo de bloqueios sem culpar o jogador.

> “Todos prontos? A trilha começa agora.”

> “Aguardando quem ainda está escolhendo seu próximo passo.”

### Wordmark & Logo
Símbolo de uma folha que também funciona como ficha de tabuleiro, sem depender de texto para reconhecimento. O símbolo usa verde profundo com pequeno acento cítrico.

### Signature Brand Color
**Verde folha NutriGame — `#1f7a52`**, usado para presença, prontidão e progressão positiva.

## Style Decisions
- Preservar a identidade escura já existente, mas priorizar contraste e legibilidade sobre efeitos decorativos.
- O tabuleiro deve ser o elemento visual dominante durante a partida.
- A lista de jogadores é uma fonte de verdade compartilhada, nunca uma cópia local.
- Assets gerados disponíveis no ciclo do projeto: `/manus-storage/nutrigame-mark_fe2b69c4.png`, `/manus-storage/nutrigame-lobby-bg_fbbf3e2a.png`, `/manus-storage/nutrigame-board-texture_59169ba6.png` e `/manus-storage/nutrigame-win-accent_c94211f3.png`.
