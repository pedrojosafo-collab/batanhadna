import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { gameService } from "@/lib/gameService";
import { GameRoom } from "types";
import { AVATARS, PLAYER_COLORS } from "@shared/questions";
import { AnimalAvatar } from "@/components/AnimalAvatar";

interface LobbyParams {
  roomCode?: string;
}

export default function Lobby() {
  const params = useParams<LobbyParams>();
  const [, setLocation] = useLocation();

  const initialRoomCode = params.roomCode || "";

  const [playerName, setPlayerName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [selectedColor, setSelectedColor] = useState(PLAYER_COLORS[0]);

  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [room, setRoom] = useState<GameRoom | null>(null);

  const [isJoining, setIsJoining] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  const [playAgainstBot, setPlayAgainstBot] = useState(false);

const [playerId] = useState(() => {
  const existingId = sessionStorage.getItem("nutrigame_player_id");

  if (existingId) {
    return existingId;
  }

  const id = `player_${crypto.randomUUID()}`;

  sessionStorage.setItem("nutrigame_player_id", id);

  return id;
});

  // ============================================
  // SUBSCRIBE TO ROOM
  // ============================================

  useEffect(() => {
    if (!roomCode) {
      return;
    }

    const normalizedCode = roomCode.toUpperCase().trim();

    const unsubscribe = gameService.subscribeToRoom(
      normalizedCode,
      (updatedRoom) => {
        setRoom(updatedRoom);
      },
    );

    return unsubscribe;
  }, [roomCode]);

  // ============================================
  // CREATE ROOM
  // ============================================

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      setError("Por favor, digite seu nome.");
      return;
    }

    setIsCreating(true);
    setError("");

    try {
      const code = await gameService.createRoom(
        playerId,
        playerName.trim(),
        selectedAvatar,
        selectedColor,
      );

      // Se escolheu jogar contra o Bot,
      // adiciona o NutriBot imediatamente.
      if (playAgainstBot) {
        await gameService.addBot(code);
      }

      setRoomCode(code);

      setLocation(`/lobby/${code}`);
    } catch (err) {
      console.error(err);
      setError("Erro ao criar sala. Tente novamente.");
    } finally {
      setIsCreating(false);
    }
  };

  // ============================================
  // JOIN ROOM
  // ============================================

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      setError("Por favor, digite seu nome.");
      return;
    }

    if (!roomCode.trim()) {
      setError("Por favor, digite o código da sala.");
      return;
    }

    setIsJoining(true);
    setError("");

    try {
  const normalizedCode =
    roomCode.toUpperCase().trim();

  const success =
    await gameService.joinRoom(
      normalizedCode,
      playerId,
      playerName.trim(),
      selectedAvatar,
      selectedColor,
    );

  if (!success) {
    setError(
      "Sala não encontrada. Verifique o código."
    );
    return;
  }

  // Pega a sala imediatamente após entrar
  const updatedRoom =
    await gameService.getRoomData(
      normalizedCode
    );

  if (updatedRoom) {
    setRoom(updatedRoom);
  }

  setRoomCode(normalizedCode);

  setLocation(
    `/lobby/${normalizedCode}`
  );

} catch (err) {
  console.error(err);

  setError(
    "Erro ao entrar na sala. Tente novamente."
  );

} finally {
  setIsJoining(false);
}
  };

  // ============================================
  // READY
  // ============================================

  const handleReady = async () => {
    if (!roomCode || !room) {
      return;
    }

    const currentPlayer = room.players[playerId];

    if (!currentPlayer) {
      return;
    }

    try {
      await gameService.setPlayerReady(
        roomCode,
        playerId,
        !currentPlayer.isReady,
      );
    } catch (err) {
      console.error(err);
      setError("Não foi possível alterar seu status.");
    }
  };

  // ============================================
  // START GAME
  // ============================================

  const handleStartGame = async () => {
    if (!roomCode || !room) {
      return;
    }

    const isHost = room.hostId === playerId;

    if (!isHost) {
      return;
    }

    const players = Object.values(room.players);

    if (players.length < 2) {
      setError(
        "É necessário ter pelo menos 2 jogadores.",
      );
      return;
    }

    const allReady = players.every(
      (player) => player.isReady,
    );

    if (!allReady) {
      setError(
        "Todos os jogadores precisam estar prontos.",
      );
      return;
    }

    try {
      await gameService.startGame(roomCode, playerId);
      setLocation(`/game/${roomCode}`);
    } catch (err) {
      console.error(err);
      setError(
        "Erro ao iniciar a partida. Tente novamente.",
      );
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (roomCode && !room) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="text-center text-white">
          <div className="text-5xl mb-4">⏳</div>
          <p className="text-lg">
            Carregando sala...
          </p>
        </div>
      </div>
    );
  }

  // ============================================
  // PROFILE / CREATE / JOIN
  // ============================================

  if (!roomCode) {
    return (
      <div className="min-h-screen bg-slate-900 text-white">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-6xl mb-3">🐔</div>

            <h1 className="text-4xl font-bold text-white">
              NutriGame
            </h1>

            <p className="text-slate-400 mt-2">
              Jogo Educativo de Nutrição Avícola
            </p>
          </div>

          {/* Profile */}
          <Card className="bg-slate-800/50 border-slate-700 p-6 mb-6">
            <h2 className="text-xl font-semibold text-white mb-5">
              Seu Perfil
            </h2>

            <div className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Seu Nome
                </label>

                <Input
                  type="text"
                  placeholder="Digite seu nome"
                  value={playerName}
                  onChange={(event) =>
                    setPlayerName(event.target.value)
                  }
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
              </div>

              {/* Avatar */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Escolha seu Avatar
                </label>

                <div className="grid grid-cols-4 gap-2">
                  {AVATARS.map((avatar) => (
                    <button
                      key={avatar}
                      type="button"
                      onClick={() =>
                        setSelectedAvatar(avatar)
                      }
                      className={`p-3 rounded-lg text-3xl transition-all ${
                        selectedAvatar === avatar
                          ? "bg-blue-500 ring-2 ring-blue-300"
                          : "bg-slate-700 hover:bg-slate-600"
                      }`}
                    >
                      <AnimalAvatar avatar={avatar} className="w-12 h-12 sm:w-14 sm:h-14 mx-auto" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Escolha sua Cor
                </label>

                <div className="grid grid-cols-4 gap-2">
                  {PLAYER_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        setSelectedColor(color)
                      }
                      className={`h-12 rounded-lg transition-all ${
                        selectedColor === color
                          ? "ring-2 ring-white scale-105"
                          : "opacity-70 hover:opacity-100"
                      }`}
                      style={{
                        backgroundColor: color,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* BOT MODE */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setPlayAgainstBot(!playAgainstBot)
                  }
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    playAgainstBot
                      ? "bg-purple-600/20 border-purple-400"
                      : "bg-slate-700/50 border-slate-600 hover:border-purple-400"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">
                      🤖
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-white">
                        Jogar contra o NutriBot
                      </p>

                      <p className="text-sm text-slate-400 mt-1">
                        Jogue sozinho contra o adversário
                        controlado pelo computador.
                      </p>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        playAgainstBot
                          ? "bg-purple-500 border-purple-300"
                          : "border-slate-500"
                      }`}
                    >
                      {playAgainstBot && (
                        <span className="text-white text-sm">
                          ✓
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
            </div>
          </Card>

          {/* Create Room */}
          <div className="mb-6">
            <Button
              onClick={handleCreateRoom}
              disabled={isCreating}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3"
            >
              {isCreating
                ? "Criando..."
                : playAgainstBot
                  ? "🤖 Criar Sala contra o NutriBot"
                  : "✨ Criar Sala"}
            </Button>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>

            <div className="relative flex justify-center">
              <span className="px-4 bg-slate-900 text-slate-500 text-sm">
                ou
              </span>
            </div>
          </div>

          {/* Join */}
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-white mb-4">
              Entrar em Sala
            </h2>

            <div className="space-y-3">
              <Input
                type="text"
                placeholder="Código da Sala"
                value={roomCode}
                onChange={(event) =>
                  setRoomCode(
                    event.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 6),
                  )
                }
                maxLength={6}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 text-center font-mono text-lg tracking-widest"
              />

              <Button
                onClick={handleJoinRoom}
                disabled={isJoining}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3"
              >
                {isJoining
                  ? "Entrando..."
                  : "🔗 Entrar em Sala"}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // ============================================
  // ROOM
  // ============================================

  const currentPlayer = room?.players[playerId];

  const players = room
    ? Object.values(room.players)
    : [];

  const isHost = room?.hostId === playerId;

  const hasBot = Boolean(
    room?.players?.["nutribot"],
  );

  const allReady =
    players.length > 0 &&
    players.every((player) => player.isReady);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">
            🐔
          </div>

          <h1 className="text-3xl font-bold">
            NutriGame
          </h1>

          <p className="text-slate-400 mt-2">
            Sala:{" "}
            <span className="text-white font-mono font-bold tracking-widest">
              {roomCode}
            </span>
          </p>
        </div>

        {/* Bot notification */}
        {hasBot && (
          <div className="mb-6 p-4 rounded-xl bg-purple-600/20 border border-purple-500/50">
            <div className="flex items-center gap-3">
              <span className="text-3xl">
                🤖
              </span>

              <div>
                <p className="font-bold text-purple-200">
                  Você está jogando contra o NutriBot!
                </p>

                <p className="text-sm text-purple-300/70">
                  O Bot já está pronto para jogar.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Players */}
        <Card className="bg-slate-800/50 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-5">
            Jogadores Conectados ({players.length})
          </h2>

          <div className="space-y-3">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-700/50 border border-slate-600"
                style={{
                  borderLeftColor: player.color,
                  borderLeftWidth: "4px",
                }}
              >
                <div className="flex items-center gap-3">
                  <AnimalAvatar avatar={player.avatar} className="w-12 h-12" />

                  <div>
                    <p className="text-white font-semibold">
                      {player.name}
                    </p>

                    <p className="text-slate-400 text-sm">
                      {player.id === room?.hostId &&
                        "👑 Host"}
                      {player.id === playerId &&
                        player.id !== room?.hostId &&
                        "Você"}
                    </p>
                  </div>
                </div>

                <div className="text-center">
                  {player.isReady ? (
                    <div className="flex flex-col items-center">
                      <span className="text-2xl">
                        ✅
                      </span>

                      <p className="text-green-400 text-xs font-semibold">
                        Pronto
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <span className="text-2xl">
                        ⏳
                      </span>

                      <p className="text-yellow-400 text-xs font-semibold">
                        Aguardando
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Error */}
        {error && (
          <div className="mb-6 bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          {currentPlayer && (
            <Button
              onClick={handleReady}
              className={`w-full font-semibold py-3 ${
                currentPlayer.isReady
                  ? "bg-yellow-600 hover:bg-yellow-700"
                  : "bg-green-600 hover:bg-green-700"
              } text-white`}
            >
              {currentPlayer.isReady
                ? "❌ Não Estou Pronto"
                : "✅ Estou Pronto"}
            </Button>
          )}

          {isHost && (
            <Button
              onClick={handleStartGame}
              disabled={
                !allReady ||
                players.length < 2
              }
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3"
            >
              🚀 Iniciar Partida
            </Button>
          )}

          {!isHost && (
            <div className="text-center text-slate-400 text-sm">
              Aguardando o host iniciar a partida...
            </div>
          )}

          {/* Back */}
          <Button
            variant="outline"
            onClick={() => setLocation("/")}
            className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            ← Voltar
          </Button>
        </div>

        {/* Information */}
        <div className="mt-6 p-4 bg-slate-700/30 border border-slate-600 rounded-lg text-slate-300 text-sm text-center">
          {players.length < 2 && (
            <span>
              ⚠️ É necessário ter pelo menos 2
              jogadores para começar.
            </span>
          )}

          {players.length >= 2 &&
            !allReady && (
              <span>
                ⏳ Todos os jogadores devem estar
                prontos.
              </span>
            )}

          {allReady && isHost && (
            <span className="text-green-400 font-semibold">
              ✅ Todos estão prontos! Pode começar.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}