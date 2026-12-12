import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { gameService } from "@/lib/gameService";
import { GameRoom, Difficulty, Question } from "types";
import { QUESTIONS } from "@shared/questions";

interface GameParams {
  roomCode: string;
}

export default function Game() {
  const params = useParams<GameParams>();
  const [, setLocation] = useLocation();
  const roomCode = params.roomCode || "";
  const [playerId] = useState(`player_${Date.now()}`);
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [diceRolled, setDiceRolled] = useState(false);
  const [diceValue, setDiceValue] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty | null>(
    null,
  );
  const [showQuestion, setShowQuestion] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  // Subscribe to room updates
  useEffect(() => {
    if (!roomCode) return;

    const unsubscribe = gameService.subscribeToRoom(roomCode, (updatedRoom) => {
      setRoom(updatedRoom);

      // Check if game ended
      if (updatedRoom.currentQuestion === null && showQuestion) {
        setShowQuestion(false);
        setSelectedAnswer(null);
        setAnswered(false);
      }
    });

    return unsubscribe;
  }, [roomCode, showQuestion]);

  if (!room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-slate-300">Carregando jogo...</p>
        </div>
      </div>
    );
  }

  const currentPlayer = room.players[playerId];
  const players = Object.values(room.players);
  const isCurrentTurn = currentPlayer?.isCurrentTurn;
  const currentTurnPlayer = players.find((p) => p.isCurrentTurn);

  const handleRollDice = () => {
    if (!isCurrentTurn) return;

    const value = Math.floor(Math.random() * 6) + 1;
    setDiceValue(value);
    setDiceRolled(true);

    // Determine difficulty based on position
    const newPosition = Math.min(
      currentPlayer!.position + value,
      room.boardSize - 1,
    );
    const cellIndex = newPosition;

    // Simple difficulty distribution
    let difficulty: Difficulty = "easy";
    if (cellIndex % 3 === 0) difficulty = "hard";
    else if (cellIndex % 2 === 0) difficulty = "medium";

    setCurrentDifficulty(difficulty);
    const question = gameService.getRandomQuestion(difficulty);
    setCurrentQuestion(question);
    setShowQuestion(true);
    setSelectedAnswer(null);
    setAnswered(false);
  };

  const handleAnswerQuestion = async () => {
    if (selectedAnswer === null || !currentQuestion) return;

    const isAnswerCorrect = selectedAnswer === currentQuestion.correct;
    setIsCorrect(isAnswerCorrect);
    setAnswered(true);

    if (isAnswerCorrect && currentPlayer) {
      // Move player forward
      const newPosition = Math.min(
        currentPlayer.position + diceValue,
        room.boardSize - 1,
      );
      await gameService.updatePlayerPosition(roomCode, playerId, newPosition);
      await gameService.updatePlayerScore(
        roomCode,
        playerId,
        currentPlayer.score + 10,
      );

      // Check if won
      if (newPosition >= room.boardSize - 1) {
        setWinner(currentPlayer.name);
        setGameEnded(true);
      }
    } else if (currentPlayer && currentPlayer.position > 0) {
      // Move player backward
      const newPosition = Math.max(currentPlayer.position - 1, 0);
      await gameService.updatePlayerPosition(roomCode, playerId, newPosition);
    }

    // Wait before moving to next turn
    setTimeout(async () => {
      await gameService.clearCurrentQuestion(roomCode);
      await gameService.nextTurn(roomCode, players.length);
      setDiceRolled(false);
      setShowQuestion(false);
    }, 2000);
  };

  const handleNextTurn = async () => {
    await gameService.nextTurn(roomCode, players.length);
    setDiceRolled(false);
    setShowQuestion(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">🐔 NutriGame</h1>
          {currentTurnPlayer && (
            <p className="text-lg text-yellow-400 font-semibold">
              🎮 Vez de: {currentTurnPlayer.name}
            </p>
          )}
        </div>

        {/* Main Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Board */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h2 className="text-xl font-semibold text-white mb-4">
                Tabuleiro
              </h2>
              <div className="grid grid-cols-10 gap-2 bg-slate-900/50 p-4 rounded-lg">
                {Array.from({ length: room.boardSize }).map((_, index) => {
                  const players_on_cell = Object.values(room.players).filter(
                    (p) => p.position === index,
                  );
                  const difficulty =
                    index % 3 === 0
                      ? "hard"
                      : index % 2 === 0
                        ? "medium"
                        : "easy";

                  const bgColor =
                    difficulty === "hard"
                      ? "bg-red-500/30"
                      : difficulty === "medium"
                        ? "bg-yellow-500/30"
                        : "bg-green-500/30";

                  return (
                    <div
                      key={index}
                      className={`aspect-square rounded-lg border border-slate-600 flex flex-col items-center justify-center p-1 ${bgColor}`}
                    >
                      <span className="text-xs font-bold text-slate-300">
                        {index + 1}
                      </span>
                      {players_on_cell.length > 0 && (
                        <div className="flex gap-0.5 mt-1">
                          {players_on_cell.map((p) => (
                            <div
                              key={p.id}
                              className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
                              style={{ backgroundColor: p.color }}
                              title={p.name}
                            >
                              {p.avatar}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Dice */}
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Dado</h3>
              <div className="flex justify-center mb-4">
                <div className="text-6xl">{diceRolled ? diceValue : "🎲"}</div>
              </div>
              <Button
                onClick={handleRollDice}
                disabled={!isCurrentTurn || diceRolled || showQuestion}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2"
              >
                {diceRolled ? "✓ Rolado" : "🎲 Rolar Dado"}
              </Button>
            </Card>

            {/* Ranking */}
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Ranking</h3>
              <div className="space-y-2">
                {players
                  .sort((a, b) => b.position - a.position)
                  .map((player, index) => (
                    <div
                      key={player.id}
                      className={`p-2 rounded-lg ${
                        player.isCurrentTurn
                          ? "bg-yellow-500/20 border border-yellow-500"
                          : "bg-slate-700/50"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-white font-semibold">
                          {index + 1}. {player.avatar} {player.name}
                        </span>
                        <span className="text-slate-300 text-sm">
                          {player.position}/{room.boardSize - 1}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Question Modal */}
        {showQuestion && currentQuestion && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="bg-slate-800 border-slate-700 p-8 max-w-2xl w-full">
              <div className="mb-6">
                <div
                  className="inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4"
                  style={{
                    backgroundColor:
                      currentDifficulty === "hard"
                        ? "rgba(239, 68, 68, 0.2)"
                        : currentDifficulty === "medium"
                          ? "rgba(250, 204, 21, 0.2)"
                          : "rgba(34, 197, 94, 0.2)",
                    color:
                      currentDifficulty === "hard"
                        ? "#ef4444"
                        : currentDifficulty === "medium"
                          ? "#facc15"
                          : "#22c55e",
                  }}
                >
                  {currentDifficulty === "hard"
                    ? "🔴 Difícil"
                    : currentDifficulty === "medium"
                      ? "🟡 Médio"
                      : "🟢 Fácil"}
                </div>
                <h3 className="text-2xl font-bold text-white">
                  {currentQuestion.q}
                </h3>
              </div>

              <div className="space-y-3 mb-6">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => !answered && setSelectedAnswer(index)}
                    disabled={answered}
                    className={`w-full p-4 rounded-lg text-left font-semibold transition-all ${
                      selectedAnswer === index
                        ? "bg-blue-600 text-white border-2 border-blue-400"
                        : "bg-slate-700 text-slate-100 border-2 border-slate-600 hover:border-slate-500"
                    } ${answered && index === currentQuestion.correct ? "bg-green-600 border-green-400" : ""}
                      ${answered && index !== currentQuestion.correct && selectedAnswer === index ? "bg-red-600 border-red-400" : ""}`}
                  >
                    {String.fromCharCode(65 + index)}) {option}
                  </button>
                ))}
              </div>

              {!answered && (
                <Button
                  onClick={handleAnswerQuestion}
                  disabled={selectedAnswer === null}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3"
                >
                  ✓ Confirmar Resposta
                </Button>
              )}

              {answered && (
                <div
                  className={`p-4 rounded-lg text-center font-semibold ${
                    isCorrect
                      ? "bg-green-600/20 text-green-300"
                      : "bg-red-600/20 text-red-300"
                  }`}
                >
                  {isCorrect
                    ? "✅ Resposta Correta!"
                    : "❌ Resposta Incorreta!"}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Game Over Modal */}
        {gameEnded && winner && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="bg-slate-800 border-slate-700 p-8 max-w-md w-full text-center">
              <div className="text-6xl mb-4">🏆</div>
              <h2 className="text-3xl font-bold text-white mb-2">Parabéns!</h2>
              <p className="text-xl text-yellow-400 font-semibold mb-6">
                {winner} venceu!
              </p>
              <Button
                onClick={() => setLocation("/")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
              >
                🏠 Voltar ao Início
              </Button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
