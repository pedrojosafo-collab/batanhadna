# Correções do multiplayer — NutriGame

## Diagnóstico

O bloqueio aparente no início da partida tinha duas causas principais. O `GameFinal.tsx` executava um `useEffect` depois de um retorno condicional para o estado de carregamento. Quando a sala passava de ausente para disponível, a quantidade de Hooks chamada mudava entre renderizações e o React interrompia a tela com o erro `Rendered more hooks than during the previous render`.

Além disso, o fluxo de salas online ainda continha controles e lógica para inclusão do NutriBot. Embora a sala já recalculasse o estado de pronto em tempo real, o serviço não fazia a validação de início de forma atômica contra o estado mais recente da sala.

## Alterações realizadas

| Área | Correção aplicada |
|---|---|
| `client/src/pages/GameFinal.tsx` | Todos os Hooks passaram a ser executados antes de qualquer retorno condicional. A lógica do NutriBot foi removida deste fluxo de jogo online. |
| `client/src/pages/Lobby.tsx` | Removidos os controles, mensagens e depuração do NutriBot. Cada usuário continua a controlar somente o próprio botão de pronto. O lobby redireciona todos os jogadores ao observar `gameStarted`. |
| `client/src/lib/gameService.ts` | A entrada, alteração de pronto e início da partida passaram a usar transações do Firebase. O início exige que o solicitante seja o host, que existam pelo menos dois jogadores reais em salas online e que todos estejam prontos. |
| Presença e saída | Foi incluído registro de desconexão no Firebase, botão para sair da sala, remoção do jogador e de seu estado de pronto, recálculo natural de todos prontos e transferência determinística do host quando necessário. |
| Tipos e testes | O modo da sala foi tipado como `online` ou `offline`, mantendo compatibilidade com salas antigas. Foram incluídos testes automatizados do fluxo multiplayer. |

## Fluxo final da sala online

> Criar sala → compartilhar código → jogadores reais entram → cada jogador altera apenas o próprio estado de pronto → todos ficam prontos → host inicia → Firebase publica `gameStarted` → todos são encaminhados para `GameFinal`.

O NutriBot continua disponível apenas no código separado de suporte a partidas offline. Salas criadas pelo lobby ativo são explicitamente marcadas como `online` e não aceitam iniciar se houver bot ou menos de dois jogadores reais.

## Validações executadas

| Verificação | Resultado |
|---|---|
| Dois jogadores, nenhum pronto | Bloqueado corretamente |
| Host pronto e outro jogador não pronto | Bloqueado corretamente |
| Dois jogadores reais prontos | Partida iniciada e primeiro turno atribuído |
| Três jogadores com um não pronto | Bloqueado até o último jogador ficar pronto |
| Saída do host | Jogador removido, estado de pronto removido e host transferido |
| `pnpm check` | Concluído sem erros de TypeScript |
| `pnpm build` | Concluído com sucesso |

## Observação de infraestrutura

O projeto não possui um backend Express dedicado a salas; a coordenação online existente é feita pelo Firebase Realtime Database. Por isso, as regras de leitura–validação–escrita foram concentradas em transações atômicas do Firebase. Para proteção contra clientes maliciosos em produção, mantenha também regras de segurança do Firebase adequadas à política de acesso da aplicação.
