import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { get, onValue, ref, runTransaction, type Unsubscribe } from "firebase/database";
import { auth, database, isFirebaseConfigured } from "@/lib/firebase";

type LobbyPlayer = { uid: string; name: string; isReady: boolean; joinedAt: number };
type LobbyData = {
  code: string;
  hostId: string;
  status: "waiting" | "started";
  createdAt: number;
  players: Record<string, LobbyPlayer>;
};

const cleanCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

export default function RoomLobby() {
  const { roomCode: rawCode = "" } = useParams<{ roomCode: string }>();
  const code = cleanCode(rawCode);
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [room, setRoom] = useState<LobbyData | null>(null);
  const [playersByUid, setPlayersByUid] = useState<Record<string, LobbyPlayer>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const playerName = sessionStorage.getItem("cardgame_player_name")?.trim() || "Jogador";
  const isHost = !!user && room?.hostId === user.uid;
  const players = useMemo(() => Object.values(playersByUid), [playersByUid]);
  const everyoneReady = players.length >= 2 && players.every((player) => player.isReady);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (current) => {
      if (current) setUser(current);
      else {
        try { const result = await signInAnonymously(auth); setUser(result.user); }
        catch (e) { console.error(e); setError("Não foi possível autenticar. Ative o login Anônimo no Firebase."); }
      }
    });
  }, []);

  useEffect(() => {
    if (room?.status === "started") setLocation(`/game/${code}`);
  }, [room?.status, code, setLocation]);

  useEffect(() => {
    if (!user || !code || !database) return;
    const roomRef = ref(database, `lobbies/${code}`);
    const playersRef = ref(database, `lobbies/${code}/players`);
    const stopRoom: Unsubscribe = onValue(roomRef, (snapshot) => {
      if (snapshot.exists()) setRoom(snapshot.val() as LobbyData);
      else { setRoom(null); setPlayersByUid({}); setError("Esta sala não existe mais."); }
    }, (e) => setError(`Não foi possível acessar a sala: ${e.message}`));
    // Assina a lista de jogadores diretamente. Assim, inclusões em players/{uid}
    // são refletidas imediatamente em todos os clientes, sem depender de uma
    // atualização do objeto inteiro da sala.
    const stopPlayers: Unsubscribe = onValue(playersRef, (snapshot) => {
      setPlayersByUid(snapshot.exists() ? snapshot.val() as Record<string, LobbyPlayer> : {});
    }, (e) => setError(`Não foi possível atualizar a lista de jogadores: ${e.message}`));
    return () => { stopRoom(); stopPlayers(); };
  }, [user, code]);

  async function toggleReady() {
    if (!user || !room || busy) return;
    setBusy(true); setError("");
    try {
      const roomSnapshot = await get(ref(database, `lobbies/${code}`));
      if (!roomSnapshot.exists() || roomSnapshot.child("status").val() !== "waiting") {
        throw new Error("A sala não está mais aguardando jogadores.");
      }
      const playerSnapshot = await get(ref(database, `lobbies/${code}/players/${user.uid}`));
      if (!playerSnapshot.exists()) throw new Error("Seu jogador não está cadastrado nesta sala. Saia e entre novamente pelo código.");
      const readyRef = ref(database, `lobbies/${code}/players/${user.uid}/isReady`);
      const result = await runTransaction(readyRef, (current) => current === true ? false : true);
      if (!result.committed) throw new Error("Não foi possível salvar sua confirmação de prontidão.");
    } catch (e) { setError(e instanceof Error ? e.message : "Erro ao atualizar prontidão."); }
    finally { setBusy(false); }
  }

  async function startGame() {
    if (!user || !isHost || busy || !database) return;
    setBusy(true); setError("");
    try {
      // Busca o estado mais recente no servidor, não apenas o estado visual.
      const roomRef = ref(database, `lobbies/${code}`);
      const latestSnapshot = await get(roomRef);
      if (!latestSnapshot.exists()) throw new Error("A sala não existe mais.");
      const latest = latestSnapshot.val() as LobbyData;
      const currentPlayers = Object.values(latest.players ?? {});
      if (latest.hostId !== user.uid) throw new Error("Somente o anfitrião pode iniciar a partida.");
      if (latest.status !== "waiting") throw new Error("Esta sala já foi iniciada.");
      if (currentPlayers.length < 2) throw new Error("É necessário ter pelo menos 2 jogadores na sala.");
      const notReady = currentPlayers.filter((player) => !player.isReady);
      if (notReady.length) throw new Error("Ainda há jogadores que não confirmaram presença.");

      // Prepara a partida antes de mudar o estado do lobby. Assim, quando os
      // participantes forem redirecionados, o jogo já estará criado no Firebase.
      const gameRef = ref(database, `games/${code}`);
      const gameSnapshot = await get(gameRef);
      if (!gameSnapshot.exists()) {
        const playerIds = Object.keys(latest.players ?? {});
        const gamePlayers: Record<string, { hearts: number; coins: number; eliminated: boolean; heartsBought: number; shields: number }> = {};
        playerIds.forEach((uid, index) => {
          gamePlayers[uid] = { hearts: 3, coins: index === 0 ? 2 : 0, eliminated: false, heartsBought: 0, shields: 0 };
        });
        const initialGame = {
          status: "playing" as const,
          turnOrder: playerIds,
          currentTurnUid: playerIds[0],
          direction: 1 as const,
          players: gamePlayers,
          skipTurns: {},
          pendingChallenge: null,
          lastEvent: "A partida começou! Cada jogador recebeu 4 cartas de perguntas.",
          winnerUid: null,
          updatedAt: Date.now(),
        };
        const gameResult = await runTransaction(gameRef, (current) => current ?? initialGame);
        if (!gameResult.committed) throw new Error("Não foi possível preparar os dados da partida.");
      }

      // Altera apenas o status. A transação impede dois cliques simultâneos
      // de iniciarem a mesma sala duas vezes.
      const statusResult = await runTransaction(ref(database, `lobbies/${code}/status`), (current) => current === "waiting" ? "started" : undefined);
      if (!statusResult.committed || statusResult.snapshot.val() !== "started") {
        throw new Error("A sala mudou de estado antes de iniciar. Atualize e tente novamente.");
      }
      setLocation(`/game/${code}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível iniciar a partida."); }
    finally { setBusy(false); }
  }

  async function copyCode() {
    try { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError("Não foi possível copiar automaticamente. Selecione o código e copie."); }
  }

  if (!isFirebaseConfigured || !auth || !database) {
    return <main className="min-h-screen bg-[#080d19] p-6 text-white"><div className="mx-auto max-w-xl rounded-3xl border border-white/10 p-8"><h1 className="text-2xl font-black">Firebase não configurado</h1><p className="mt-3 text-slate-300">Confira as variáveis do arquivo .env.local e reinicie o projeto.</p></div></main>;
  }

  if (!user) return <main className="min-h-screen bg-[#080d19] p-8 text-center text-white">Conectando ao Firebase...</main>;
  if (!room) return <main className="min-h-screen bg-[#080d19] p-6 text-white"><div className="mx-auto max-w-xl rounded-3xl border border-white/10 p-8"><p className="text-slate-300">{error || "Carregando sala..."}</p><button onClick={() => setLocation("/lobby")} className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-bold">Voltar</button></div></main>;

  return (
    <main className="min-h-screen bg-[#080d19] px-4 py-10 text-white">
      <div className="mx-auto max-w-2xl">
        <button onClick={() => setLocation("/lobby")} className="mb-6 text-sm font-semibold text-violet-300">← Voltar</button>
        <section className="rounded-[2rem] border border-white/10 bg-white/[.05] p-6 shadow-2xl sm:p-9">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[.3em] text-violet-300">Sala de espera</p>
            <h1 className="mt-2 text-3xl font-black">LOBBY DA PARTIDA</h1>
            <p className="mt-2 text-slate-400">{room.status === "started" ? "Partida iniciada" : "Compartilhe o código para chamar seus amigos."}</p>
            <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-violet-300/20 bg-violet-500/10 p-5">
              <p className="text-xs font-bold tracking-[.25em] text-violet-200">CÓDIGO DA SALA</p>
              <p className="my-2 text-4xl font-black tracking-[.2em]">{code}</p>
              <button onClick={copyCode} className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold hover:bg-violet-500">{copied ? "Código copiado!" : "Copiar código"}</button>
            </div>
          </div>
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-extrabold">Jogadores</h2><span className="text-sm text-slate-400">{players.filter(p => p.isReady).length}/{players.length} prontos</span></div>
            <div className="space-y-3">
              {players.map((player) => (
                <div key={player.uid} className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/60 p-4">
                  <div><p className="font-bold">{player.name}{player.uid === room.hostId ? " (anfitrião)" : ""}{player.uid === user.uid ? " — você" : ""}</p><p className="text-xs text-slate-500">{player.isReady ? "Confirmação recebida" : "Aguardando confirmação"}</p></div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${player.isReady ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/15 text-amber-200"}`}>{player.isReady ? "✓ Pronto" : "Não está pronto"}</span>
                </div>
              ))}
            </div>
          </div>
          {room.status === "waiting" && (
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button disabled={busy} onClick={toggleReady} className="h-12 rounded-xl border border-emerald-300/30 bg-emerald-500/15 font-extrabold text-emerald-200 disabled:opacity-50">{playersByUid[user.uid]?.isReady ? "Cancelar prontidão" : "Estou pronto"}</button>
              {isHost ? <button disabled={busy || !everyoneReady} onClick={startGame} className="h-12 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 font-extrabold disabled:cursor-not-allowed disabled:opacity-35">Iniciar partida</button> : <div className="flex items-center justify-center rounded-xl border border-white/10 bg-white/[.03] px-3 text-center text-sm text-slate-400">Aguardando o anfitrião iniciar</div>}
            </div>
          )}
          {room.status === "started" && <div className="mt-7 rounded-xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-center font-bold text-emerald-200">Todos confirmaram. A sala foi iniciada.</div>}
          {error && <p role="alert" className="mt-5 rounded-xl border border-rose-300/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
          <p className="mt-6 text-center text-xs text-slate-500">A lista e as confirmações são atualizadas em tempo real.</p>
        </section>
      </div>
    </main>
  );
}
