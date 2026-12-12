# Firebase — Batalha de Cartas

Este projeto está configurado para o Firebase `batalhadna`.

## Serviços utilizados
- Firebase Authentication com login anônimo.
- Realtime Database para os dados online da partida.

## Configuração local
As variáveis estão no arquivo `.env.local` (ignorado pelo Git). Não publique esse arquivo em repositórios públicos.
A configuração Web do Firebase identifica o projeto e não é uma chave privada de serviço.

## Importante antes de habilitar salas
Não use regras públicas (`.read: true` e `.write: true`). A estrutura antiga `rooms/...` do NutriGame não deve ser reaproveitada para o Batalha de Cartas: ela contém lógica de tabuleiro antiga e não separa adequadamente as mãos privadas.
As regras definitivas precisam separar dados públicos da sala e a mão privada em um caminho por UID, validando o UID autenticado. Isso será feito junto com a implementação das operações de partida.

## Estado desta etapa
- Configuração do novo projeto adicionada.
- Instância do Realtime Database exportada.
- Instância do Authentication exportada.
- A criação/entrada em salas e a lógica de jogo ainda não foram ativadas nesta etapa.


## Lobby multiplayer implementado
- Criar sala gera um código de 6 caracteres em `lobbies/{codigo}`.
- Entrar em sala usa o código e adiciona o UID autenticado.
- A tela `/room/{codigo}` acompanha os jogadores em tempo real.
- Cada jogador confirma sua própria prontidão; o anfitrião também precisa confirmar.
- O início é bloqueado no cliente e revalidado por transação no Realtime Database até que todos estejam prontos.
- Este caminho contém somente dados do lobby. Não armazene mãos/cartas privadas nele.

**Atenção às regras:** a criação e entrada dependem das regras do Realtime Database permitirem leitura e gravação autenticadas em `lobbies`. Não torne o banco inteiro público. Antes de colocar dados sensíveis ou mãos de cartas, será necessário endurecer as regras e separar os dados privados por UID.

### Regras temporárias para testar somente o lobby
O arquivo `database.rules.lobby.mvp.json` contém regras que permitem leitura/gravação autenticada apenas em `lobbies`. Elas são uma configuração provisória de MVP: qualquer usuário autenticado pode alterar dados do lobby. Use somente para testar a sala de espera e não coloque mãos, respostas privadas ou cartas secretas nesse caminho. Antes do jogo completo, substituiremos por regras mais restritas, com dados privados separados por UID.


## Partida de cartas

Consulte `CARD_GAME_FIREBASE_SETUP.md` para a estrutura da partida, as regras de privacidade por UID e a publicação de `database.rules.json`. A tela `/game/{codigo}` agora usa o lobby existente e não utiliza mais o tabuleiro antigo.
