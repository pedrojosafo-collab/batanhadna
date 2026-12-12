import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        {/* Logo and Title */}
        <div className="mb-8">
          <div className="text-8xl mb-4">🐔</div>
          <h1 className="text-5xl font-bold text-white mb-2">NutriGame</h1>
          <p className="text-xl text-slate-300 mb-4">
            Jogo Educativo de Nutrição Avícola
          </p>
          <p className="text-slate-400">
            Aprenda sobre nutrição de aves através de um jogo interativo multiplayer!
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="text-4xl mb-2">👥</div>
            <h3 className="text-white font-semibold mb-1">Multiplayer</h3>
            <p className="text-slate-400 text-sm">Jogue com amigos em tempo real</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="text-4xl mb-2">🎲</div>
            <h3 className="text-white font-semibold mb-1">Tabuleiro Interativo</h3>
            <p className="text-slate-400 text-sm">Avance respondendo perguntas</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="text-4xl mb-2">🏆</div>
            <h3 className="text-white font-semibold mb-1">Competição</h3>
            <p className="text-slate-400 text-sm">Seja o primeiro a chegar ao final</p>
          </div>
        </div>

        {/* How to Play */}
        <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 mb-8 text-left">
          <h2 className="text-2xl font-bold text-white mb-4">Como Jogar</h2>
          <ol className="space-y-3 text-slate-300">
            <li className="flex gap-3">
              <span className="text-yellow-400 font-bold">1.</span>
              <span>Crie uma sala ou entre em uma existente com um código</span>
            </li>
            <li className="flex gap-3">
              <span className="text-yellow-400 font-bold">2.</span>
              <span>Escolha seu avatar e cor</span>
            </li>
            <li className="flex gap-3">
              <span className="text-yellow-400 font-bold">3.</span>
              <span>Aguarde todos os jogadores ficarem prontos</span>
            </li>
            <li className="flex gap-3">
              <span className="text-yellow-400 font-bold">4.</span>
              <span>Role o dado e responda perguntas sobre nutrição avícola</span>
            </li>
            <li className="flex gap-3">
              <span className="text-yellow-400 font-bold">5.</span>
              <span>Acerte para avançar, erre para voltar</span>
            </li>
            <li className="flex gap-3">
              <span className="text-yellow-400 font-bold">6.</span>
              <span>Seja o primeiro a chegar ao final do tabuleiro!</span>
            </li>
          </ol>
        </div>

        {/* CTA Button */}
        <Button
          onClick={() => setLocation('/lobby')}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 text-lg"
        >
          🚀 Começar a Jogar
        </Button>
      </div>
    </div>
  );
}
