import { useState } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState(
    sessionStorage.getItem("cardgame_player_name") || "",
  );

  function continueToLobby() {
    const cleanName = name.trim();
    if (!cleanName) return;
    sessionStorage.setItem("cardgame_player_name", cleanName);
    setLocation("/lobby");
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080d19] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(111,70,220,.22),transparent_32%),radial-gradient(circle_at_90%_85%,rgba(14,165,233,.14),transparent_30%)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-8 sm:py-7">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-violet-300/20 bg-violet-500/15 text-2xl">
              ♠
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300 sm:text-xs sm:tracking-[.28em]">
                Jogo multiplayer
              </p>
              <p className="text-base font-black tracking-wide sm:text-lg">
                BATALHA DE CARTAS
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLocation("/manual")}
              className="rounded-full border border-violet-300/30 bg-violet-500/15 px-4 py-2 text-sm font-extrabold text-violet-100 transition hover:bg-violet-500/25"
            >
              📖 Manual / Como jogar
            </button>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
              Projeto em desenvolvimento
            </span>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-12 lg:py-16">
          <div className="min-w-0">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm font-semibold text-amber-200">
              <span>🏆</span>
              Estratégia, conhecimento e sobrevivência
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              Suas cartas.
              <br />
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">
                Suas escolhas.
              </span>
              <br />
              Sua sobrevivência.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:mt-6 sm:text-lg sm:leading-8">
              Desafie seus adversários, use habilidades, proteja seus corações e
              administre suas moedas. Só um jogador ficará de pé no final.
            </p>

            <div className="mt-7 w-full max-w-md rounded-3xl border border-white/10 bg-white/[.06] p-4 shadow-2xl shadow-violet-950/30 backdrop-blur sm:mt-9 sm:p-5">
              <label
                htmlFor="player-name"
                className="mb-2 block text-xs font-bold uppercase tracking-[.2em] text-slate-400"
              >
                Como quer ser chamado?
              </label>
              <input
                id="player-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") continueToLobby();
                }}
                maxLength={18}
                placeholder="Digite seu nome"
                className="h-12 w-full min-w-0 rounded-xl border border-white/10 bg-[#090f1e] px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400"
              />
              <button
                onClick={continueToLobby}
                disabled={!name.trim()}
                className="mt-3 h-12 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 font-extrabold shadow-lg shadow-violet-950/40 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                CONTINUAR <span className="ml-2">→</span>
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                Crie uma sala, convide seus amigos e dispute uma partida de
                cartas em tempo real.
              </p>
              <button
                type="button"
                onClick={() => setLocation("/manual")}
                className="mt-4 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm font-bold text-violet-200 transition hover:bg-white/[.08]"
              >
                Ainda não sabe jogar? Consulte o manual →
              </button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg min-w-0">
            <div className="absolute inset-10 rounded-full bg-violet-600/20 blur-3xl" />
            <div className="relative flex h-[330px] items-center justify-center sm:h-[440px]">
              <div className="absolute left-[5%] top-[17%] h-48 w-32 -rotate-[17deg] rounded-2xl border border-sky-200/30 bg-gradient-to-br from-sky-500/30 to-slate-950 p-3 shadow-2xl shadow-sky-950/50 sm:left-[8%] sm:h-64 sm:w-44 sm:rounded-3xl sm:p-4">
                <div className="flex h-full flex-col justify-between rounded-xl border border-white/15 p-2 sm:rounded-2xl sm:p-3">
                  <span className="text-[9px] font-black tracking-widest text-sky-200 sm:text-xs">
                    HABILIDADE
                  </span>
                  <span className="text-center text-5xl sm:text-6xl">⚡</span>
                  <span className="text-xs font-bold sm:text-sm">
                    Inverter o jogo
                  </span>
                </div>
              </div>
              <div className="absolute right-[5%] top-[17%] h-48 w-32 rotate-[16deg] rounded-2xl border border-rose-200/30 bg-gradient-to-br from-rose-500/30 to-slate-950 p-3 shadow-2xl shadow-rose-950/50 sm:right-[7%] sm:h-64 sm:w-44 sm:rounded-3xl sm:p-4">
                <div className="flex h-full flex-col justify-between rounded-xl border border-white/15 p-2 sm:rounded-2xl sm:p-3">
                  <span className="text-[9px] font-black tracking-widest text-rose-200 sm:text-xs">
                    DESAFIO
                  </span>
                  <span className="text-center text-5xl sm:text-6xl">❓</span>
                  <span className="text-xs font-bold sm:text-sm">
                    Você aceita o desafio?
                  </span>
                </div>
              </div>
              <div className="relative z-10 h-56 w-36 rounded-2xl border border-amber-100/40 bg-gradient-to-br from-amber-300 via-orange-500 to-rose-700 p-1.5 shadow-2xl shadow-orange-950/60 sm:h-72 sm:w-48 sm:rounded-3xl">
                <div className="flex h-full flex-col justify-between rounded-xl border border-white/30 bg-[#170f20]/80 p-3 text-center sm:rounded-[20px] sm:p-4">
                  <span className="text-[9px] font-black tracking-[.2em] text-amber-200 sm:text-xs sm:tracking-[.25em]">
                    CARTA ESPECIAL
                  </span>
                  <div>
                    <div className="text-6xl sm:text-7xl">❤️</div>
                    <p className="mt-2 text-lg font-black sm:mt-3 sm:text-2xl">
                      ÚLTIMO
                      <br />
                      SOBREVIVENTE
                    </p>
                  </div>
                  <span className="text-[8px] font-bold tracking-[.2em] text-amber-100 sm:text-[10px] sm:tracking-[.25em]">
                    BATALHA DE CARTAS
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 gap-2 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/90 px-3 py-2 text-xs shadow-xl backdrop-blur sm:bottom-2 sm:px-5 sm:py-3 sm:text-sm">
                <span>❤️ ❤️ ❤️</span>
                <span className="mx-1 text-slate-600">|</span>
                <span className="text-amber-300">🪙 02</span>
              </div>
            </div>
            <div className="absolute -right-1 top-1 rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-2 py-2 text-[10px] font-bold text-emerald-200 sm:-right-2 sm:top-5 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm">
              +2 moedas por turno
            </div>
            <div className="absolute -left-1 bottom-10 rounded-xl border border-rose-300/20 bg-rose-400/10 px-2 py-2 text-[10px] font-bold text-rose-200 sm:-left-2 sm:bottom-16 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm">
              Proteja seus corações
            </div>
          </div>
        </section>

        <section className="grid gap-3 border-t border-white/10 py-6 sm:grid-cols-3 sm:py-7">
          <div className="rounded-2xl border border-white/10 bg-white/[.04] p-4">
            <p className="text-2xl">🃏</p>
            <h2 className="mt-2 font-extrabold">Mão secreta</h2>
            <p className="mt-1 text-sm text-slate-400">
              Cada jogador vê somente as próprias cartas.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[.04] p-4">
            <p className="text-2xl">🪙</p>
            <h2 className="mt-2 font-extrabold">Loja estratégica</h2>
            <p className="mt-1 text-sm text-slate-400">
              Compre ajuda, ataques e proteções com moedas.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[.04] p-4">
            <p className="text-2xl">❤️</p>
            <h2 className="mt-2 font-extrabold">Último sobrevivente</h2>
            <p className="mt-1 text-sm text-slate-400">
              Erros custam corações. Sobreviva aos adversários.
            </p>
          </div>
        </section>
        <footer className="pb-3 text-center text-xs text-slate-600">
          Batalha de Cartas • Protótipo inicial
        </footer>
      </div>
    </main>
  );
}
