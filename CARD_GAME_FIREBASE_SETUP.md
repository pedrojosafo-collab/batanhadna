# Batalha de Cartas — configuração da partida

## O que foi conectado

- O lobby existente continua usando `lobbies/{codigo}` e autenticação anônima.
- A partida pública usa `games/{codigo}`: jogadores, corações, moedas, turno, sentido e desafio ativo.
- A mão de cada participante fica em `hands/{codigo}/{uid}`. Cada jogador cria e grava somente a própria mão.
- A pergunta enviada ao participante desafiado fica em `privateChallenges/{codigo}/{uid}` e só pode ser lida pelo UID destinatário.
- As trocas de mão usam `swapOffers/{codigo}/{uid}`: cada participante lê sua própria caixa e grava a resposta da troca, sem abrir a mão do adversário.
- Cada jogador começa com 4 cartas de perguntas, 3 corações e 0 moedas, exceto quem inicia, que recebe as 2 moedas do primeiro turno.

## Regras do Realtime Database

O arquivo `database.rules.json` contém as regras usadas por esta versão. No Firebase Console:

1. Abra **Realtime Database**.
2. Entre na aba **Rules**.
3. Faça uma cópia das regras atuais antes de alterar.
4. Publique o conteúdo de `database.rules.json`.
5. Confirme que o método **Anônimo** está ativado em Authentication.

As regras deixam os dados de `games` e `lobbies` disponíveis apenas para usuários autenticados. Em `hands` e `privateChallenges`, cada usuário só pode ler o caminho que termina no próprio UID. O envio de um desafio pode gravar a caixa privada do destinatário; a leitura continua restrita ao destinatário.

> Se o mesmo Realtime Database guardar dados de outro aplicativo, não substitua as regras sem mesclar os caminhos desse outro aplicativo.

## Regras implementadas nesta versão

- 4 perguntas iniciais por jogador.
- Mão privada por UID.
- 3 corações iniciais.
- 2 moedas quando o turno começa.
- Pergunta usada para desafiar um adversário.
- Acerto sem ajuda: pessoa desafiada recebe 2 moedas e 1 carta de ajuda.
- Acerto com ajuda: pessoa desafiada recebe 1 moeda.
- Erro sem ajuda: desafiante recebe 2 moedas.
- Erro com ajuda: desafiante recebe 4 moedas.
- Toda resposta errada tira 1 coração da pessoa desafiada e faz perder o turno; ao chegar a zero, ela é eliminada.
- Carta de ajuda: elimina uma alternativa incorreta.
- Habilidades disponíveis na loja: inverter a ordem, bloquear jogador, roubar até 2 moedas, escudo, trocar as mãos e forçar descarte de uma pergunta.
- Loja: ajuda (3), habilidade aleatória (6), coração (7) e escudo (8).
- Vitória do último jogador restante.

## Limitação técnica importante

Esta é uma primeira versão jogável com lógica executada nos clientes e transações do Realtime Database. As mãos são isoladas pelas regras de leitura por UID, mas as ações públicas da partida ainda não são validadas por um servidor confiável. Para impedir adulteração deliberada de moedas, respostas e turnos por um cliente modificado, a próxima etapa técnica seria mover a resolução das ações para Cloud Functions ou outro backend confiável.
