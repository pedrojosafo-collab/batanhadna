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

export default function GameEnhanced() {
  const params = useParams<GameParams>();
  const [, setLocation] = useLocation();
  const roomCode = params.roomCode || "";
  const [playerId] = useState(`player_${Date.now()}`);
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [diceRolled, setDiceRolled] = useState(false);
  const [diceValue, setDiceValue] = useState(0);
  const [diceAnimating, setDiceAnimating] = useState(false);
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
  const [feedback, setFeedback] = useState("");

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
    if (!isCurrentTurn || diceAnimating) return;

    setDiceAnimating(true);

    // Animate dice rolling
    let rolls = 0;
    const rollInterval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      rolls++;
      if (rolls > 10) {
        clearInterval(rollInterval);
        const finalValue = Math.floor(Math.random() * 6) + 1;
        setDiceValue(finalValue);
        setDiceRolled(true);
        setDiceAnimating(false);

        // Determine difficulty based on position
        const newPosition = Math.min(
          currentPlayer!.position + finalValue,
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
        setFeedback("");
      }
    }, 50);
  };

  const handleAnswerQuestion = async () => {
    if (selectedAnswer === null || !currentQuestion) return;

    const isAnswerCorrect = selectedAnswer === currentQuestion.correct;
    setIsCorrect(isAnswerCorrect);
    setAnswered(true);
    setFeedback(
      isAnswerCorrect ? "✅ Resposta Correta!" : "❌ Resposta Incorreta!",
    );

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
    }, 2500);
  };

  const getDifficultyColor = (difficulty: Difficulty | null) => {
    switch (difficulty) {
      case "hard":
        return "bg-red-500/20 text-red-300 border-red-500";
      case "medium":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500";
      case "easy":
        return "bg-green-500/20 text-green-300 border-green-500";
      default:
        return "";
    }
  };

  const getDifficultyLabel = (difficulty: Difficulty | null) => {
    switch (difficulty) {
      case "hard":
        return "🔴 Difícil";
      case "medium":
        return "🟡 Médio";
      case "easy":
        return "🟢 Fácil";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-nutri p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2 neon-glow">
            🐔 NutriGame
          </h1>
          {currentTurnPlayer && (
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">{currentTurnPlayer.avatar}</span>
              <p className="text-lg text-yellow-400 font-semibold">
                Vez de: {currentTurnPlayer.name}
              </p>
            </div>
          )}
        </div>

        {/* Main Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Board - Main */}
          <div className="lg:col-span-3">
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h2 className="text-xl font-semibold text-white mb-4">
                Tabuleiro (50 casas)
              </h2>
              <div className="grid grid-cols-10 gap-2 bg-slate-900/50 p-4 rounded-lg max-h-96 overflow-y-auto">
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
                      ? "bg-red-500/30 border-red-500/50"
                      : difficulty === "medium"
                        ? "bg-yellow-500/30 border-yellow-500/50"
                        : "bg-green-500/30 border-green-500/50";

                  const isStart = index === 0;
                  const isEnd = index === room.boardSize - 1;

                  return (
                    <div
                      key={index}
                      className={`aspect-square rounded-lg border-2 flex flex-col items-center justify-center p-1 transition-smooth ${bgColor} ${
                        isStart ? "ring-2 ring-blue-400" : ""
                      } ${isEnd ? "ring-2 ring-yellow-400" : ""}`}
                    >
                      <span className="text-xs font-bold text-slate-300">
                        {index + 1}
                      </span>
                      {isStart && <span className="text-xs">🚀</span>}
                      {isEnd && <span className="text-xs">🏁</span>}
                      {players_on_cell.length > 0 && (
                        <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                          {players_on_cell.map((p) => (
                            <div
                              key={p.id}
                              className="w-5 h-5 rounded-full flex items-center justify-center text-xs border border-white animate-bounce-in"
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
            <Card className="bg-slate-800/50 border-slate-700 p-6 text-center">
              <h3 className="text-lg font-semibold text-white mb-4">Dado</h3>
              <div className="flex justify-center mb-4">
                <div
                  className={`text-6xl ${diceAnimating ? "animate-roll-dice" : ""}`}
                >
                  {diceRolled ? diceValue : "🎲"}
                </div>
              </div>
              <Button
                onClick={handleRollDice}
                disabled={
                  !isCurrentTurn || diceRolled || showQuestion || diceAnimating
                }
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2"
              >
                {diceAnimating
                  ? "⏳ Rolando..."
                  : diceRolled
                    ? "✓ Rolado"
                    : "🎲 Rolar"}
              </Button>
            </Card>

            {/* Ranking */}
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Ranking</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {players
                  .sort((a, b) => b.position - a.position)
                  .map((player, index) => (
                    <div
                      key={player.id}
                      className={`p-3 rounded-lg transition-smooth ${
                        player.isCurrentTurn
                          ? "bg-yellow-500/30 border-2 border-yellow-500 animate-pulse-glow"
                          : "bg-slate-700/50 border border-slate-600"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-bold w-6">
                            {index + 1}.
                          </span>
                          <span className="text-2xl">{player.avatar}</span>
                          <span className="text-white font-semibold text-sm truncate">
                            {player.name}
                          </span>
                        </div>
                        <span className="text-slate-300 text-xs font-mono">
                          {player.position}/{room.boardSize - 1}
                        </span>
                      </div>
                      <div className="mt-2 bg-slate-900/50 rounded h-1.5">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded transition-all"
                          style={{
                            width: `${(player.position / (room.boardSize - 1)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </Card>

            {/* Current Player Info */}
            {currentPlayer && (
              <Card className="bg-slate-800/50 border-slate-700 p-4">
                <div className="text-center">
                  <p className="text-slate-400 text-xs mb-1">Sua Posição</p>
                  <p className="text-3xl font-bold text-white">
                    {currentPlayer.position}/{room.boardSize - 1}
                  </p>
                  <p className="text-slate-400 text-xs mt-2">
                    Pontos: {currentPlayer.score}
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Question Modal */}
        {showQuestion && currentQuestion && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="bg-slate-800 border-slate-700 p-8 max-w-2xl w-full question-modal">
              <div className="mb-6">
                <div
                  className={`inline-block px-4 py-2 rounded-full text-sm font-semibold mb-4 border ${getDifficultyColor(currentDifficulty)}`}
                >
                  {getDifficultyLabel(currentDifficulty)}
                </div>
                <h3 className="text-2xl font-bold text-white leading-tight">
                  {currentQuestion.q}
                </h3>
              </div>

              <div className="space-y-3 mb-6">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrectOption = index === currentQuestion.correct;

                  let buttonClass =
                    "bg-slate-700 text-slate-100 border-2 border-slate-600 hover:border-slate-500";

                  if (answered) {
                    if (isCorrectOption) {
                      buttonClass =
                        "bg-green-600/30 text-green-200 border-2 border-green-500 feedback-correct";
                    } else if (isSelected && !isCorrectOption) {
                      buttonClass =
                        "bg-red-600/30 text-red-200 border-2 border-red-500 feedback-incorrect";
                    }
                  } else if (isSelected) {
                    buttonClass =
                      "bg-blue-600 text-white border-2 border-blue-400";
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => !answered && setSelectedAnswer(index)}
                      disabled={answered}
                      className={`w-full p-4 rounded-lg text-left font-semibold transition-smooth ${buttonClass}`}
                    >
                      <span className="font-bold">
                        {String.fromCharCode(65 + index)})
                      </span>{" "}
                      {option}
                    </button>
                  );
                })}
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
                  className={`p-4 rounded-lg text-center font-bold text-lg ${
                    isCorrect
                      ? "bg-green-600/20 text-green-300 border border-green-500"
                      : "bg-red-600/20 text-red-300 border border-red-500"
                  }`}
                >
                  {feedback}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Game Over Modal */}
        {gameEnded && winner && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="bg-slate-800 border-slate-700 p-8 max-w-md w-full text-center animate-bounce-in">
              <div className="text-7xl mb-4 animate-bounce">🏆</div>
              <h2 className="text-4xl font-bold text-white mb-2">Parabéns!</h2>
              <p className="text-2xl text-yellow-400 font-semibold mb-6">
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
