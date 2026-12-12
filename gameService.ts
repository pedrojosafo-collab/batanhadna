import { database } from "./firebase";
import {
  ref,
  set,
  get,
  update,
  onValue,
  remove,
  runTransaction,
  onDisconnect,
} from "firebase/database";

import { AnswerResult, GameRoom, Player, Difficulty, Question } from "types";
import { QUESTIONS } from "@shared/questions";

const generateRoomCode = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const PRISON_CELLS = [12, 26, 40];

const DIFFICULTIES: Difficulty[] = [
  "easy",
  "medium",
  "hard",
];

const createBoardLevels = (): Difficulty[] => {
  const levels = Array.from(
    { length: 50 },
    () =>
      DIFFICULTIES[
        Math.floor(Math.random() * DIFFICULTIES.length)
      ],
  );

  levels[0] = "easy";
  levels[49] = "hard";

  return levels;
};

export const gameService = {
  // =====================================================
  // CRIAR SALA
  // =====================================================

  async createRoom(
    hostId: string,
    hostName: string,
    hostAvatar: string,
    hostColor: string,
  ): Promise<string> {
    const roomCode = generateRoomCode();

    const roomRef = ref(
      database,
      `rooms/${roomCode}`,
    );

    const newRoom: GameRoom = {
      roomCode,

      hostId,

      // Salas criadas por este fluxo são exclusivamente multiplayer real.
      mode: "online",

      players: {
        [hostId]: {
          id: hostId,
          name: hostName,
          avatar: hostAvatar,
          color: hostColor,
          position: 0,
          isReady: false,
          score: 0,
          isCurrentTurn: true,
        },
      },

      gameStarted: false,

      currentPlayerIndex: 0,

      boardSize: 50,

      boardLevels: createBoardLevels(),

      prisonCells: PRISON_CELLS,

      prisonNotice: null,

      currentQuestion: null,

      currentDifficulty: null,

      currentDiceValue: 0,

      questionResolved: false,

      answerResult: null,

      winnerId: null,

      createdAt: Date.now(),
    };

    await set(roomRef, newRoom);

    console.log(
      "✅ Sala criada:",
      roomCode,
    );

    return roomCode;
  },

  // =====================================================
  // ADICIONAR BOT
  // =====================================================

  async addBot(
    roomCode: string,
  ): Promise<boolean> {
    const code = roomCode
      .toUpperCase()
      .trim();

    const roomRef = ref(
      database,
      `rooms/${code}`,
    );

    const snapshot = await get(roomRef);

    if (!snapshot.exists()) {
      return false;
    }

    const room =
      snapshot.val() as GameRoom;

    if (room.players?.nutribot) {
      return true;
    }

    const bot: Player = {
      id: "nutribot",
      name: "NutriBot",
      avatar: "🤖",
      color: "#8B5CF6",
      position: 0,
      isReady: true,
      score: 0,
      isCurrentTurn: false,
    };

    await set(
      ref(
        database,
        `rooms/${code}/players/nutribot`,
      ),
      bot,
    );

    await set(
      ref(
        database,
        `rooms/${code}/updatedAt`,
      ),
      Date.now(),
    );

    console.log(
      "🤖 NutriBot adicionado:",
      code,
    );

    return true;
  },

  // =====================================================
  // ENTRAR NA SALA
  // =====================================================

  async joinRoom(
    roomCode: string,
    playerId: string,
    playerName: string,
    playerAvatar: string,
    playerColor: string,
  ): Promise<boolean> {
    const code = roomCode.toUpperCase().trim();
    const roomRef = ref(database, `rooms/${code}`);
    
    // Busca os dados da sala uma única vez
    const snapshot = await get(roomRef);
    if (!snapshot.exists()) return false;
    
    const room = snapshot.val() as GameRoom;
    
    // Se o jogador já está na sala, apenas retorna sucesso
    if (room.players?.[playerId]) return true;
    
    // Bloqueia se a partida já começou ou terminou
    if (room.gameStarted || room.winnerId) return false;

    const newPlayer: Player = {
      id: playerId,
      name: playerName,
      avatar: playerAvatar,
      color: playerColor,
      position: 0,
      isReady: false,
      score: 0,
      isCurrentTurn: false,
    };

    // Usa update para ser atômico apenas no nó do jogador, evitando conflitos de transação
    await update(ref(database, `rooms/${code}/players`), {
      [playerId]: newPlayer
    });
    
    await update(roomRef, { updatedAt: Date.now() });

    return true;
  },
  // =====================================================
  // PEGAR DADOS DA SALA
  // =====================================================

  async getRoomData(
    roomCode: string,
  ): Promise<GameRoom | null> {
    const code = roomCode
      .toUpperCase()
      .trim();

    const snapshot = await get(
      ref(
        database,
        `rooms/${code}`,
      ),
    );

    if (!snapshot.exists()) {
      return null;
    }

    return snapshot.val() as GameRoom;
  },

  // =====================================================
  // ESCUTAR SALA EM TEMPO REAL
  // =====================================================

  subscribeToRoom(
    roomCode: string,
    callback: (room: GameRoom) => void,
  ): () => void {
    const code = roomCode
      .toUpperCase()
      .trim();

    const roomRef = ref(
      database,
      `rooms/${code}`,
    );

    console.log(
      "👂 Conectando à sala:",
      code,
    );

    return onValue(
      roomRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          console.log(
            "❌ Sala não encontrada:",
            code,
          );

          return;
        }

        const room =
          snapshot.val() as GameRoom;

        const players =
          Object.values(
            room.players || {},
          );

        console.log(
          "================================",
        );

        console.log(
          "🔄 SALA ATUALIZADA:",
          code,
        );

        console.log(
          "👥 Jogadores:",
          players.map(
            (player) => ({
              id: player.id,
              name: player.name,
              ready: player.isReady,
            }),
          ),
        );

        console.log(
          "Quantidade:",
          players.length,
        );

        console.log(
          "================================",
        );

        callback(room);
      },

      (error) => {
        console.error(
          "❌ Erro no listener Firebase:",
          error,
        );
      },
    );
  },

  // =====================================================
  // READY
  // =====================================================

  async setPlayerReady(
    roomCode: string,
    playerId: string,
    isReady: boolean,
  ) {
    const code = roomCode.toUpperCase().trim();
    
    // Atualiza diretamente o status do jogador. É mais rápido e evita erros de transação.
    await update(ref(database, `rooms/${code}/players/${playerId}`), {
      isReady: isReady
    });
    
    await update(ref(database, `rooms/${code}`), {
      updatedAt: Date.now()
    });
  },
  // =====================================================
  // POSIÇÃO
  // =====================================================

  async updatePlayerPosition(
    roomCode: string,
    playerId: string,
    position: number,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    await set(
      ref(
        database,
        `rooms/${code}/players/${playerId}/position`,
      ),
      position,
    );
  },

  // =====================================================
  // SCORE
  // =====================================================

  async updatePlayerScore(
    roomCode: string,
    playerId: string,
    score: number,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    await set(
      ref(
        database,
        `rooms/${code}/players/${playerId}/score`,
      ),
      score,
    );
  },

  // =====================================================
  // INICIAR PARTIDA
  // =====================================================

  async startGame(roomCode: string, requesterId: string) {
    const code = roomCode.toUpperCase().trim();
    const roomRef = ref(database, `rooms/${code}`);

    console.log("🚀 INICIANDO PARTIDA:", code, "solicitante:", requesterId);

    // Para iniciar a partida, o host é o único que escreve neste momento.
    // Usamos get + update em vez de runTransaction porque a transação estava
    // podendo receber null mesmo enquanto o listener já enxergava a sala.
    const snapshot = await get(roomRef);

    if (!snapshot.exists()) {
      console.error("❌ startGame: sala não encontrada:", code);
      throw new Error(`Sala não encontrada: ${code}`);
    }

    const currentRoom = snapshot.val() as GameRoom;

    if (currentRoom.gameStarted) {
      console.log("ℹ️ A partida já estava iniciada:", code);
      return;
    }

    if (currentRoom.hostId !== requesterId) {
      throw new Error("Somente o dono da sala pode iniciar a partida.");
    }

    const players = Object.values(currentRoom.players || {}).filter(Boolean);
    const isOnline = currentRoom.mode !== "offline";
    const hasBot = players.some((player) => player.id === "nutribot");

    if (isOnline && (players.length < 2 || hasBot)) {
      throw new Error("Uma sala online precisa de pelo menos dois jogadores reais.");
    }

    if (!players.length) {
      throw new Error("Não há jogadores na sala.");
    }

    if (!players.every((player) => player.isReady)) {
      throw new Error("Todos os jogadores precisam estar prontos.");
    }

    const playersWithFirstTurn = Object.fromEntries(
      players.map((player, index) => [
        player.id,
        {
          ...player,
          isCurrentTurn: index === 0,
        },
      ]),
    );

    await update(roomRef, {
      players: playersWithFirstTurn,
      gameStarted: true,
      currentPlayerIndex: 0,
      currentQuestion: null,
      currentDifficulty: null,
      currentDiceValue: 0,
      questionResolved: false,
      answerResult: null,
      prisonNotice: null,
      winnerId: null,
      turnStartedAt: Date.now(),
      updatedAt: Date.now(),
    });

    console.log("✅ PARTIDA INICIADA:", code);
  },

  // =====================================================
  // PRÓXIMO TURNO
  // =====================================================

  async nextTurn(
    roomCode: string,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    const roomRef = ref(
      database,
      `rooms/${code}`,
    );

    const snapshot =
      await get(roomRef);

    if (!snapshot.exists()) {
      return;
    }

    const room =
      snapshot.val() as GameRoom;

    const ids = Object.keys(
      room.players || {},
    );

    if (!ids.length) {
      return;
    }

    const nextIndex =
      (
        (room.currentPlayerIndex ?? 0) +
        1
      ) % ids.length;

    const nextPlayer = room.players?.[ids[nextIndex]];
    const nextPlayerIsPrisoner = Boolean(
      nextPlayer?.prisonTurnsRemaining && nextPlayer.prisonTurnsRemaining > 0,
    );

    const updates: Record<
      string,
      unknown
    > = {
      currentPlayerIndex:
        nextIndex,

      currentQuestion: null,

      currentDifficulty: null,

      currentDiceValue: 0,

      questionResolved: false,

      answerResult: null,

      prisonNotice: nextPlayerIsPrisoner
        ? {
            playerId: nextPlayer!.id,
            playerName: nextPlayer!.name,
            cell: nextPlayer!.position,
            createdAt: Date.now(),
          }
        : null,

      turnStartedAt: Date.now(),

      updatedAt: Date.now(),
    };

    ids.forEach(
      (id, index) => {
        updates[
          `players/${id}/isCurrentTurn`
        ] = index === nextIndex;
      },
    );

    await update(
      roomRef,
      updates,
    );
  },

  // =====================================================
  // PUBLICAR PERGUNTA
  // =====================================================

  async publishTurnQuestion(
    roomCode: string,
    question: Question,
    difficulty: Difficulty,
    diceValue: number,
    turnStartPosition?: number,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    await update(
      ref(
        database,
        `rooms/${code}`,
      ),
      {
        currentQuestion:
          question,

        currentDifficulty:
          difficulty,

        currentDiceValue:
          diceValue,

        turnStartPosition:
          turnStartPosition ?? 0,

        questionResolved:
          false,

        answerResult:
          null,

        updatedAt:
          Date.now(),
      },
    );
  },

  // =====================================================
  // RESOLVER PERGUNTA
  // =====================================================

  async claimQuestion(
    roomCode: string,
    playerId: string,
  ): Promise<boolean> {
    const code = roomCode
      .toUpperCase()
      .trim();

    const lockRef = ref(
      database,
      `rooms/${code}/questionResolved`,
    );

    const result =
      await runTransaction(
        lockRef,
        (current: string | boolean | null) => {
          if (
            current === null ||
            current === false ||
            current === undefined
          ) {
            return playerId;
          }

          return current;
        },
      );

    return (
      result.committed &&
      result.snapshot.val() === playerId
    );
  },

  // =====================================================
  // RESOLVER RESPOSTA OFICIAL
  // =====================================================

  async resolveQuestion(
    roomCode: string,
    playerId: string,
    selectedAnswer: number,
  ): Promise<AnswerResult | null> {
    const code = roomCode.toUpperCase().trim();
    const roomRef = ref(database, `rooms/${code}`);

    const transaction = await runTransaction(
      roomRef,
      (currentRoom: GameRoom | null) => {
        if (
          !currentRoom ||
          !currentRoom.gameStarted ||
          currentRoom.questionResolved
        ) {
          return currentRoom;
        }

        const player = currentRoom.players?.[playerId];
        const question = currentRoom.currentQuestion;
        const diceValue = Number(currentRoom.currentDiceValue ?? 0);

        if (!player || !question || diceValue < 1) {
          return currentRoom;
        }

        const answerResult: AnswerResult = {
          playerId,
          playerName: player.name,
          correct: selectedAnswer === question.correct,
          diceValue,
          turnStartedAt: currentRoom.turnStartedAt,
          resolvedAt: Date.now(),
        };

        const landedOnPrison =
          answerResult.correct &&
          (currentRoom.prisonCells ?? PRISON_CELLS).includes(player.position);

        return {
          ...currentRoom,
          players: landedOnPrison
            ? {
                ...currentRoom.players,
                [playerId]: {
                  ...player,
                  prisonTurnsRemaining: 1,
                },
              }
            : currentRoom.players,
          questionResolved: playerId,
          answerResult,
          updatedAt: Date.now(),
        };
      },
    );

    const resolvedRoom = transaction.snapshot.val() as GameRoom | null;
    const answerResult = resolvedRoom?.answerResult;

    if (
      !transaction.committed ||
      !answerResult ||
      answerResult.playerId !== playerId
    ) {
      return null;
    }

    return answerResult;
  },

  // =====================================================
  // CONFIRMAR TURNO PERDIDO NA PRISÃO
  // =====================================================

  async confirmPrisonTurn(
    roomCode: string,
    playerId: string,
  ): Promise<boolean> {
    const code = roomCode.toUpperCase().trim();
    const roomRef = ref(database, `rooms/${code}`);

    const transaction = await runTransaction(
      roomRef,
      (currentRoom: GameRoom | null) => {
        if (!currentRoom?.prisonNotice || currentRoom.prisonNotice.playerId !== playerId) {
          return currentRoom;
        }

        const ids = Object.keys(currentRoom.players || {});
        const currentIndex = currentRoom.currentPlayerIndex ?? 0;
        const currentPlayer = currentRoom.players?.[playerId];

        if (
          !currentPlayer ||
          !currentPlayer.isCurrentTurn ||
          (currentPlayer.prisonTurnsRemaining ?? 0) < 1 ||
          !ids.length
        ) {
          return currentRoom;
        }

        const nextIndex = (currentIndex + 1) % ids.length;
        const nextPlayer = currentRoom.players[ids[nextIndex]];
        const nextPlayerIsPrisoner = Boolean(
          nextPlayer?.prisonTurnsRemaining && nextPlayer.prisonTurnsRemaining > 0,
        );

        const players = Object.fromEntries(
          ids.map((id, index) => [
            id,
            {
              ...currentRoom.players[id],
              isCurrentTurn: index === nextIndex,
              ...(id === playerId ? { prisonTurnsRemaining: 0 } : {}),
            },
          ]),
        );

        return {
          ...currentRoom,
          players,
          currentPlayerIndex: nextIndex,
          currentQuestion: null,
          currentDifficulty: null,
          currentDiceValue: 0,
          questionResolved: false,
          answerResult: null,
          prisonNotice: nextPlayerIsPrisoner
            ? {
                playerId: nextPlayer.id,
                playerName: nextPlayer.name,
                cell: nextPlayer.position,
                createdAt: Date.now(),
              }
            : null,
          turnStartedAt: Date.now(),
          updatedAt: Date.now(),
        };
      },
    );

    return transaction.committed;
  },

  // =====================================================
  // DEFINIR VENCEDOR
  // =====================================================

  async setWinner(
    roomCode: string,
    playerId: string,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    await update(
      ref(
        database,
        `rooms/${code}`,
      ),
      {
        winnerId: playerId,

        currentQuestion: null,

        updatedAt: Date.now(),
      },
    );
  },

  // =====================================================
  // LIMPAR PERGUNTA
  // =====================================================

  async clearCurrentQuestion(
    roomCode: string,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    await update(
      ref(
        database,
        `rooms/${code}`,
      ),
      {
        currentQuestion: null,

        currentDifficulty: null,

        currentDiceValue: 0,

        updatedAt: Date.now(),
      },
    );
  },

  // =====================================================
  // PERGUNTA ALEATÓRIA
  // =====================================================

  getRandomQuestion(
    difficulty: Difficulty,
  ): Question {
    const pool =
      QUESTIONS[difficulty];

    if (!pool?.length) {
      throw new Error(
        `Nenhuma pergunta encontrada para ${difficulty}`,
      );
    }

    const raw =
      pool[
        Math.floor(
          Math.random() * pool.length,
        )
      ];

    const options = [
      ...raw.options,
    ];

    const correctText =
      options[raw.correct];

    for (
      let i = options.length - 1;
      i > 0;
      i--
    ) {
      const j = Math.floor(
        Math.random() * (i + 1),
      );

      [
        options[i],
        options[j],
      ] = [
        options[j],
        options[i],
      ];
    }

    return {
      ...raw,
      options,
      correct:
        options.indexOf(
          correctText,
        ),
    };
  },

  // =====================================================
  // PRESENÇA E SAÍDA DA SALA
  // =====================================================

  async registerPlayerPresence(roomCode: string, playerId: string) {
    const code = roomCode.toUpperCase().trim();
    await onDisconnect(ref(database, `rooms/${code}/players/${playerId}`)).remove();
  },

  async cancelPlayerPresence(roomCode: string, playerId: string) {
    const code = roomCode.toUpperCase().trim();
    await onDisconnect(ref(database, `rooms/${code}/players/${playerId}`)).cancel();
  },

  async leaveRoom(roomCode: string, playerId: string) {
    const code = roomCode.toUpperCase().trim();
    const roomRef = ref(database, `rooms/${code}`);

    const result = await runTransaction(roomRef, (currentRoom: GameRoom | null) => {
      if (!currentRoom || !currentRoom.players?.[playerId]) {
        return currentRoom;
      }

      const remainingPlayers = Object.fromEntries(
        Object.entries(currentRoom.players).filter(([id]) => id !== playerId),
      );
      const remainingIds = Object.keys(remainingPlayers);

      // Remove a sala vazia. Com jogadores remanescentes, transfere o host
      // de maneira determinística para que a sala continue utilizável.
      if (!remainingIds.length) {
        return null;
      }

      const nextHostId = remainingPlayers[currentRoom.hostId]
        ? currentRoom.hostId
        : remainingIds.sort()[0];

      return {
        ...currentRoom,
        hostId: nextHostId,
        players: remainingPlayers,
        updatedAt: Date.now(),
      };
    });

    if (!result.committed) {
      throw new Error("Não foi possível sair da sala.");
    }
  },

  async ensureActiveHost(roomCode: string) {
    const code = roomCode.toUpperCase().trim();
    const roomRef = ref(database, `rooms/${code}`);

    await runTransaction(roomRef, (currentRoom: GameRoom | null) => {
      if (!currentRoom || currentRoom.gameStarted || currentRoom.players?.[currentRoom.hostId]) {
        return currentRoom;
      }

      const nextHostId = Object.keys(currentRoom.players || {}).sort()[0];
      if (!nextHostId) {
        return null;
      }

      return {
        ...currentRoom,
        hostId: nextHostId,
        updatedAt: Date.now(),
      };
    });
  },

  // =====================================================
  // DELETAR SALA
  // =====================================================

  async deleteRoom(
    roomCode: string,
  ) {
    const code = roomCode
      .toUpperCase()
      .trim();

    await remove(
      ref(
        database,
        `rooms/${code}`,
      ),
    );
  },
};