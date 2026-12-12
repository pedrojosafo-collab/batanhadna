import { GameRoom, Difficulty } from "types";
import { AnimalAvatar } from "@/components/AnimalAvatar";

interface BoardProps {
  room: GameRoom;
}

const fallbackLevel = (index: number): Difficulty =>
  index === 0
    ? "easy"
    : index === 49
      ? "hard"
      : index % 3 === 0
        ? "hard"
        : index % 2 === 0
          ? "medium"
          : "easy";

const cellStyles: Record<Difficulty, string> = {
  easy: "bg-emerald-600 border-emerald-300",
  medium: "bg-amber-500 border-amber-200",
  hard: "bg-rose-600 border-rose-300",
};

function cellImage(index: number, lastIndex: number, difficulty: Difficulty, isPrison: boolean) {
  if (index === 0) return "/board/start.svg";
  if (index === lastIndex) return "/board/finish.svg";
  if (isPrison) return "/board/prison.svg";
  return `/board/${difficulty}.svg`;
}

export default function Board({ room }: BoardProps) {
  const boardSize = Math.max(1, room.boardSize || 50);
  const levels = room.boardLevels ?? Array.from({ length: boardSize }, (_, index) => fallbackLevel(index));
  const prison = new Set(room.prisonCells ?? [12, 26, 40]);
  const players = Object.values(room.players ?? {}).filter(Boolean);
  const rows = Array.from({ length: Math.ceil(boardSize / 10) }, (_, rowIndex) => {
    const start = rowIndex * 10;
    const row = Array.from({ length: Math.min(10, boardSize - start) }, (_, offset) => start + offset);
    return rowIndex % 2 === 1 ? row.reverse() : row;
  });
  const lastIndex = boardSize - 1;

  return (
    <section className="w-full min-w-0 rounded-2xl bg-slate-950/90 p-2 sm:p-5 shadow-inner">
      <div className="grid gap-1 sm:gap-2" role="grid" aria-label={`Tabuleiro com ${boardSize} casas`}>
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="grid grid-cols-10 gap-1 sm:gap-2">
            {row.map((index) => {
              const difficulty = levels[index] ?? fallbackLevel(index);
              const playersOnCell = players.filter((player) => Number(player.position) === index);
              const isPrison = prison.has(index);
              const isStart = index === 0;
              const isFinish = index === lastIndex;

              return (
                <div
                  key={index}
                  role="gridcell"
                  aria-label={`Casa ${index + 1}${isStart ? ", início" : isFinish ? ", chegada" : ""}${isPrison ? ", prisão" : ""}. ${playersOnCell.length ? playersOnCell.map((player) => `${player.name} está aqui`).join(", ") : "Nenhum jogador"}.`}
                  className={`relative min-w-0 aspect-square rounded-md sm:rounded-xl border ${cellStyles[difficulty]} flex flex-col items-center justify-center shadow-md transition-transform ${isPrison ? "ring-1 sm:ring-2 ring-blue-300 ring-offset-1 ring-offset-slate-950" : ""}`}
                  title={`Casa ${index + 1}${isPrison ? ", prisão" : ""}`}
                >
                  <span className="text-white font-black text-[8px] sm:text-sm leading-none">{index + 1}</span>
                  <img
                    src={cellImage(index, lastIndex, difficulty, isPrison)}
                    alt=""
                    aria-hidden="true"
                    className="w-[48%] h-[48%] object-contain mt-0.5 sm:mt-1 drop-shadow"
                    loading="lazy"
                  />

                  {playersOnCell.length > 0 && (
                    <div className="absolute -bottom-1 left-0 right-0 flex justify-center gap-0 flex-wrap z-10 pointer-events-none">
                      {playersOnCell.map((player) => (
                        <div
                          key={player.id}
                          role="img"
                          className="w-4 h-4 sm:w-8 sm:h-8 rounded-full border border-white sm:border-2 flex items-center justify-center shadow-lg overflow-hidden"
                          style={{ backgroundColor: player.color }}
                          title={player.name}
                          aria-label={`${player.name} está na casa ${index + 1}`}
                        >
                          <AnimalAvatar avatar={player.avatar} className="w-full h-full p-[1px]" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-x-3 sm:gap-x-5 gap-y-2 mt-4 sm:mt-5 text-[10px] sm:text-sm text-white" aria-label="Legenda do tabuleiro">
        <span className="inline-flex items-center gap-1"><img src="/board/easy.svg" alt="" className="w-4 h-4"/> Fácil</span>
        <span className="inline-flex items-center gap-1"><img src="/board/medium.svg" alt="" className="w-4 h-4"/> Médio</span>
        <span className="inline-flex items-center gap-1"><img src="/board/hard.svg" alt="" className="w-4 h-4"/> Difícil</span>
        <span className="inline-flex items-center gap-1"><img src="/board/prison.svg" alt="" className="w-4 h-4"/> Prisão</span>
      </div>
    </section>
  );
}
