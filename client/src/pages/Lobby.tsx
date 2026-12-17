import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import { auth, database, isFirebaseConfigured } from "@/lib/firebase";
import { get, ref, runTransaction, set } from "firebase/database";
import { useLocation } from "wouter";

const makeCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const normalizeCode = (value: string) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);

export default function Lobby() {
  const [, setLocation] = useLocation();
  const [roomCode, setRoomCode] = useState("");
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [connectionStatus, setConnectionStatus] = useState(
    isFirebaseConfigured
      ? "Conectando ao Firebase..."
      : "Firebase não configurado",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const playerName =
    sessionStorage.getItem("cardgame_player_name")?.trim() || "Jogador";

  useEffect(() => {
    if (!auth) {
      setConnectionStatus("Firebase não configurado");
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (current) => {
      if (current) {
        setUser(current);
        setConnectionStatus("Conectado");
        return;
      }
      try {
        const result = await signInAnonymously(auth);
        setUser(result.user);
        setConnectionStatus("Autenticado");
      } catch (e) {
        console.error("Falha na autenticação Firebase:", e);
        setConnectionStatus("Falha na autenticação");
        setError(
          "Não foi possível entrar. Confira se o método Anônimo está ativado no codígo do jogo Authentication.",
        );
      }
    });
    return unsubscribe;
  }, []);

  async function createRoom() {
    if (!user || !database || busy) return;
    setBusy(true);
    setError("");
    try {
      let createdCode = "";
      for (let attempt = 0; attempt < 5 && !createdCode; attempt++) {
        const code = makeCode();
        const roomRef = ref(database, `lobbies/${code}`);
        const result = await runTransaction(roomRef, (current) => {
          if (current !== null) return;
          return {
            code,
            hostId: user.uid,
            status: "waiting",
            createdAt: Date.now(),
            players: {
              [user.uid]: {
                uid: user.uid,
                name: playerName,
                isReady: false,
                joinedAt: Date.now(),
              },
            },
          };
        });
        if (result.committed) createdCode = code;
      }
      if (!createdCode)
        throw new Error(
          "Não foi possível gerar um código exclusivo. Tente novamente.",
        );
      setLocation(`/room/${createdCode}`);
    } catch (e) {
      console.error(e);
      setError(
        e instanceof Error
          ? e.message
          : "Erro ao criar sala. Confira as regras do Realtime Database.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function joinRoom() {
    if (!user || !database || busy) return;
    const code = normalizeCode(roomCode);
    if (code.length !== 6) {
      setError("Digite um código de sala com 6 caracteres.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const roomRef = ref(database, `lobbies/${code}`);

      // Busca primeiro os dados reais no servidor para preencher o cache local.
      // Sem isso, a transação pode receber null inicialmente e abortar antes
      // de consultar uma sala que já existe no Realtime Database.
      const roomSnapshot = await get(roomRef);
      if (!roomSnapshot.exists()) {
        throw new Error(
          "Sala não encontrada. Confira se o código está correto.",
        );
      }

      const existingRoom = roomSnapshot.val();
      if (existingRoom.status !== "waiting") {
        throw new Error(
          "Essa partida já foi iniciada e não aceita novos jogadores.",
        );
      }

      const currentPlayers = existingRoom.players ?? {};
      if (!currentPlayers[user.uid]) {
        const playerRef = ref(database, `lobbies/${code}/players/${user.uid}`);
        await set(playerRef, {
          uid: user.uid,
          name: playerName,
          isReady: false,
          joinedAt: Date.now(),
        });
      }

      setLocation(`/room/${code}`);
    } catch (e) {
      console.error(e);
      setError(
        e instanceof Error ? e.message : "Não foi possível entrar na sala.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d19] px-4 py-10 text-white">
      <div className="mx-auto max-w-2xl">
        <button
          onClick={() => setLocation("/")}
          className="mb-8 text-sm font-semibold text-violet-300 hover:text-white"
        >
          ← Voltar ao início
        </button>
        <div className="rounded-[2rem] border border-white/10 bg-white/[.05] p-6 shadow-2xl sm:p-9">
          <div className="text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-violet-300/20 bg-violet-500/15 text-3xl">
              🃏
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[.3em] text-violet-300">
              Preparar partida
            </p>
            <h1 className="mt-2 text-3xl font-black">Olá, {playerName}!</h1>
            <p className="mt-2 text-slate-400">
              Crie uma sala ou entre usando o código de um amigo.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <button
              disabled={!user || busy}
              onClick={createRoom}
              className="rounded-2xl border border-violet-300/20 bg-violet-500/10 p-6 text-left transition hover:bg-violet-500/20 disabled:cursor-wait disabled:opacity-50"
            >
              <span className="text-3xl">✦</span>
              <h2 className="mt-3 text-lg font-extrabold">Criar sala</h2>
              <p className="mt-1 text-sm text-slate-400">
                Crie um lobby e gere um código para convidar seus amigos.
              </p>
              <span className="mt-4 inline-block rounded-lg bg-violet-500/20 px-3 py-2 text-xs font-bold text-violet-200">
                {busy ? "Criando..." : "Criar lobby"}
              </span>
            </button>
            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-6">
              <span className="text-3xl">⌁</span>
              <h2 className="mt-3 text-lg font-extrabold">Entrar em sala</h2>
              <p className="mt-1 text-sm text-slate-400">
                Digite o código compartilhado pelo anfitrião.
              </p>
              <input
                value={roomCode}
                onChange={(event) =>
                  setRoomCode(normalizeCode(event.target.value))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") void joinRoom();
                }}
                placeholder="CÓDIGO"
                maxLength={6}
                className="mt-4 h-12 w-full rounded-xl border border-white/10 bg-[#080d19] px-4 text-center text-xl font-black tracking-[.3em] outline-none focus:border-violet-400"
              />
              <button
                disabled={!user || busy || roomCode.length !== 6}
                onClick={joinRoom}
                className="mt-3 h-11 w-full rounded-xl bg-white/10 text-sm font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:text-slate-500"
              >
                {busy ? "Aguarde..." : "Entrar na sala"}
              </button>
            </div>
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.04] p-4 text-sm leading-6 text-slate-300">
            <strong className="block text-violet-200">
              Firebase: {connectionStatus}
            </strong>
            {isFirebaseConfigured
              ? "Conexão configurada. As salas são sincronizadas em tempo real."
              : "Configure as variáveis VITE_FIREBASE no arquivo .env.local."}
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-300/20 bg-rose-400/10 p-3 text-sm text-rose-200"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
