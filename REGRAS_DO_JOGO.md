# Batalha de Cartas — regras de trabalho

Este documento registra a base definida pelo jogador. Valores de economia são provisórios e devem ser ajustados depois de partidas de teste.

## Conceito
Jogo web multiplayer de cartas, sem tabuleiro. Cada jogador vê somente as próprias cartas. Os demais veem as ações públicas, resultados, moedas e corações, mas não a mão particular dos adversários.

## Objetivo
Eliminar os adversários e ser o último jogador sobrevivente.

## Turnos e moedas
- Cada jogador recebe 2 moedas quando chega sua vez.
- Moedas podem ser acumuladas e gastas na loja.

## Categorias de cartas

### Desafios / perguntas
- Na sua vez, o jogador escolhe uma carta de pergunta e um adversário para desafiar.
- O desafiado recebe a pergunta e pode responder normalmente ou usar uma carta de ajuda.
- Se acertar sem ajuda: recebe 1 carta de ajuda e 2 moedas.
- Se errar sem ajuda: quem desafiou recebe 2 moedas.
- Se usar ajuda e acertar: o desafiado recebe 1 moeda.
- Se usar ajuda e errar: quem desafiou recebe 4 moedas.
- Cada resposta errada faz o desafiado perder 1 coração e perder sua vez de jogar.

### Habilidades
Só podem ser usadas durante a própria vez. Exemplos definidos:
- Trocar a própria mão com a de um colega.
- Mudar a direção do jogo.
- Bloquear um colega específico.
- Roubar moedas.
- Fazer um adversário descartar uma carta.
- Proteger a própria mão contra troca.

### Ajuda
Só pode ser usada quando o jogador é desafiado. Exemplos definidos:
- Eliminar uma ou duas alternativas incorretas.
- Ver um trecho de texto que ajude a responder.
- Segunda chance.
- Receber uma dica adicional.

## Corações e eliminação
- A proposta inicial é começar com 3 corações.
- Cada pergunta errada remove 1 coração.
- Ao chegar a zero corações, o jogador é eliminado.
- É possível comprar corações na loja, no máximo 2 compras por jogador durante a partida.
- O máximo simultâneo proposto é 3 corações.

## Loja — preços iniciais para teste
| Item | Preço inicial | Efeito |
|---|---:|---|
| Carta de ajuda | 3 moedas | Compra uma carta de ajuda. |
| Bloqueio de ajuda | 5 moedas | Impede um colega escolhido de usar ajuda durante o efeito. |
| Imunidade a perguntas | 6 moedas | Protege contra desafios de perguntas durante o efeito. |
| Tirada de carta | 6 moedas | Retira aleatoriamente uma carta de ajuda ou habilidade de um colega. |
| Bloqueio da tirada | 4 moedas | Impede que outros jogadores retirem cartas da sua mão. |
| Retirada de coração | 12 moedas | Retira 1 coração de um adversário escolhido. |
| Escudo de coração | 8 moedas | Defende contra uma retirada de coração. |
| Compra de coração | 7 moedas | Recupera 1 coração, respeitando os limites definidos. |

## Ainda precisa ser definido
- Quantidade e composição das cartas iniciais.
- Duração exata dos efeitos temporários.
- Se proteções são ativadas automaticamente ou escolhidas pelo jogador no momento do ataque.
- Quantidade máxima de jogadores por sala.
- Categorias/assuntos e conteúdo do baralho de perguntas.
- Regras de desempate e abandono/desconexão.
- Ajustes de preços após testar a economia em partidas reais.

## Firebase
O Firebase do projeto anterior não deve ser reutilizado. A configuração será feita com um projeto Firebase novo e exclusivo para este jogo.
