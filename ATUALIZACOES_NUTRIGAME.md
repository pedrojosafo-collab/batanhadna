# Atualizações visuais do NutriGame

- Avatares do lobby agora usam ilustrações SVG locais em vez de caracteres emoji.
- Os avatares dos participantes na sala e as peças dos jogadores no tabuleiro usam as mesmas imagens.
- Casas do tabuleiro usam imagens SVG para início, chegada, prisão e níveis de dificuldade.
- Tabuleiro reorganizado com CSS Grid de 10 colunas e dimensões menores em telas estreitas.
- Ajustes de espaçamento e largura no lobby e na tela de partida para celular.
- Os valores de avatar enviados ao Firebase continuam sendo os mesmos emojis antigos; isso preserva a compatibilidade com salas e dados já existentes. A interface converte esses valores em imagens localmente.

Arquivos principais:
- `client/src/components/AnimalAvatar.tsx`
- `client/src/components/Board.tsx`
- `client/src/pages/Lobby.tsx`
- `client/src/pages/GameFinal.tsx`
- `client/src/index.css`
- Imagens: `client/public/animals/` e `client/public/board/`

Observação: a instalação das dependências não terminou no ambiente de edição, então não foi possível executar o build de validação. Faça `npm install` e `npm run build` no seu ambiente antes de publicar.
