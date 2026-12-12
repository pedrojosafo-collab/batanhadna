import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface GameOverModalProps {
  winner: string;
  onPlayAgain: () => void;
}

export default function GameOverModal({ winner, onPlayAgain }: GameOverModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="bg-slate-800 border-slate-700 p-8 max-w-md w-full text-center animate-bounce-in">
        <div className="text-7xl mb-4 animate-bounce">🏆</div>
        <h2 className="text-4xl font-bold text-white mb-2">Parabéns!</h2>
        <p className="text-2xl text-yellow-400 font-semibold mb-6">{winner} venceu!</p>
        <Button
          onClick={onPlayAgain}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
        >
          🏠 Voltar ao Início
        </Button>
      </Card>
    </div>
  );
}
