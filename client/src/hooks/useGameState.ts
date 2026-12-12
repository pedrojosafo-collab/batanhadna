import { useState, useCallback } from "react";
import { GameRoom, Player } from "types";

export const useGameState = () => {
  const [diceValue, setDiceValue] = useState(0);
  const [diceRolled, setDiceRolled] = useState(false);
  const [diceAnimating, setDiceAnimating] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState("");

  const resetDice = useCallback(() => {
    setDiceValue(0);
    setDiceRolled(false);
    setDiceAnimating(false);
  }, []);

  const resetQuestion = useCallback(() => {
    setSelectedAnswer(null);
    setAnswered(false);
    setIsCorrect(false);
    setFeedback("");
  }, []);

  const resetAll = useCallback(() => {
    resetDice();
    resetQuestion();
  }, [resetDice, resetQuestion]);

  return {
    diceValue,
    setDiceValue,
    diceRolled,
    setDiceRolled,
    diceAnimating,
    setDiceAnimating,
    selectedAnswer,
    setSelectedAnswer,
    answered,
    setAnswered,
    isCorrect,
    setIsCorrect,
    feedback,
    setFeedback,
    resetDice,
    resetQuestion,
    resetAll,
  };
};
