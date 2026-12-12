import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Question, Difficulty } from "types";

interface QuestionModalProps {
  question: Question;
  difficulty: Difficulty | null;
  selectedAnswer: number | null;
  answered: boolean;
  isCorrect: boolean;
  feedback: string;
  diceValue: number;
  onSelectAnswer: (index: number) => void;
  onSubmitAnswer: () => void;
}

export default function QuestionModal({
  question,
  difficulty,
  selectedAnswer,
  answered,
  isCorrect,
  feedback,
  diceValue,
  onSelectAnswer,
  onSubmitAnswer,
}: QuestionModalProps) {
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" role="presentation">
      <Card className="relative bg-slate-800 border-slate-700 p-8 max-w-2xl w-full question-modal" role="dialog" aria-modal="true" aria-labelledby="question-title" aria-describedby="question-feedback">
        {diceValue > 0 && (
          <div
            className="absolute top-4 right-5 rounded-full border border-amber-400/50 bg-amber-500/15 px-3 py-1 text-lg font-black text-amber-300 shadow-lg"
            aria-label={`Valor do dado: ${diceValue}`}
          >
            🎲 {diceValue}
          </div>
        )}
        <div className="mb-6 pr-24">
          <div
            className={`inline-block px-4 py-2 rounded-full text-sm font-semibold mb-4 border ${getDifficultyColor(difficulty)}`}
          >
            {getDifficultyLabel(difficulty)}
          </div>
          <h2 id="question-title" className="text-2xl font-bold text-white leading-tight">
            {question.q}
          </h2>
        </div>

        <div className="space-y-3 mb-6" role="radiogroup" aria-label="Alternativas da pergunta">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrectOption = index === question.correct;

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
              buttonClass = "bg-blue-600 text-white border-2 border-blue-400";
            }

            return (
              <button
                type="button"
                key={index}
                onClick={() => !answered && onSelectAnswer(index)}
                disabled={answered}
                role="radio"
                aria-checked={isSelected}
                aria-label={`Alternativa ${String.fromCharCode(65 + index)}: ${option}`}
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
            onClick={onSubmitAnswer}
            disabled={selectedAnswer === null}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3"
          >
            ✓ Confirmar Resposta
          </Button>
        )}

        {answered && (
          <div
            id="question-feedback"
            role="status"
            aria-live="assertive"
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
  );
}
