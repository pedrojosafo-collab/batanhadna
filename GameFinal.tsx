import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { gameService } from "@/lib/gameService";
import { GameRoom, Difficulty, Question } from "types";
import Board from "@/components/Board";
import Ranking from "@/components/Ranking";
import QuestionModal from "@/components/QuestionModal";
import GameOverModal from "@/components/GameOverModal";
import { useGameState } from "@/hooks/useGameState";

interface GameParams {
  roomCode: string;
}

export default function GameFinal() {
  const params = useParams<GameParams>();
  const [, setLocation] = useLocation();
  const roomCode = params.roomCode || "";
 const [playerId] = useState(() => {
  const saved = sessionStorage.getItem("nutrigame_player_id");

  if (saved) return saved;

  const id = `player_${Date.now()}_${Math.random()
    .toString(36)
    .substring(2, 8)}`;

  sessionStorage.setItem("nutrigame_player_id", id);

  return id;
});
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty | null>(
    null,
  );
 
  const [showQuestion, setShowQuestion] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const gameState = useGameState();

  // Subscribe to room updates
  // Subscribe to room updates
useEffect(() => {
  console.log("================================");
  console.log("🎮 GAME FINAL INICIADO");
  console.log("📌 roomCode:", roomCode);
  console.log("📌 playerId:", playerId);
  console.log("================================");

  if (!roomCode) {
    console.error("❌ roomCode está vazio!");
    return;
  }

  const unsubscribe = gameService.subscribeToRoom(
    roomCode,
    (updatedRoom) => {
      console.log("✅ RECEBI A SALA:", updatedRoom);

      setRoom(updatedRoom);

      // Check if game ended
      if (updatedRoom.currentQuestion === null && showQuestion) {
        setShowQuestion(false);
        gameState.resetQuestion();
      }
    }
  );

  return unsubscribe;
}, [roomCode, playerId]);

    return unsubscribe;
  }, [roomCode, showQuestion, gameState]);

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
const isBotTurn = currentTurnPlayer?.id === "nutribot";
useEffect(() => {
  if (!room || !isBotTurn || !room.gameStarted) return;
  if (showQuestion || gameState.diceAnimating || gameState.diceRolled) return;

  const bot = room.players["nutribot"];
  if (!bot) return;

  let cancelled = false;

  const playBotTurn = async () => {
    // Pequena pausa para parecer que a IA está pensando
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (cancelled) return;

    // Rola o dado
    const diceValue = Math.floor(Math.random() * 6) + 1;

    gameState.setDiceValue(diceValue);
    gameState.setDiceRolled(true);

    // Calcula a casa de destino
    const newPosition = Math.min(
      bot.position + diceValue,
      room.boardSize - 1,
    );

    // Define a dificuldade
    let difficulty: Difficulty = "easy";

    if (newPosition % 3 === 0) {
      difficulty = "hard";
    } else if (newPosition % 2 === 0) {
      difficulty = "medium";
    }

    const question = gameService.getRandomQuestion(difficulty);

    // IA tem 75% de chance de acertar
    const botCorrect = Math.random() < 0.75;

    if (botCorrect) {
      await gameService.updatePlayerPosition(
        roomCode,
        "nutribot",
        newPosition,
      );

      await gameService.updatePlayerScore(
        roomCode,
        "nutribot",
        bot.score + 10,
      );

      // Vitória da IA
      if (newPosition >= room.boardSize - 1) {
        setWinner("NutriBot");
        setGameEnded(true);

        await gameService.clearCurrentQuestion(roomCode);
        return;
      }
    } else {
      // Se errar, volta uma casa
      const backwardPosition = Math.max(bot.position - 1, 0);

      await gameService.updatePlayerPosition(
        roomCode,
        "nutribot",
        backwardPosition,
      );
    }

    // Mostra a pergunta rapidamente para o jogador
    // saber o que a IA respondeu.
    setCurrentDifficulty(difficulty);
    setCurrentQuestion(question);
    setShowQuestion(true);

    await new Promise((resolve) => setTimeout(resolve, 1800));

    if (cancelled) return;

    await gameService.clearCurrentQuestion(roomCode);
    await gameService.nextTurn(roomCode, Object.keys(room.players).length);

    gameState.resetDice();
    gameState.resetQuestion();
    setShowQuestion(false);
  };

  playBotTurn();

  return () => {
    cancelled = true;
  };
}, [
  room,
  isBotTurn,
  showQuestion,
  gameState.diceAnimating,
  gameState.diceRolled,
]);

  const handleRollDice = () => {
    if (!isCurrentTurn || gameState.diceAnimating) return;

    gameState.setDiceAnimating(true);

    // Animate dice rolling
    let rolls = 0;
    const rollInterval = setInterval(() => {
      gameState.setDiceValue(Math.floor(Math.random() * 6) + 1);
      rolls++;
      if (rolls > 10) {
        clearInterval(rollInterval);
        const finalValue = Math.floor(Math.random() * 6) + 1;
        gameState.setDiceValue(finalValue);
        gameState.setDiceRolled(true);
        gameState.setDiceAnimating(false);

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
        gameState.resetQuestion();
      }
    }, 50);
  };

  const handleAnswerQuestion = async () => {
    if (gameState.selectedAnswer === null || !currentQuestion) return;

    const isAnswerCorrect =
      gameState.selectedAnswer === currentQuestion.correct;
    gameState.setIsCorrect(isAnswerCorrect);
    gameState.setAnswered(true);
    gameState.setFeedback(
      isAnswerCorrect ? "✅ Resposta Correta!" : "❌ Resposta Incorreta!",
    );

    if (isAnswerCorrect && currentPlayer) {
      // Move player forward
      const newPosition = Math.min(
        currentPlayer.position + gameState.diceValue,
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
      gameState.resetDice();
      setShowQuestion(false);
    }, 2500);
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
              <Board room={room} />
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Dice */}
            <Card className="bg-slate-800/50 border-slate-700 p-6 text-center">
              <h3 className="text-lg font-semibold text-white mb-4">Dado</h3>
              <div className="flex justify-center mb-4">
                <div
                  className={`text-6xl ${gameState.diceAnimating ? "animate-roll-dice" : ""}`}
                >
                  {gameState.diceRolled ? gameState.diceValue : "🎲"}
                </div>
              </div>
              <Button
                onClick={handleRollDice}
                disabled={
                  !isCurrentTurn ||
                  gameState.diceRolled ||
                  showQuestion ||
                  gameState.diceAnimating
                }
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2"
              >
                {gameState.diceAnimating
                  ? "⏳ Rolando..."
                  : gameState.diceRolled
                    ? "✓ Rolado"
                    : "🎲 Rolar"}
              </Button>
            </Card>

            {/* Ranking */}
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Ranking</h3>
              <Ranking players={players} boardSize={room.boardSize} />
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
          <QuestionModal
            question={currentQuestion}
            difficulty={currentDifficulty}
            selectedAnswer={gameState.selectedAnswer}
            answered={gameState.answered}
            isCorrect={gameState.isCorrect}
            feedback={gameState.feedback}
            onSelectAnswer={gameState.setSelectedAnswer}
            onSubmitAnswer={handleAnswerQuestion}
          />
        )}

        {/* Game Over Modal */}
        {gameEnded && winner && (
          <GameOverModal winner={winner} onPlayAgain={() => setLocation("/")} />
        )}
      </div>
    </div>
  );
}
