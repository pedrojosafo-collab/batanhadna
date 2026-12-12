import { Player } from "types";

interface RankingProps {
  players: Player[];
  boardSize: number;
}

export default function Ranking({ players, boardSize }: RankingProps) {
  const sortedPlayers = [...players].sort((a, b) => b.position - a.position);

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto" role="list" aria-label="Placar dos jogadores">
      {sortedPlayers.map((player, index) => (
        <div
          key={player.id}
          role="listitem"
          aria-label={`${index + 1}º lugar: ${player.name}, ${player.score} pontos, casa ${player.position} de ${boardSize - 1}${player.isCurrentTurn ? ", é a vez deste jogador" : ""}`}
          className={`p-3 rounded-xl transition-all ${
            player.isCurrentTurn
              ? "bg-emerald-500/20 border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              : "bg-slate-800/50 border border-slate-700"
          }`}
        >
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="text-slate-500 font-black text-xs w-4">{index + 1}</span>
              <span className={`text-2xl ${player.isCurrentTurn ? "animate-bounce" : ""}`} aria-hidden="true">{player.avatar}</span>
              <span className={`font-bold text-sm truncate ${player.isCurrentTurn ? "text-emerald-400" : "text-white"}`}>
                {player.name}
              </span>
            </div>
            <div className="text-right">
              <div className="text-white font-black text-xs">{player.score} <span className="text-[8px] text-slate-500 uppercase">pts</span></div>
            </div>
          </div>
          <div className="relative h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                player.isCurrentTurn ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-slate-600"
              }`}
              style={{ width: `${(player.position / (boardSize - 1)) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-1 px-0.5">
            <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">Início</span>
            <span className="text-[8px] text-emerald-500/50 font-bold uppercase tracking-tighter">Meta</span>
          </div>
        </div>
      ))}
    </div>
  );
}
