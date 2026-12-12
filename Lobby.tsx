import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { gameService } from "@/lib/gameService";
import { GameRoom, Player } from "types";
import { AVATARS, PLAYER_COLORS } from "@shared/questions";

interface LobbyParams {
  roomCode?: string;
}

export default function Lobby() {
  const params = useParams<LobbyParams>();
  const initialRoomCode = params.roomCode;
  const [, setLocation] = useLocation();
  const [playerName, setPlayerName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [selectedColor, setSelectedColor] = useState(PLAYER_COLORS[0]);
  const [roomCode, setRoomCode] = useState(initialRoomCode || "");
  const [isHost, setIsHost] = useState(false);
  const [room, setRoom] = useState<GameRoom | null>(null);
 const [playerId] = useState(() => {
  const saved = sessionStorage.getItem("nutrigame_player_id");

  if (saved) return saved;

  const id = `player_${Date.now()}_${Math.random()
    .toString(36)
    .substring(2, 8)}`;

  sessionStorage.setItem("nutrigame_player_id", id);

  return id;
});
  const [isJoining, setIsJoining] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [allReady, setAllReady] = useState(false);

  // Subscribe to room updates
  useEffect(() => {
    if (!roomCode) return;

    const unsubscribe = gameService.subscribeToRoom(roomCode, (updatedRoom) => {
      setRoom(updatedRoom);

      // Check if all players are ready
      const players = Object.values(updatedRoom.players);
      const allPlayersReady =
        players.length > 0 && players.every((p) => p.isReady);
      setAllReady(allPlayersReady);
    });

    return unsubscribe;
  }, [roomCode]);

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      setError("Por favor, digite seu nome");
      return;
    }

    setIsCreating(true);
    setError("");

    try {
      const code = await gameService.createRoom(
        playerId,
        playerName,
        selectedAvatar,
        selectedColor,
      );
      setRoomCode(code);
      setIsHost(true);
      setLocation(`/lobby/${code}`);
      await gameService.setPlayerReady(code, playerId, false);
    } catch (err) {
      setError("Erro ao criar sala. Tente novamente.");
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      setError("Por favor, digite seu nome");
      return;
    }

    if (!roomCode.trim()) {
      setError("Por favor, digite o código da sala");
      return;
    }

    setIsJoining(true);
    setError("");

    try {
      const success = await gameService.joinRoom(
        roomCode.toUpperCase(),
        playerId,
        playerName,
        selectedAvatar,
        selectedColor,
      );

      if (success) {
        setRoomCode(roomCode.toUpperCase());
        setIsHost(false);
      } else {
        setError("Sala não encontrada. Verifique o código.");
      }
    } catch (err) {
      setError("Erro ao entrar na sala. Tente novamente.");
      console.error(err);
    } finally {
      setIsJoining(false);
    }
  };

  const handleReady = async () => {
    if (!roomCode) return;
    const currentPlayer = room?.players[playerId];
    if (currentPlayer) {
      await gameService.setPlayerReady(
        roomCode,
        playerId,
        !currentPlayer.isReady,
      );
    }
  };

 const handleStartGame = async () => {
  if (!roomCode || !isHost) return;

  try {
    // Modo solo: adiciona o NutriBot automaticamente
    if (players.length === 1) {
      await gameService.addBot(roomCode);
    }

    await gameService.startGame(roomCode);
    setLocation(`/game/${roomCode}`);
  } catch (err) {
    console.error(err);
    setError("Não foi possível iniciar a partida.");
  }
};

  // If not in a room yet
  if (!roomCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-2">🐔 NutriGame</h1>
            <p className="text-slate-400">Jogo Educativo de Nutrição Avícola</p>
          </div>

          {/* Player Setup Card */}
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-white mb-4">
              Seu Perfil
            </h2>

            <div className="space-y-4">
              {/* Name Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Seu Nome
                </label>
                <Input
                  type="text"
                  placeholder="Digite seu nome"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
              </div>

              {/* Avatar Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Avatar
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {AVATARS.map((avatar) => (
                    <button
                      key={avatar}
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`p-3 rounded-lg text-2xl transition-all ${
                        selectedAvatar === avatar
                          ? "bg-blue-500 ring-2 ring-blue-300"
                          : "bg-slate-700 hover:bg-slate-600"
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Cor
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PLAYER_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`p-3 rounded-lg transition-all ${
                        selectedColor === color ? "ring-2 ring-white" : ""
                      }`}
                      style={{
                        backgroundColor: color,
                        opacity: selectedColor === color ? 1 : 0.7,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-200 px-3 py-2 rounded-lg text-sm">
                  {error}
                </div>
              )}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleCreateRoom}
              disabled={isCreating}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
            >
              {isCreating ? "Criando..." : "✨ Criar Sala"}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-slate-900 text-slate-400">ou</span>
              </div>
            </div>

            <div className="space-y-2">
              <Input
                type="text"
                placeholder="Código da sala"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 text-center font-mono text-lg"
              />
              <Button
                onClick={handleJoinRoom}
                disabled={isJoining}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
              >
                {isJoining ? "Entrando..." : "🎮 Entrar em Sala"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // In a room
  if (!room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-slate-300">Carregando sala...</p>
        </div>
      </div>
    );
  }

  const currentPlayer = room.players[playerId];
  const players = Object.values(room.players);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🐔 NutriGame</h1>
          <p className="text-slate-400 font-mono text-lg">Código: {roomCode}</p>
        </div>

        {/* Players List */}
        <Card className="bg-slate-800/50 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Jogadores ({players.length})
          </h2>
          <div className="space-y-3">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-4 rounded-lg bg-slate-700/50 border border-slate-600"
                style={{
                  borderLeftColor: player.color,
                  borderLeftWidth: "4px",
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{player.avatar}</span>
                  <div>
                    <p className="text-white font-semibold">{player.name}</p>
                    <p className="text-slate-400 text-sm">
                      {player.id === room.hostId && "👑 Host"}
                    </p>
                  </div>
                </div>
                <div className="text-center">
                  {player.isReady ? (
                    <div className="flex flex-col items-center">
                      <span className="text-2xl">✅</span>
                      <p className="text-green-400 text-xs font-semibold">
                        Pronto
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <span className="text-2xl">⏳</span>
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

        {/* Action Buttons */}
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
              disabled={!allReady}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3"
            >
            {players.length === 1
  ? "🤖 Jogar contra o NutriBot"
  : "🚀 Iniciar Partida"}
            </Button>
          )}

          {!isHost && (
            <div className="text-center text-slate-400 text-sm">
              Aguardando o host iniciar a partida...
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-slate-700/30 border border-slate-600 rounded-lg text-slate-300 text-sm text-center">
          {players.length === 1 &&
  allReady &&
  "🤖 Você jogará contra o NutriBot"}
          {players.length >= 2 &&
            !allReady &&
            "⏳ Todos os jogadores devem estar prontos"}
          {allReady && isHost && "✅ Pronto para começar!"}
        </div>
      </div>
    </div>
  );
}
