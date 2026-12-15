import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams } from "wouter";
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import {
  get,
  onValue,
  ref,
  remove,
  runTransaction,
  set,
  update,
} from "firebase/database";
import { auth, database, isFirebaseConfigured } from "@/lib/firebase";
import { QUESTIONS } from "@shared/questions";

type QuestionCard = {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
  difficulty: string;
};
type HelpCard = {
  id: string;
  title: string;
  description: string;
  kind: "eliminate";
};
type AbilityCard = {
  id: string;
  title: string;
  description: string;
  kind:
    | "reverse"
    | "block"
    | "steal"
    | "shield"
    | "swap"
    | "discard"
    | "secondChance"
    | "heal"
    | "investigate"
    | "double"
    | "reflect"
    | "gift";
};
type Hand = {
  questions: QuestionCard[];
  help: HelpCard[];
  abilities: AbilityCard[];
  shields: number;
  answerHints: number;
};
type PublicPlayer = {
  uid: string;
  name: string;
  isReady: boolean;
  joinedAt: number;
};
type LobbyData = {
  code: string;
  hostId: string;
  status: "waiting" | "started";
  players: Record<string, PublicPlayer>;
};
type GamePlayer = {
  hearts: number;
  coins: number;
  eliminated: boolean;
  heartsBought: number;
  shields: number;
  secondChances?: number;
  doubleNext?: boolean;
  reflectCharges?: number;
};
type PendingChallenge = {
  challengerUid: string;
  targetUid: string;
  createdAt: number;
};
type GameData = {
  status: "playing" | "finished";
  turnOrder: string[];
  currentTurnUid: string;
  direction: 1 | -1;
  players: Record<string, GamePlayer>;
  skipTurns: Record<string, number>;
  pendingChallenge: PendingChallenge | null;
  pendingDiscard?: { id: string; fromUid: string; targetUid: string } | null;
  lastEvent: string;
  winnerUid: string | null;
  endReason?: string;
  eliminatedUid?: string | null;
  updatedAt: number;
};
type PrivateChallenge = {
  challengerUid: string;
  targetUid: string;
  question: QuestionCard;
  helpUsed: boolean;
  hiddenOptions?: number[];
};
type GiftOffer = {
  id: string;
  fromUid: string;
  card: QuestionCard | HelpCard | AbilityCard;
  createdAt: number;
};
type SwapOffer = {
  stage: "request" | "response";
  fromUid: string;
  swapId: string;
  hand: Hand;
  createdAt: number;
};

const HELP_PRICE = 5;
const ANSWER_PRICE = 3;
const ABILITY_PRICE = 5;
const BLOCK_PRICE = 8;
const HEART_PRICE = 9;
const SHIELD_PRICE = 5;
const uidPath = (code: string, uid: string) => `hands/${code}/${uid}`;
const challengePath = (code: string, uid: string) =>
  `privateChallenges/${code}/${uid}`;
const emptyHand = (): Hand => ({
  questions: [],
  help: [],
  abilities: [],
  shields: 0,
  answerHints: 0,
});

// Escudos e moedas não são cartas; contam apenas perguntas, ajudas e habilidades.
const hasNoCards = (hand: Hand) =>
  hand.questions.length === 0 &&
  hand.help.length === 0 &&
  hand.abilities.length === 0;

// Normaliza os dados vindos do Firebase: versões antigas ou mãos incompletas
// podem não ter todos os arrays, e a tela precisa sempre receber listas válidas.
function normalizeHand(value: unknown): Hand {
  const data =
    value && typeof value === "object" ? (value as Partial<Hand>) : {};
  return {
    questions: Array.isArray(data.questions) ? data.questions : [],
    help: Array.isArray(data.help) ? data.help : [],
    abilities: Array.isArray(data.abilities) ? data.abilities : [],
    shields:
      typeof data.shields === "number" && Number.isFinite(data.shields)
        ? data.shields
        : 0,
    answerHints:
      typeof data.answerHints === "number" && Number.isFinite(data.answerHints)
        ? data.answerHints
        : 0,
  };
}
const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);

function makeHelpCard(): HelpCard {
  return {
    id: crypto.randomUUID(),
    title: "Ajuda",
    description: "Elimina aleatoriamente 1 ou 2 alternativas incorretas.",
    kind: "eliminate",
  };
}

function makeQuestionCard(): QuestionCard {
  const pool = [
    ...QUESTIONS.easy.map((q) => ({ ...q, difficulty: "Fácil" })),
    ...QUESTIONS.medium.map((q) => ({ ...q, difficulty: "Média" })),
    ...QUESTIONS.hard.map((q) => ({ ...q, difficulty: "Difícil" })),
  ];
  const question = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: crypto.randomUUID(),
    question: question.q,
    options: [...question.options],
    correct: question.correct,
    explanation: question.explanation,
    difficulty: question.difficulty,
  };
}
function makeAbilityCard(): AbilityCard {
  const cards: Omit<AbilityCard, "id">[] = [
    {
      title: "Inverter a rodada",
      description: "Inverte a direção da sequência de turnos.",
      kind: "reverse",
    },
    {
      title: "Bloquear jogador",
      description: "O jogador escolhido perde o próximo turno.",
      kind: "block",
    },
    {
      title: "Roubar moedas",
      description: "Transfere até 2 moedas de outro jogador.",
      kind: "steal",
    },
    {
      title: "Escudo de proteção",
      description: "Protege você contra uma ação de bloqueio.",
      kind: "shield",
    },
    {
      title: "Troca de mãos",
      description: "Troca toda a sua mão com a de um adversário.",
      kind: "swap",
    },
    {
      title: "Presentear carta",
      description: "Escolha uma carta da sua mão e entregue a outro jogador.",
      kind: "gift",
    },
    {
      title: "Segunda chance",
      description:
        "Se errar o próximo desafio, você pode tentar responder novamente.",
      kind: "secondChance",
    },
    {
      title: "Recuperação",
      description: "Recupere imediatamente 1 coração, até o limite de 3.",
      kind: "heal",
    },
    {
      title: "Investigação",
      description: "Revela uma carta aleatória da mão de um adversário.",
      kind: "investigate",
    },
    {
      title: "Dobro ou nada",
      description:
        "Dobra as moedas recebidas se você acertar seu próximo desafio.",
      kind: "double",
    },
    {
      title: "Reflexo",
      description: "Anula a próxima habilidade negativa usada contra você.",
      kind: "reflect",
    },
  ];
  return {
    ...cards[Math.floor(Math.random() * cards.length)],
    id: crypto.randomUUID(),
  };
}
function nextTurn(draft: GameData, fromUid: string): string | null {
  // Protege partidas antigas/incompletas para não acessar players[uid] em undefined.
  if (!draft.players || typeof draft.players !== "object") draft.players = {};
  if (!Array.isArray(draft.turnOrder))
    draft.turnOrder = Object.keys(draft.players);
  if (!draft.skipTurns || typeof draft.skipTurns !== "object")
    draft.skipTurns = {};
  const alive = draft.turnOrder.filter(
    (uid) => draft.players?.[uid] && !draft.players[uid].eliminated,
  );
  if (alive.length <= 1) {
    draft.status = "finished";
    draft.winnerUid = alive[0] ?? null;
    if (!draft.endReason)
      draft.endReason =
        "A partida terminou porque restou apenas um jogador ativo.";
    return null;
  }
  let index = draft.turnOrder.indexOf(fromUid);
  for (let attempt = 0; attempt < draft.turnOrder.length * 2; attempt++) {
    index =
      (index + draft.direction + draft.turnOrder.length) %
      draft.turnOrder.length;
    const candidate = draft.turnOrder[index];
    const player = draft.players[candidate];
    if (!player || player.eliminated) continue;
    const blockedTurns = Math.max(0, Number(draft.skipTurns[candidate] ?? 0));
    if (blockedTurns > 0) {
      draft.skipTurns[candidate] = blockedTurns - 1;
      draft.lastEvent = `${candidate} perdeu o próximo turno por bloqueio.`;
      continue;
    }
    draft.currentTurnUid = candidate;
    player.coins += 2;
    return candidate;
  }
  draft.status = "finished";
  const remaining = alive[0] ?? null;
  draft.winnerUid = remaining;
  if (!draft.endReason)
    draft.endReason =
      "A partida terminou porque não havia outro jogador disponível para continuar.";
  return null;
}

export default function GameFinal() {
  const { roomCode: rawCode = "" } = useParams<{ roomCode: string }>();
  const code = rawCode
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [lobby, setLobby] = useState<LobbyData | null>(null);
  const [game, setGame] = useState<GameData | null>(null);
  const [hand, setHand] = useState<Hand>(emptyHand());
  const [privateChallenge, setPrivateChallenge] =
    useState<PrivateChallenge | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState("");
  const [selectedAbilityTarget, setSelectedAbilityTarget] = useState("");
  const [selectedGiftCardId, setSelectedGiftCardId] = useState("");
  const [shopOpen, setShopOpen] = useState(false);
  const [spectatorMode, setSpectatorMode] = useState(false);
  const [busy, setBusy] = useState(false);
  // Responder desafio tem bloqueio próprio: não depende do busy das ações do turno.
  const [answeringChallenge, setAnsweringChallenge] = useState(false);
  const [challengeSecondsLeft, setChallengeSecondsLeft] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const processedSwapRef = useRef<string>("");
  const processedDiscardRef = useRef<string>("");
  const processedEventRef = useRef<string>("");

  // Limpa a alternativa marcada sempre que um novo desafio chega.
  useEffect(() => {
    setSelectedAnswer(null);
    setAnswerRevealed(false);
  }, [
    privateChallenge?.challengerUid,
    privateChallenge?.targetUid,
    privateChallenge?.question?.id,
  ]);

  // Contagem regressiva sincronizada pelo horário de criação gravado no Firebase.
  useEffect(() => {
    const pending = game?.pendingChallenge;
    if (!pending || game?.status !== "playing") {
      setChallengeSecondsLeft(30);
      return;
    }
    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        30 - Math.floor((Date.now() - pending.createdAt) / 1000),
      );
      setChallengeSecondsLeft(remaining);
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 250);
    return () => window.clearInterval(timer);
  }, [game?.pendingChallenge?.createdAt, game?.status]);

  // Qualquer jogador conectado pode confirmar o tempo esgotado no Firebase.
  // Assim, a penalidade também é aplicada se o desafiado fechar a página.
  useEffect(() => {
    if (
      !game?.pendingChallenge ||
      challengeSecondsLeft > 0 ||
      game.status !== "playing"
    )
      return;
    void expireChallenge();
  }, [challengeSecondsLeft, game?.pendingChallenge?.createdAt, game?.status]);

  // Exibe as mensagens novas da partida como notificações na tela.
  useEffect(() => {
    const event = game?.lastEvent ?? "";
    if (!event) return;
    if (!processedEventRef.current) {
      processedEventRef.current = event;
      return;
    }
    if (processedEventRef.current !== event) {
      processedEventRef.current = event;
      setNotice(event);
      setError("");
    }
  }, [game?.lastEvent]);

  // Notificações aparecem como pop-up e somem automaticamente após 9 segundos.
  useEffect(() => {
    if (!notice && !error) return;

    const timer = window.setTimeout(() => {
      setNotice("");
      setError("");
    }, 9000);

    return () => window.clearTimeout(timer);
  }, [notice, error]);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (current) => {
      if (current) setUser(current);
      else {
        try {
          const result = await signInAnonymously(auth);
          setUser(result.user);
        } catch (e) {
          console.error(e);
          setError("Falha na autenticação Firebase. Ative o login Anônimo.");
        }
      }
    });
  }, []);

  useEffect(() => {
    if (!database || !user || !code) return;
    const stopLobby = onValue(ref(database, `lobbies/${code}`), (s) =>
      setLobby(s.exists() ? (s.val() as LobbyData) : null),
    );
    const stopGame = onValue(ref(database, `games/${code}`), (s) =>
      setGame(s.exists() ? (s.val() as GameData) : null),
    );
    const stopHand = onValue(ref(database, uidPath(code, user.uid)), (s) =>
      setHand(s.exists() ? normalizeHand(s.val()) : emptyHand()),
    );
    const stopChallenge = onValue(
      ref(database, challengePath(code, user.uid)),
      (s) => {
        setPrivateChallenge(s.exists() ? (s.val() as PrivateChallenge) : null);
      },
    );
    return () => {
      stopLobby();
      stopGame();
      stopHand();
      stopChallenge();
    };
  }, [user, code]);

  // Cada jogador cria e grava somente a própria mão. Assim, as regras do Firebase
  // podem impedir que um cliente leia ou escreva as cartas dos demais jogadores.
  useEffect(() => {
    if (
      !user ||
      !database ||
      game?.status !== "playing" ||
      !game.players?.[user.uid] ||
      !code
    )
      return;
    let cancelled = false;
    const ownHandRef = ref(database, uidPath(code, user.uid));
    get(ownHandRef)
      .then(async (snapshot) => {
        if (cancelled || snapshot.exists()) return;
        const pool = shuffle([
          ...QUESTIONS.easy.map((q) => ({ ...q, difficulty: "Fácil" })),
          ...QUESTIONS.medium.map((q) => ({ ...q, difficulty: "Média" })),
          ...QUESTIONS.hard.map((q) => ({ ...q, difficulty: "Difícil" })),
        ]);
        const ownHand: Hand = {
          questions: shuffle(pool)
            .slice(0, 6)
            .map((q, i) => ({
              id: `${user.uid}-${Date.now()}-${i}`,
              question: q.q,
              options: q.options,
              correct: q.correct,
              explanation: q.explanation,
              difficulty: q.difficulty,
            })),
          help: [],
          abilities: [],
          shields: 0,
        };
        await set(ownHandRef, ownHand);
      })
      .catch((e) => {
        console.error(e);
        if (!cancelled)
          setError("Não foi possível distribuir sua mão privada de cartas.");
      });
    return () => {
      cancelled = true;
    };
  }, [user, game?.status, code]);

  // A troca é feita por mensagens privadas: cada jogador só lê e grava a própria mão.
  useEffect(() => {
    if (!user || !database || !code) return;
    const ownOfferRef = ref(database, `swapOffers/${code}/${user.uid}`);
    const ownHandRef = ref(database, uidPath(code, user.uid));
    const stop = onValue(ownOfferRef, async (snapshot) => {
      if (!snapshot.exists()) return;
      const offer = snapshot.val() as SwapOffer;
      if (!offer?.swapId || processedSwapRef.current === offer.swapId) return;
      processedSwapRef.current = offer.swapId;
      try {
        if (offer.stage === "request" && offer.fromUid !== user.uid) {
          const mine = await get(ownHandRef);
          const myCurrentHand = mine.exists()
            ? (mine.val() as Hand)
            : emptyHand();
          await set(ref(database, `swapOffers/${code}/${offer.fromUid}`), {
            stage: "response",
            fromUid: user.uid,
            swapId: offer.swapId,
            hand: myCurrentHand,
            createdAt: Date.now(),
          } satisfies SwapOffer);
          const receivedHand = normalizeHand(offer.hand);
          await set(ownHandRef, receivedHand);
          await checkAutomaticWinner(user.uid, receivedHand);
          await remove(ownOfferRef);
          setNotice("Sua mão foi trocada com a do adversário.");
        } else if (offer.stage === "response" && offer.fromUid !== user.uid) {
          const receivedHand = normalizeHand(offer.hand);
          await set(ownHandRef, receivedHand);
          await checkAutomaticWinner(user.uid, receivedHand);
          await remove(ownOfferRef);
          setNotice("Troca de mãos concluída.");
        }
      } catch (e) {
        console.error(e);
        processedSwapRef.current = "";
        setError("Não foi possível concluir a troca de mãos.");
      }
    });
    return stop;
  }, [user, code]);

  // Ao receber um presente, o próprio destinatário atualiza sua mão privada.
  useEffect(() => {
    if (!user || !database || !code) return;
    const offerRef = ref(database, `giftOffers/${code}/${user.uid}`);
    const ownHandRef = ref(database, uidPath(code, user.uid));
    let processing = false;
    const stop = onValue(offerRef, async (snapshot) => {
      if (!snapshot.exists() || processing) return;
      const offer = snapshot.val() as GiftOffer;
      if (!offer?.id || !offer.card || offer.fromUid === user.uid) return;
      processing = true;
      try {
        const latest = await get(ownHandRef);
        const currentHand = latest.exists()
          ? normalizeHand(latest.val())
          : emptyHand();
        const card = offer.card;
        const nextHand = normalizeHand({
          ...currentHand,
          questions:
            "question" in card
              ? [...currentHand.questions, card]
              : currentHand.questions,
          help:
            "kind" in card && card.kind === "eliminate"
              ? [...currentHand.help, card]
              : currentHand.help,
          abilities:
            "kind" in card && card.kind !== "eliminate"
              ? [...currentHand.abilities, card as AbilityCard]
              : currentHand.abilities,
        });
        await set(ownHandRef, nextHand);
        await remove(offerRef);
        await checkAutomaticWinner(user.uid, nextHand);
        setNotice("Você recebeu uma carta de presente!");
      } catch (e) {
        console.error(e);
        setError("Não foi possível receber a carta presenteada.");
      } finally {
        processing = false;
      }
    });
    return stop;
  }, [user, code]);

  // O alvo do descarte remove uma carta da própria mão; ninguém mais precisa lê-la.
  useEffect(() => {
    const request = game?.pendingDiscard;
    if (
      !user ||
      !database ||
      !request ||
      request.targetUid !== user.uid ||
      processedDiscardRef.current === request.id
    )
      return;
    processedDiscardRef.current = request.id;
    let cancelled = false;
    (async () => {
      try {
        const ownHandRef = ref(database, uidPath(code, user.uid));
        const snapshot = await get(ownHandRef);
        const ownHand = snapshot.exists()
          ? (snapshot.val() as Hand)
          : emptyHand();
        const questions = [...(ownHand.questions ?? [])];
        if (questions.length)
          questions.splice(Math.floor(Math.random() * questions.length), 1);
        if (cancelled) return;
        const updatedHand = normalizeHand({ ...ownHand, questions });
        await set(ownHandRef, updatedHand);
        await checkAutomaticWinner(user.uid, updatedHand);
        await runTransaction(
          ref(database, `games/${code}`),
          (current: GameData | null) => {
            if (
              !current?.pendingDiscard ||
              current.pendingDiscard.id !== request.id
            )
              return;
            current.pendingDiscard = null;
            current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "O jogador"} descartou uma carta de pergunta.`;
            current.updatedAt = Date.now();
            return current;
          },
        );
      } catch (e) {
        console.error(e);
        if (!cancelled) setError("Não foi possível aplicar o descarte.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, game?.pendingDiscard?.id, code]);

  const isHost = !!user && lobby?.hostId === user.uid;
  const myPlayer = user && game?.players?.[user.uid];
  const players = useMemo(
    () =>
      Object.entries(game?.players ?? {}).map(([uid, data]) => ({
        uid,
        ...data,
        name: lobby?.players?.[uid]?.name ?? "Jogador",
      })),
    [game, lobby],
  );
  const opponents = players.filter((p) => p.uid !== user?.uid && !p.eliminated);
  const currentName = game?.currentTurnUid
    ? (lobby?.players?.[game.currentTurnUid]?.name ?? "Jogador")
    : "—";
  const isMyTurn =
    !!user &&
    game?.status === "playing" &&
    game.currentTurnUid === user.uid &&
    !game.pendingChallenge;
  const challengeTargetName = game?.pendingChallenge
    ? (lobby?.players?.[game.pendingChallenge.targetUid]?.name ?? "Jogador")
    : "";
  const winnerName = game?.winnerUid
    ? (lobby?.players?.[game.winnerUid]?.name ?? "Jogador")
    : "";

  async function checkAutomaticWinner(uid: string, candidateHand: Hand) {
    if (!database || !hasNoCards(candidateHand)) return false;
    const result = await runTransaction(
      ref(database, `games/${code}`),
      (current: GameData | null) => {
        // Nunca encerra a partida enquanto alguém ainda precisa responder.
        if (
          !current ||
          current.status !== "playing" ||
          current.pendingChallenge
        )
          return;
        if (
          !current.players ||
          !current.players[uid] ||
          current.players[uid].eliminated
        )
          return;
        current.status = "finished";
        current.winnerUid = uid;
        current.pendingChallenge = null;
        current.pendingDiscard = null;
        current.endReason = `${lobby?.players?.[uid]?.name ?? "Um jogador"} venceu automaticamente porque ficou sem cartas na mão.`;
        current.eliminatedUid = null;
        current.lastEvent = `${lobby?.players?.[uid]?.name ?? "Um jogador"} ficou sem cartas e venceu automaticamente!`;
        current.updatedAt = Date.now();
        return current;
      },
    );
    if (result.committed) {
      setNotice("Você ficou sem cartas e venceu automaticamente a partida!");
      return true;
    }
    return false;
  }

  async function initializeGame() {
    if (!user || !database || !lobby || !isHost || busy) return;
    if (lobby.status !== "started") {
      setError("Aguarde todos os jogadores confirmarem presença na sala.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const gameRef = ref(database, `games/${code}`);
      const existing = await get(gameRef);
      if (existing.exists()) {
        setGame(existing.val() as GameData);
        return;
      }
      const playerIds = Object.keys(lobby.players ?? {});
      if (playerIds.length < 2)
        throw new Error("São necessários pelo menos 2 jogadores.");
      const publicPlayers: Record<string, GamePlayer> = {};
      playerIds.forEach((uid, index) => {
        publicPlayers[uid] = {
          hearts: 3,
          coins: index === 0 ? 2 : 0,
          eliminated: false,
          heartsBought: 0,
          shields: 0,
        };
      });
      const initial: GameData = {
        status: "playing",
        turnOrder: playerIds,
        currentTurnUid: playerIds[0],
        direction: 1,
        players: publicPlayers,
        skipTurns: {},
        pendingChallenge: null,
        lastEvent:
          "A partida começou! Cada jogador recebeu 6 cartas de perguntas.",
        winnerUid: null,
        updatedAt: Date.now(),
      };
      const result = await runTransaction(
        gameRef,
        (current) => current ?? initial,
      );
      if (!result.committed)
        throw new Error("Não foi possível iniciar a partida.");
      setNotice(
        "Partida iniciada! Cada jogador receberá suas 6 cartas privadas ao entrar na mesa.",
      );
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Erro ao iniciar a partida.");
    } finally {
      setBusy(false);
    }
  }

  async function playQuestion(card: QuestionCard) {
    if (!user || !database || !game || !isMyTurn || !selectedTarget || busy)
      return;
    setBusy(true);
    setError("");
    try {
      const target = game.players?.[selectedTarget];
      if (!target || target.eliminated || selectedTarget === user.uid)
        throw new Error("Escolha um adversário válido.");
      const gameRef = ref(database, `games/${code}`);
      const result = await runTransaction(
        gameRef,
        (current: GameData | null) => {
          if (
            !current ||
            current.status !== "playing" ||
            current.currentTurnUid !== user.uid ||
            current.pendingChallenge
          )
            return;
          current.pendingChallenge = {
            challengerUid: user.uid,
            targetUid: selectedTarget,
            createdAt: Date.now(),
          };
          current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "Um jogador"} lançou um desafio para ${lobby?.players?.[selectedTarget]?.name ?? "um adversário"}.`;
          current.updatedAt = Date.now();
          return current;
        },
      );
      if (!result.committed)
        throw new Error("O turno mudou. Atualize a tela e tente novamente.");
      const nextHand = {
        ...hand,
        questions: hand.questions.filter((q) => q.id !== card.id),
      };
      await Promise.all([
        set(ref(database, uidPath(code, user.uid)), nextHand),
        set(ref(database, challengePath(code, selectedTarget)), {
          challengerUid: user.uid,
          targetUid: selectedTarget,
          question: card,
          helpUsed: false,
        } satisfies PrivateChallenge),
      ]);
      // A vitória por mão vazia é verificada depois que o desafio for respondido.
      // Não chamar checkAutomaticWinner aqui: o adversário ainda precisa jogar.
      setSelectedQuestion(null);
      setSelectedTarget("");
    } catch (e) {
      console.error(e);
      setError(
        e instanceof Error ? e.message : "Não foi possível lançar o desafio.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function useHelp(card: HelpCard) {
    if (
      !user ||
      !database ||
      !privateChallenge ||
      privateChallenge.targetUid !== user.uid ||
      busy
    )
      return;
    setBusy(true);
    setError("");
    try {
      const wrong = privateChallenge.question.options
        .map((_, i) => i)
        .filter((i) => i !== privateChallenge.question.correct);
      // Cada carta elimina aleatoriamente uma ou duas alternativas erradas.
      const eliminateCount = Math.min(
        wrong.length,
        Math.random() < 0.5 ? 1 : 2,
      );
      const hidden = shuffle(wrong).slice(0, eliminateCount);
      const nextHand = {
        ...hand,
        help: hand.help.filter((item) => item.id !== card.id),
      };
      await Promise.all([
        set(ref(database, uidPath(code, user.uid)), nextHand),
        update(ref(database, challengePath(code, user.uid)), {
          helpUsed: true,
          hiddenOptions: hidden,
        }),
      ]);
      await checkAutomaticWinner(user.uid, nextHand);
    } catch (e) {
      console.error(e);
      setError("Não foi possível usar a carta de ajuda.");
    } finally {
      setBusy(false);
    }
  }

  async function useAnswerHint() {
    if (
      !user ||
      !database ||
      !privateChallenge ||
      privateChallenge.targetUid !== user.uid ||
      busy ||
      answerRevealed
    )
      return;
    if ((hand.answerHints ?? 0) <= 0) return;
    setBusy(true);
    setError("");
    try {
      const nextHand = {
        ...hand,
        answerHints: Math.max(0, (hand.answerHints ?? 0) - 1),
      };
      await set(ref(database, uidPath(code, user.uid)), nextHand);
      setHand(nextHand);
      setAnswerRevealed(true);
      setNotice("A explicação da questão foi exibida!");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível revelar a resposta.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function expireChallenge() {
    if (!database || !game?.pendingChallenge) return;
    const gameRef = ref(database, `games/${code}`);
    try {
      const result = await runTransaction(
        gameRef,
        (current: GameData | null) => {
          const pending = current?.pendingChallenge;
          if (
            !current ||
            current.status !== "playing" ||
            !pending ||
            Date.now() - Number(pending.createdAt || 0) < 30000
          )
            return;
          const target = current.players?.[pending.targetUid];
          const challenger = current.players?.[pending.challengerUid];
          if (!target || !challenger || target.eliminated) return;
          target.hearts = Math.max(0, Number(target.hearts || 0) - 1);
          challenger.coins = Number(challenger.coins || 0) + 2;
          if (target.hearts <= 0) {
            target.eliminated = true;
            current.eliminatedUid = pending.targetUid;
            current.endReason = `${lobby?.players?.[pending.targetUid]?.name ?? "O jogador desafiado"} foi eliminado porque não respondeu ao desafio em 30 segundos e perdeu seu último coração.`;
          }
          current.lastEvent = `${lobby?.players?.[pending.targetUid]?.name ?? "O jogador desafiado"} não respondeu em 30 segundos. A resposta foi considerada errada e perdeu 1 coração.`;
          current.pendingChallenge = null;
          current.updatedAt = Date.now();
          nextTurn(current, pending.challengerUid);
          return current;
        },
      );
      if (result.committed) {
        const targetUid = game.pendingChallenge.targetUid;
        await remove(ref(database, challengePath(code, targetUid)));
        if (targetUid === user?.uid) {
          setPrivateChallenge(null);
          setSelectedAnswer(null);
          setNotice(
            "Tempo esgotado! Sua resposta foi considerada errada e você perdeu 1 coração.",
          );
        }
      }
    } catch (e) {
      console.error("Falha ao encerrar desafio por tempo:", e);
    }
  }

  async function answerQuestion(answerIndex: number, timedOut = false) {
    // Não dependa do estado geral `game`: ele pode estar um instante atrasado
    // em relação ao desafio recebido. A transação consulta o estado atual no Firebase.
    if (answeringChallenge) return;

    if (!user || !database) {
      setError("Sua conexão com a partida não está pronta. Atualize a página.");
      return;
    }

    if (!privateChallenge || privateChallenge.targetUid !== user.uid) {
      setError(
        "Este desafio não está mais disponível para sua conta. Atualize a partida.",
      );
      return;
    }

    const challenge = privateChallenge;
    const question = challenge.question;

    if (
      !question ||
      !Array.isArray(question.options) ||
      (!timedOut &&
        (!Number.isInteger(answerIndex) ||
          answerIndex < 0 ||
          answerIndex >= question.options.length))
    ) {
      setError("Selecione uma alternativa válida antes de enviar.");
      return;
    }

    setAnsweringChallenge(true);
    setError("");
    setNotice("");

    const correct = !timedOut && answerIndex === Number(question.correct);
    const usedHelp = Boolean(challenge.helpUsed);
    const rewardHelp = correct && !usedHelp;
    const gameRef = ref(database, `games/${code}`);
    let secondChanceActivated = false;

    try {
      const result = await runTransaction(
        gameRef,
        (current: GameData | null) => {
          // Confere o desafio diretamente no valor mais recente do banco.
          if (
            !current ||
            !current.pendingChallenge ||
            current.pendingChallenge.targetUid !== user.uid ||
            current.pendingChallenge.challengerUid !== challenge.challengerUid
          ) {
            return;
          }

          if (!current.players || typeof current.players !== "object") return;
          const target = current.players[user.uid];
          const challenger = current.players[challenge.challengerUid];

          if (!target || !challenger || target.eliminated) return;

          if (correct) {
            const baseReward = usedHelp ? 1 : 2;
            target.coins =
              Number(target.coins || 0) +
              (target.doubleNext ? baseReward * 2 : baseReward);
            target.doubleNext = false;
            current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "O jogador desafiado"} acertou${usedHelp ? " usando ajuda" : " sem ajuda"}.`;
          } else if ((target.secondChances ?? 0) > 0 && !timedOut) {
            secondChanceActivated = true;
            target.secondChances = Math.max(0, (target.secondChances ?? 0) - 1);
            current.pendingChallenge.createdAt = Date.now();
            current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "O jogador"} ganhou uma segunda chance para responder!`;
            current.updatedAt = Date.now();
            return current;
          } else {
            target.doubleNext = false;
            target.hearts = Math.max(0, Number(target.hearts || 0) - 1);
            challenger.coins =
              Number(challenger.coins || 0) + (usedHelp ? 4 : 2);

            if (target.hearts <= 0) {
              target.eliminated = true;
              current.eliminatedUid = user.uid;
              current.endReason = `${lobby?.players?.[user.uid]?.name ?? "O jogador desafiado"} foi eliminado porque perdeu todos os corações.`;
            }

            current.lastEvent = timedOut
              ? `${lobby?.players?.[user.uid]?.name ?? "O jogador desafiado"} não respondeu em 30 segundos, perdeu o desafio e 1 coração.`
              : `${lobby?.players?.[user.uid]?.name ?? "O jogador desafiado"} errou e perdeu 1 coração, mas continua jogando. ${lobby?.players?.[challenge.challengerUid]?.name ?? "O desafiante"} recebeu ${usedHelp ? 4 : 2} moedas.`;
          }

          current.pendingChallenge = null;
          current.updatedAt = Date.now();
          nextTurn(current, challenge.challengerUid);
          return current;
        },
      );

      if (!result.committed) {
        throw new Error(
          "O Firebase não confirmou a resposta. O desafio pode ter sido encerrado ou as regras do banco podem estar bloqueando a gravação.",
        );
      }

      // Mostra o resultado assim que a transação principal for confirmada.
      // A remoção do desafio e a recompensa extra são operações posteriores.
      if (secondChanceActivated) {
        setPrivateChallenge({ ...challenge });
        setSelectedAnswer(null);
        setNotice(
          "Você errou, mas sua Segunda Chance foi ativada! Responda novamente.",
        );
        return;
      }
      setPrivateChallenge(null);
      setSelectedAnswer(null);
      setNotice(
        timedOut
          ? "Tempo esgotado! Você perdeu 1 coração e recebeu 1 carta extra de pergunta."
          : correct
            ? usedHelp
              ? "Resposta correta! Você ganhou 1 moeda."
              : "Resposta correta! Você ganhou 2 moedas e uma carta de ajuda."
            : "Resposta incorreta. Você perdeu 1 coração e recebeu 1 carta extra de pergunta.",
      );

      try {
        const updates: Record<string, unknown> = {
          [challengePath(code, user.uid)]: null,
        };

        // Quem acerta sem ajuda recebe Ajuda; quem erra recebe uma nova
        // carta de pergunta. O mesmo vale para o tempo esgotado.
        if (rewardHelp || !correct) {
          const latest = await get(ref(database, uidPath(code, user.uid)));
          const latestHand = latest.exists()
            ? normalizeHand(latest.val())
            : emptyHand();

          updates[uidPath(code, user.uid)] = {
            ...latestHand,
            help: rewardHelp
              ? [...latestHand.help, makeHelpCard()]
              : latestHand.help,
            questions: !correct
              ? [...latestHand.questions, makeQuestionCard()]
              : latestHand.questions,
          };
        }

        await update(ref(database), updates);

        // Só agora o desafio terminou. Verifica a mão do desafiante (que gastou
        // a carta de pergunta) e a do jogador que respondeu.
        const [challengerHandSnapshot, targetHandSnapshot] = await Promise.all([
          get(ref(database, uidPath(code, challenge.challengerUid))),
          get(ref(database, uidPath(code, user.uid))),
        ]);
        const challengerHand = challengerHandSnapshot.exists()
          ? normalizeHand(challengerHandSnapshot.val())
          : emptyHand();
        const targetHand = targetHandSnapshot.exists()
          ? normalizeHand(targetHandSnapshot.val())
          : emptyHand();
        if (hasNoCards(challengerHand)) {
          await checkAutomaticWinner(challenge.challengerUid, challengerHand);
        } else if (hasNoCards(targetHand)) {
          await checkAutomaticWinner(user.uid, targetHand);
        }
      } catch (cleanupError) {
        console.error(
          "A resposta foi registrada, mas a limpeza/recompensa falhou:",
          cleanupError,
        );
        setError(
          "A resposta foi registrada. Porém, não foi possível atualizar a carta de ajuda; confira as regras de acesso do Firebase.",
        );
      }
    } catch (e) {
      console.error("Erro ao enviar resposta do desafio:", e);
      setError(
        e instanceof Error
          ? e.message
          : "Não foi possível registrar a resposta. Verifique a conexão e as regras do Firebase.",
      );
    } finally {
      setAnsweringChallenge(false);
    }
  }

  async function endTurn() {
    if (!user || !database || !game || !isMyTurn || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await runTransaction(
        ref(database, `games/${code}`),
        (current: GameData | null) => {
          if (
            !current ||
            current.currentTurnUid !== user.uid ||
            current.pendingChallenge ||
            current.status !== "playing"
          )
            return;
          nextTurn(current, user.uid);
          current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "Um jogador"} encerrou o turno.`;
          current.updatedAt = Date.now();
          return current;
        },
      );
      if (!result.committed)
        throw new Error("Não foi possível encerrar o turno.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao encerrar turno.");
    } finally {
      setBusy(false);
    }
  }

  async function playAbility(card: AbilityCard) {
    if (!user || !database || !game || !isMyTurn || busy) return;
    if (card.kind === "heal" && (myPlayer?.hearts ?? 0) >= 3) {
      setError("Você já está com o máximo de 3 corações.");
      return;
    }
    if (
      ["block", "steal", "swap", "discard", "investigate", "gift"].includes(
        card.kind,
      ) &&
      !selectedAbilityTarget
    ) {
      setError("Escolha um adversário para essa habilidade.");
      return;
    }
    if (card.kind === "gift" && !selectedGiftCardId) {
      setError("Escolha qual carta da sua mão deseja presentear.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      let swapBlockedByShield = false;
      const result = await runTransaction(
        ref(database, `games/${code}`),
        (current: GameData | null) => {
          swapBlockedByShield = false;
          if (
            !current ||
            current.currentTurnUid !== user.uid ||
            current.pendingChallenge ||
            current.status !== "playing"
          )
            return;
          if (!current.players || typeof current.players !== "object") return;
          const target = selectedAbilityTarget
            ? current.players[selectedAbilityTarget]
            : null;
          const me = current.players[user.uid];
          if (!me || me.eliminated) return;
          if (
            [
              "block",
              "steal",
              "swap",
              "discard",
              "investigate",
              "gift",
            ].includes(card.kind) &&
            (!target || target.eliminated)
          )
            return;
          if (card.kind === "reverse")
            current.direction = current.direction === 1 ? -1 : 1;
          const targetedAttack = ["block", "steal", "discard", "swap"].includes(
            card.kind,
          );
          const reflected = Boolean(
            targetedAttack && target && (target.reflectCharges ?? 0) > 0,
          );
          if (reflected && target) {
            target.reflectCharges = Math.max(
              0,
              (target.reflectCharges ?? 0) - 1,
            );
            if (card.kind === "swap") swapBlockedByShield = true;
            current.lastEvent = `${lobby?.players?.[selectedAbilityTarget]?.name ?? "O adversário"} refletiu a habilidade!`;
          }
          if (
            card.kind === "block" &&
            target &&
            !target.eliminated &&
            !reflected
          ) {
            if (target.shields > 0) {
              target.shields -= 1;
              current.lastEvent = `${lobby?.players?.[selectedAbilityTarget]?.name ?? "O adversário"} usou um escudo e bloqueou a habilidade.`;
            } else {
              if (!current.skipTurns || typeof current.skipTurns !== "object")
                current.skipTurns = {};
              current.skipTurns[selectedAbilityTarget] =
                Math.max(
                  0,
                  Number(current.skipTurns[selectedAbilityTarget] ?? 0),
                ) + 1;
              current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "Um jogador"} bloqueou ${lobby?.players?.[selectedAbilityTarget]?.name ?? "um adversário"}. Ele perderá o próximo turno.`;
            }
          }
          if (
            card.kind === "steal" &&
            target &&
            !target.eliminated &&
            !reflected
          ) {
            const amount = Math.min(2, target.coins);
            target.coins -= amount;
            me.coins += amount;
          }
          if (card.kind === "shield") me.shields += 1;
          if (card.kind === "secondChance")
            me.secondChances = (me.secondChances ?? 0) + 1;
          if (card.kind === "heal") {
            if (me.hearts >= 3) return;
            me.hearts = Math.min(3, me.hearts + 1);
          }
          if (card.kind === "double") me.doubleNext = true;
          if (card.kind === "reflect")
            me.reflectCharges = (me.reflectCharges ?? 0) + 1;
          if (card.kind === "investigate" && target && !target.eliminated) {
            // A investigação consulta apenas a mão escolhida e mostra um resumo privado ao usuário.
            current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "Um jogador"} investigou ${lobby?.players?.[selectedAbilityTarget]?.name ?? "um adversário"}.`;
          }
          if (
            card.kind === "swap" &&
            target &&
            target.shields > 0 &&
            !reflected
          ) {
            target.shields -= 1;
            swapBlockedByShield = true;
          }
          if (
            card.kind === "discard" &&
            target &&
            !target.eliminated &&
            !reflected
          ) {
            current.pendingDiscard = {
              id: crypto.randomUUID(),
              fromUid: user.uid,
              targetUid: selectedAbilityTarget,
            };
          }
          current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "Um jogador"} usou a habilidade: ${card.title}.`;
          current.updatedAt = Date.now();
          return current;
        },
      );
      if (!result.committed)
        throw new Error("A habilidade não pôde ser usada neste momento.");
      const nextHand = {
        ...hand,
        abilities: hand.abilities.filter((item) => item.id !== card.id),
      };
      if (card.kind === "gift") {
        const giftCard = [
          ...hand.questions,
          ...hand.help,
          ...hand.abilities,
        ].find((item) => item.id === selectedGiftCardId);
        if (!giftCard)
          throw new Error("A carta escolhida não está mais na sua mão.");
        const updatedHand: Hand = {
          ...hand,
          questions: hand.questions.filter(
            (item) => item.id !== selectedGiftCardId,
          ),
          help: hand.help.filter((item) => item.id !== selectedGiftCardId),
          abilities: hand.abilities.filter(
            (item) => item.id !== selectedGiftCardId,
          ),
        };
        await Promise.all([
          set(ref(database, uidPath(code, user.uid)), updatedHand),
          set(ref(database, `giftOffers/${code}/${selectedAbilityTarget}`), {
            id: crypto.randomUUID(),
            fromUid: user.uid,
            card: giftCard,
            createdAt: Date.now(),
          } satisfies GiftOffer),
        ]);
        await checkAutomaticWinner(user.uid, updatedHand);
        setSelectedGiftCardId("");
        setNotice(
          `Você presenteou ${lobby?.players?.[selectedAbilityTarget]?.name ?? "o jogador"} com uma carta!`,
        );
      } else {
        await set(ref(database, uidPath(code, user.uid)), nextHand);
        await checkAutomaticWinner(user.uid, nextHand);
      }
      if (card.kind === "investigate") {
        try {
          const targetHandSnapshot = await get(
            ref(database, uidPath(code, selectedAbilityTarget)),
          );
          const targetHand = targetHandSnapshot.exists()
            ? normalizeHand(targetHandSnapshot.val())
            : emptyHand();
          const allCards = [
            ...targetHand.questions,
            ...targetHand.help,
            ...targetHand.abilities,
          ];
          const chosen = allCards.length
            ? allCards[Math.floor(Math.random() * allCards.length)]
            : null;
          setNotice(
            chosen
              ? `Investigação: a carta revelada foi “${"question" in chosen ? chosen.question : chosen.title}”.`
              : "Investigação: o adversário não possui cartas na mão.",
          );
        } catch {
          setNotice(
            "Investigação usada, mas as regras do Firebase não permitem visualizar a mão desse adversário.",
          );
        }
      }
      if (card.kind === "swap" && !swapBlockedByShield) {
        const swapId = crypto.randomUUID();
        await set(
          ref(database, `swapOffers/${code}/${selectedAbilityTarget}`),
          {
            stage: "request",
            fromUid: user.uid,
            swapId,
            hand: nextHand,
            createdAt: Date.now(),
          } satisfies SwapOffer,
        );
      }
      setSelectedAbilityTarget("");
      if (card.kind !== "investigate" && card.kind !== "gift")
        setNotice(
          card.kind === "swap" && swapBlockedByShield
            ? "A proteção do adversário impediu a troca de mãos."
            : `Habilidade usada: ${card.title}.`,
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao usar habilidade.");
    } finally {
      setBusy(false);
    }
  }

  async function buyItem(
    kind: "help" | "answer" | "ability" | "block" | "heart" | "shield",
  ) {
    const canShopNow =
      !!user &&
      game?.status === "playing" &&
      !!myPlayer &&
      !myPlayer.eliminated &&
      !(game.pendingChallenge?.targetUid === user.uid);
    if (!user || !database || !game || !myPlayer || !canShopNow || busy) return;
    const price =
      kind === "help"
        ? HELP_PRICE
        : kind === "answer"
          ? ANSWER_PRICE
          : kind === "ability"
            ? ABILITY_PRICE
            : kind === "block"
              ? BLOCK_PRICE
              : kind === "heart"
                ? HEART_PRICE
                : SHIELD_PRICE;
    if (myPlayer.coins < price) {
      setError("Você não tem moedas suficientes.");
      return;
    }
    if (
      kind === "heart" &&
      (myPlayer.hearts >= 3 || myPlayer.heartsBought >= 2)
    ) {
      setError("Limite de compra de corações atingido.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await runTransaction(
        ref(database, `games/${code}`),
        (current: GameData | null) => {
          const player = current?.players?.[user.uid];
          if (
            !current ||
            current.status !== "playing" ||
            !player ||
            player.eliminated ||
            current.pendingChallenge?.targetUid === user.uid ||
            player.coins < price
          )
            return;
          if (
            kind === "heart" &&
            (player.hearts >= 3 || player.heartsBought >= 2)
          )
            return;
          player.coins -= price;
          if (kind === "heart") {
            player.hearts += 1;
            player.heartsBought += 1;
          }
          if (kind === "shield") player.shields += 1;
          current.lastEvent = `${lobby?.players?.[user.uid]?.name ?? "Um jogador"} comprou ${kind === "help" ? "uma ajuda" : kind === "answer" ? "Saber a resposta" : kind === "ability" ? "uma habilidade" : kind === "block" ? "Bloquear outro jogador" : kind === "heart" ? "um coração" : "um escudo"}.`;
          current.updatedAt = Date.now();
          return current;
        },
      );
      if (!result.committed)
        throw new Error(
          "Compra não realizada. Confira seu saldo ou se você está respondendo a um desafio.",
        );
      if (
        kind === "help" ||
        kind === "answer" ||
        kind === "ability" ||
        kind === "block"
      ) {
        const latest = await get(ref(database, uidPath(code, user.uid)));
        const currentHand = latest.exists()
          ? (latest.val() as Hand)
          : emptyHand();
        if (kind === "help")
          currentHand.help = [...(currentHand.help ?? []), makeHelpCard()];
        if (kind === "answer")
          currentHand.answerHints = (currentHand.answerHints ?? 0) + 1;
        if (kind === "ability")
          currentHand.abilities = [
            ...(currentHand.abilities ?? []),
            makeAbilityCard(),
          ];
        if (kind === "block")
          currentHand.abilities = [
            ...(currentHand.abilities ?? []),
            {
              id: crypto.randomUUID(),
              title: "Bloquear jogador",
              description: "O jogador escolhido perde o próximo turno.",
              kind: "block",
            },
          ];
        await set(ref(database, uidPath(code, user.uid)), currentHand);
      }
      setNotice("Compra realizada com sucesso.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro na compra.");
    } finally {
      setBusy(false);
    }
  }

  if (!isFirebaseConfigured || !database || !auth)
    return (
      <main className="min-h-screen bg-[#080d19] px-4 py-5 text-white sm:p-8">
        Firebase não configurado.
      </main>
    );
  if (!user || !lobby)
    return (
      <main className="min-h-screen bg-[#080d19] px-4 py-5 text-center text-white sm:p-8">
        Conectando à partida {code}...
      </main>
    );
  // A lista do lobby pode ficar temporariamente desatualizada durante a partida.
  // O cadastro em games/{code}/players também confirma que o usuário pertence à sala.
  // Só bloqueia quando os dados do jogo já chegaram e nenhum dos dois registros existe.
  if (game && !lobby.players?.[user.uid] && !game.players?.[user.uid])
    return (
      <main className="min-h-screen bg-[#080d19] px-4 py-5 text-white sm:p-8">
        <section className="mx-auto w-full max-w-xl rounded-3xl border border-white/10 p-5 text-center sm:p-8">
          <h1 className="text-2xl font-black">Acesso não autorizado</h1>
          <p className="mt-3 text-slate-300">
            Você não está cadastrado nesta sala.
          </p>
          <button
            onClick={() => setLocation("/lobby")}
            className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-bold"
          >
            Voltar ao lobby
          </button>
        </section>
      </main>
    );
  if (!game)
    return (
      <main className="min-h-screen bg-[#080d19] px-4 py-10 text-white">
        <section className="mx-auto w-full max-w-xl rounded-3xl border border-white/10 bg-white/[.05] p-5 text-center sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-violet-300">
            Sala {code}
          </p>
          <h1 className="mt-3 text-2xl font-black sm:text-3xl">
            Preparar batalha
          </h1>
          <p className="mt-3 text-slate-300">
            {isHost
              ? "Todos chegaram à mesa. Distribua 6 cartas de perguntas para cada jogador e inicie a partida."
              : "Aguardando o anfitrião distribuir as cartas e iniciar a partida."}
          </p>
          {isHost && (
            <button
              disabled={busy}
              onClick={initializeGame}
              className="mt-6 rounded-xl bg-violet-600 px-6 py-3 font-extrabold disabled:opacity-50"
            >
              {busy ? "Preparando..." : "Distribuir cartas e iniciar"}
            </button>
          )}
          <button
            onClick={() => setLocation(`/room/${code}`)}
            className="mt-4 block w-full text-sm text-slate-400"
          >
            Voltar à sala
          </button>
          {(notice || error) && (
            <div
              role={error ? "alert" : "status"}
              aria-live="assertive"
              className={`fixed right-4 top-5 z-[9999] w-[calc(100%-2rem)] max-w-sm rounded-2xl border p-4 text-left shadow-2xl backdrop-blur-xl sm:right-6 sm:top-6 ${
                error
                  ? "border-rose-400/40 bg-[#451b28]/95 text-rose-100"
                  : "border-emerald-400/40 bg-[#123d32]/95 text-emerald-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{error ? "⚠️" : "✅"}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-black">
                    {error ? "Atenção!" : "Tudo certo!"}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed">
                    {error || notice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setError("");
                  }}
                  className="rounded-lg px-2 py-1 text-lg opacity-70 hover:bg-white/10 hover:opacity-100"
                  aria-label="Fechar notificação"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    );

  const totalPlayersAtStart = Object.keys(game.players ?? {}).length;
  const eliminatedWhilePlaying = Boolean(
    game.status === "playing" &&
    myPlayer?.eliminated &&
    totalPlayersAtStart >= 3,
  );

  // Jogadores eliminados em partidas com 3 ou mais participantes podem optar por assistir.
  // A tela de espectador é somente leitura: não renderiza mão, loja ou controles de jogo.
  if (eliminatedWhilePlaying && !spectatorMode) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d19] px-4 py-10 text-white">
        <section className="w-full max-w-xl rounded-3xl border border-violet-300/30 bg-gradient-to-br from-violet-900/40 via-slate-900 to-[#080d19] p-5 text-center sm:p-8 shadow-[0_18px_0_rgba(0,0,0,.3),0_28px_55px_rgba(0,0,0,.45)]">
          <div className="text-6xl">👁️</div>
          <p className="mt-5 text-xs font-black uppercase tracking-[.3em] text-violet-300">
            Modo espectador disponível
          </p>
          <h1 className="mt-3 text-2xl font-black sm:text-3xl">
            Você foi eliminado
          </h1>
          <p className="mt-3 leading-7 text-slate-300">
            Você pode sair da partida ou continuar acompanhando os colegas. No
            modo espectador, será possível ver os turnos, os desafios e os
            resultados, mas sem jogar, comprar itens ou usar habilidades.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSpectatorMode(true)}
              className="rounded-xl bg-violet-600 px-5 py-4 font-black shadow-lg shadow-violet-950/40 transition hover:bg-violet-500"
            >
              👁️ Continuar assistindo
            </button>
            <button
              type="button"
              onClick={() => setLocation("/")}
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-4 font-bold text-slate-200 transition hover:bg-white/10"
            >
              Sair da partida
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (eliminatedWhilePlaying && spectatorMode) {
    return (
      <main className="min-h-screen bg-[#080d19] px-4 py-6 text-white sm:px-6 sm:py-8">
        <div className="mx-auto max-w-5xl">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.25em] text-violet-300">
                Sala {code} · Acompanhamento
              </p>
              <h1 className="mt-1 text-3xl font-black">👁️ Modo espectador</h1>
              <p className="mt-2 text-sm text-slate-400">
                Você está assistindo. Nenhuma ação sua será enviada à partida.
              </p>
            </div>
            <button
              onClick={() => setLocation("/")}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Sair
            </button>
          </header>

          <section className="mb-5 rounded-2xl border border-violet-300/20 bg-violet-500/10 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-200">
              Vez de jogar
            </p>
            <p className="mt-1 text-2xl font-black">{currentName}</p>
            {game.pendingChallenge && (
              <div className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-amber-100">
                <p className="font-bold">⚔️ Desafio em andamento</p>
                <p className="mt-1 text-sm">
                  {lobby.players[game.pendingChallenge.targetUid]?.name ??
                    "Um jogador"}{" "}
                  está respondendo ao desafio de{" "}
                  {lobby.players[game.pendingChallenge.challengerUid]?.name ??
                    "outro jogador"}
                  .
                </p>
                <p className="mt-2 text-sm font-black">
                  {challengeSecondsLeft}s restantes
                </p>
              </div>
            )}
          </section>

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {players.map((p) => (
              <article
                key={p.uid}
                className={`rounded-2xl border p-4 shadow-lg ${p.uid === game.currentTurnUid ? "border-violet-300/70 bg-violet-500/15 ring-1 ring-violet-200/20" : "border-white/10 bg-slate-900/80"} ${p.eliminated ? "opacity-50" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold">
                    {p.name}
                    {p.uid === user.uid ? " (você)" : ""}
                  </p>
                  {p.uid === game.currentTurnUid && (
                    <span className="text-xs font-black text-violet-300">
                      JOGANDO
                    </span>
                  )}
                </div>
                <p className="mt-3 text-lg font-black">
                  {p.hearts} ❤️ <span className="ml-3">{p.coins} 🪙</span>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {p.eliminated ? "Eliminado" : "Na partida"}
                </p>
              </article>
            ))}
          </section>

          <section className="mt-5 rounded-2xl border border-white/10 bg-white/[.04] p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Último acontecimento
            </p>
            <p className="mt-2 text-lg font-bold">
              {game.lastEvent || "A partida está em andamento."}
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Sentido dos turnos:{" "}
              {game.direction === 1 ? "Horário" : "Anti-horário"}
            </p>
          </section>
        </div>
      </main>
    );
  }

  if (game.status === "finished") {
    const myFinalPlayer = user ? game.players?.[user.uid] : null;
    const iWasEliminated = Boolean(
      user && (game.eliminatedUid === user.uid || myFinalPlayer?.eliminated),
    );
    const finalTitle = iWasEliminated
      ? "Você foi eliminado!"
      : game.winnerUid === user?.uid
        ? "Você venceu!"
        : `${winnerName || "Um jogador"} venceu!`;
    const finalReason = iWasEliminated
      ? "Você foi eliminado porque perdeu todos os corações."
      : game.endReason || "A partida chegou ao fim.";
    return (
      <main className="min-h-screen bg-[#080d19] px-4 py-8 text-white sm:py-12">
        <section className="mx-auto w-full max-w-2xl rounded-3xl border border-amber-300/20 bg-white/[.05] p-5 text-center sm:p-10">
          <div className="text-6xl">{iWasEliminated ? "💔" : "🏆"}</div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[.3em] text-amber-300">
            Fim de jogo
          </p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{finalTitle}</h1>
          <p className="mt-3 text-slate-300">{finalReason}</p>
          <button
            onClick={() => setLocation("/")}
            className="mt-7 rounded-xl bg-violet-600 px-6 py-3 font-bold"
          >
            Voltar ao início
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="game-responsive min-h-screen min-w-0 overflow-x-hidden bg-[#080d19] px-3 py-5 text-white sm:px-6 sm:py-8">
      <style>{`
        .game-responsive, .game-responsive * { box-sizing: border-box; }
        .game-responsive { width: 100%; max-width: 100vw; }
        .game-responsive button, .game-responsive select { touch-action: manipulation; }
        .game-responsive button { -webkit-tap-highlight-color: transparent; }
        .game-responsive .arena-board { width: min(100%, 680px); }
        .game-responsive .arena-seat { width: clamp(66px, 19%, 124px); }
        .game-responsive .arena-seat-card { min-width: 0; overflow-wrap: anywhere; }
        .game-responsive .question-card { min-width: 0; }
        .game-responsive .challenge-dialog, .game-responsive .shop-modal, .game-responsive .target-modal { overscroll-behavior: contain; }
        @media (max-width: 640px) {
          .game-responsive { padding-left: max(10px, env(safe-area-inset-left)); padding-right: max(10px, env(safe-area-inset-right)); padding-top: max(12px, env(safe-area-inset-top)); padding-bottom: max(18px, env(safe-area-inset-bottom)); }
          .game-responsive .arena-board { width: min(100%, 520px); }
          .game-responsive .arena-seat { width: clamp(64px, 19%, 96px); }
          .game-responsive .arena-seat-card { padding: 5px 4px; border-radius: 10px; border-width: 1px; }
          .game-responsive .arena-seat-card .seat-name { font-size: clamp(8px, 2.5vw, 11px); line-height: 1.15; }
          .game-responsive .arena-seat-card .seat-meta { font-size: clamp(7px, 2vw, 9px); line-height: 1.15; }
          .game-responsive .question-card { min-height: 205px; padding: 12px; }
          .game-responsive .challenge-dialog { max-height: calc(100dvh - 16px); overflow-y: auto; padding: 14px; border-radius: 20px; }
          .game-responsive .shop-modal, .game-responsive .target-modal { max-height: calc(100dvh - 20px); overflow-y: auto; padding: 14px; border-radius: 20px; }
          .game-responsive .modal-overlay { align-items: flex-start; overflow-y: auto; padding: 10px; }
          .game-responsive .challenge-dialog h2 { font-size: clamp(19px, 5vw, 25px); line-height: 1.2; }
          .game-responsive .challenge-dialog .answer-option { min-height: 48px; padding: 12px; font-size: 14px; line-height: 1.4; overflow-wrap: anywhere; }
          .game-responsive button, .game-responsive select { max-width: 100%; }
          .game-responsive .shop-heading { align-items: flex-start; flex-wrap: wrap; }
        }
        @media (max-width: 380px) {
          .game-responsive .arena-seat { width: 62px; }
          .game-responsive .arena-seat-card { padding: 4px 3px; }
          .game-responsive .arena-center-title { font-size: 9px; letter-spacing: .08em; }
          .game-responsive .arena-center-room { font-size: 8px; }
        }
        /* Ajustes gerais: telas pequenas, tablets, notebooks e monitores largos. */
        .game-responsive { min-width: 0; overflow-x: clip; }
        .game-responsive > div, .game-responsive section, .game-responsive header,
        .game-responsive article, .game-responsive aside { min-width: 0; }
        .game-responsive img, .game-responsive video, .game-responsive canvas, .game-responsive svg { max-width: 100%; }
        .game-responsive h1, .game-responsive h2, .game-responsive h3,
        .game-responsive p, .game-responsive span, .game-responsive label,
        .game-responsive button { overflow-wrap: anywhere; }
        .game-responsive input, .game-responsive textarea, .game-responsive select { min-width: 0; max-width: 100%; }
        .game-responsive button { min-height: 40px; white-space: normal; }
        .game-responsive .modal-overlay { box-sizing: border-box; }
        .game-responsive .arena-board { max-width: 100%; margin-inline: auto; }
        .game-responsive .arena-seat-card { max-width: 100%; }
        .game-responsive .question-card, .game-responsive .challenge-dialog,
        .game-responsive .shop-modal, .game-responsive .target-modal { width: 100%; max-width: 100%; }
        .game-responsive [class*="grid-cols-"] { min-width: 0; }
        @media (min-width: 641px) and (max-width: 1024px) {
          .game-responsive { padding-left: 18px; padding-right: 18px; }
          .game-responsive .arena-board { width: min(100%, 600px); }
          .game-responsive .question-card { min-height: 220px; }
        }
        @media (max-width: 640px) {
          .game-responsive .mx-auto.max-w-7xl { width: 100%; }
          .game-responsive header { gap: 10px; }
          .game-responsive header h1 { font-size: clamp(20px, 6vw, 28px); line-height: 1.15; }
          .game-responsive section { border-radius: 18px; }
          .game-responsive section > .flex { min-width: 0; }
          .game-responsive .arena-board { width: 100%; max-width: 500px; }
          .game-responsive .arena-seat { max-width: 22%; }
          .game-responsive .arena-seat-card { word-break: break-word; }
          .game-responsive .question-card { width: 100%; min-height: 0; }
          .game-responsive .modal-overlay { justify-content: center; align-items: flex-start; min-height: 100dvh; }
          .game-responsive .challenge-dialog, .game-responsive .shop-modal,
          .game-responsive .target-modal { margin-block: auto; }
          .game-responsive .challenge-dialog button, .game-responsive .shop-modal button,
          .game-responsive .target-modal button { min-height: 44px; }
          .game-responsive .shop-heading { gap: 8px; }
        }
        @media (max-width: 480px) {
          .game-responsive { padding-inline: max(8px, env(safe-area-inset-left)) max(8px, env(safe-area-inset-right)); }
          .game-responsive .arena-seat { width: 58px; }
          .game-responsive .arena-seat-card { padding: 4px 3px; }
          .game-responsive .arena-center-title { font-size: 8px; }
          .game-responsive .arena-center-room { font-size: 7px; }
          .game-responsive .question-card { padding: 10px; }
          .game-responsive .challenge-dialog, .game-responsive .shop-modal,
          .game-responsive .target-modal { padding: 12px; border-radius: 16px; }
          .game-responsive .challenge-dialog .answer-option { min-height: 46px; font-size: 13px; }
          .game-responsive button { max-width: 100%; }
        }
        @media (max-width: 350px) {
          .game-responsive .arena-seat { width: 52px; }
          .game-responsive .arena-seat-card .seat-name { font-size: 8px; }
          .game-responsive .arena-seat-card .seat-meta { font-size: 7px; }
        }
        @media (max-height: 620px) and (min-width: 641px) {
          .game-responsive .modal-overlay { align-items: flex-start; overflow-y: auto; }
          .game-responsive .challenge-dialog, .game-responsive .shop-modal,
          .game-responsive .target-modal { max-height: calc(100dvh - 20px); overflow-y: auto; }
        }
      `}</style>
      {(notice || error) && (
        <div
          key={`${error ? "error" : "success"}-${error || notice}`}
          role={error ? "alert" : "status"}
          aria-live="assertive"
          className={`fixed right-4 top-5 z-[9999] w-[calc(100%-2rem)] max-w-sm rounded-2xl border p-4 shadow-2xl backdrop-blur-xl sm:right-6 sm:top-6 ${
            error
              ? "border-rose-400/40 bg-[#451b28]/95 text-rose-100"
              : "border-emerald-400/40 bg-[#123d32]/95 text-emerald-100"
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">{error ? "⚠️" : "✅"}</span>
            <div className="min-w-0 flex-1">
              <p className="font-black">{error ? "Atenção!" : "Tudo certo!"}</p>
              <p className="mt-1 text-sm leading-relaxed">{error || notice}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNotice("");
                setError("");
              }}
              className="rounded-lg px-2 py-1 text-lg opacity-70 hover:bg-white/10 hover:opacity-100"
              aria-label="Fechar notificação"
            >
              ×
            </button>
          </div>
        </div>
      )}
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.25em] text-violet-300">
              Batalha de cartas · Sala {code}
            </p>
            <h1 className="mt-1 text-2xl font-black sm:text-3xl">
              Mesa de batalha
            </h1>
          </div>
          <button
            onClick={() => setLocation("/")}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300"
          >
            Sair
          </button>
        </header>
        <section className="mb-5 rounded-2xl border border-violet-300/20 bg-violet-500/10 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-violet-200">
                Vez de jogar
              </p>
              <p className="mt-1 text-xl font-black">{currentName}</p>
            </div>
            <div className="flex gap-3">
              <div className="rounded-xl bg-black/20 px-4 py-2">
                <span className="text-xs text-slate-400">Sua vida</span>
                <p className="font-black">{myPlayer?.hearts ?? 0} ❤️</p>
              </div>
              <div className="rounded-xl bg-black/20 px-4 py-2">
                <span className="text-xs text-slate-400">Suas moedas</span>
                <p className="font-black">{myPlayer?.coins ?? 0} 🪙</p>
              </div>
            </div>
          </div>
          {game.pendingChallenge && (
            <p className="mt-3 text-sm text-amber-200">
              {challengeTargetName} está respondendo ao desafio de{" "}
              {lobby.players[game.pendingChallenge.challengerUid]?.name ??
                "um jogador"}
              .
            </p>
          )}
        </section>
        <section className="mb-6 rounded-3xl border border-emerald-300/20 bg-gradient-to-br from-[#0b302c] via-[#102b2b] to-[#08151f] p-3 shadow-[0_16px_45px_rgba(0,0,0,.4)] sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2">
            <div>
              <p className="text-xs font-black uppercase tracking-[.22em] text-emerald-200">
                Arena multiplayer
              </p>
              <h2 className="text-lg font-black text-white sm:text-xl">
                Mesa e posições dos jogadores
              </h2>
            </div>
            <span className="rounded-full border border-emerald-200/20 bg-black/20 px-3 py-1 text-xs font-bold text-emerald-100">
              {players.length} jogadores
            </span>
          </div>
          <div className="arena-board relative mx-auto aspect-square w-full max-w-[680px] overflow-hidden rounded-full border border-emerald-200/10 bg-[radial-gradient(circle_at_center,#1b6154_0%,#10483f_43%,#092b2b_70%,#071b24_100%)] shadow-[inset_0_0_55px_rgba(0,0,0,.55)]">
            <div className="absolute inset-[15%] rounded-full border-[10px] border-amber-200/10 bg-[radial-gradient(ellipse_at_center,#285b50_0%,#16483f_65%,#0c302e_100%)] shadow-[0_12px_30px_rgba(0,0,0,.4),inset_0_0_25px_rgba(0,0,0,.35)] sm:inset-[19%]">
              <div className="absolute inset-3 rounded-full border border-amber-100/15" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl drop-shadow-lg sm:text-5xl">🃏</span>
                <strong className="mt-1 text-xs font-black uppercase tracking-[.2em] text-amber-100 sm:text-base">
                  Batalha de cartas
                </strong>
                <span className="mt-1 text-[10px] text-emerald-100/70 sm:text-xs">
                  Sala {code}
                </span>
                <span className="mt-2 rounded-full border border-amber-100/20 bg-black/20 px-3 py-1 text-[10px] font-bold text-amber-100 sm:text-xs">
                  Vez: {currentName}
                </span>
              </div>
            </div>
            {players.map((p, index) => {
              const angle =
                (index / Math.max(players.length, 1)) * Math.PI * 2 -
                Math.PI / 2;
              const radius = 39;
              const left = 50 + Math.cos(angle) * radius;
              const top = 50 + Math.sin(angle) * radius;
              const isCurrent = p.uid === game.currentTurnUid;
              return (
                <div
                  key={p.uid}
                  className="arena-seat absolute z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  <div
                    className={`arena-seat-card rounded-xl border-2 p-2 text-center shadow-[0_7px_0_rgba(0,0,0,.35),0_12px_22px_rgba(0,0,0,.3)] backdrop-blur-sm transition sm:rounded-2xl sm:p-3 ${isCurrent ? "scale-105 border-amber-300 bg-gradient-to-br from-violet-600 to-indigo-950 ring-2 ring-amber-200/40" : "border-white/20 bg-slate-950/90"} ${p.eliminated ? "opacity-40 grayscale" : ""}`}
                  >
                    <div className="mb-1 flex items-center justify-center gap-1 text-[9px] font-black uppercase tracking-wider text-amber-200 sm:text-[10px]">
                      🪑 Lugar {index + 1}
                    </div>
                    <p className="seat-name truncate text-[11px] font-black text-white sm:text-sm">
                      {p.name}
                      {p.uid === user.uid ? " (você)" : ""}
                    </p>
                    {isCurrent && (
                      <span className="mt-1 inline-block rounded-full bg-amber-300 px-2 py-0.5 text-[8px] font-black text-slate-950 sm:text-[9px]">
                        JOGANDO
                      </span>
                    )}
                    <p className="seat-meta mt-1 text-[10px] font-bold text-white sm:text-xs">
                      {p.hearts} ❤️ · {p.coins} 🪙
                    </p>
                    <p className="text-[8px] text-slate-300 sm:text-[9px]">
                      {p.eliminated ? "Eliminado" : "Na partida"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[10px] text-emerald-100/60 sm:text-xs">
            Os lugares são distribuídos em círculo; o destaque indica quem está
            jogando.
          </p>
        </section>
        {privateChallenge && privateChallenge.targetUid === user.uid ? (
          <section className="modal-overlay fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-slate-950/90 p-3 backdrop-blur-md sm:p-6">
            <div className="challenge-dialog my-auto w-full max-w-3xl rounded-3xl border-2 border-amber-300/60 bg-gradient-to-br from-amber-400/20 via-orange-500/10 to-slate-950 p-5 shadow-[0_18px_0_rgba(120,53,15,.35),0_28px_55px_rgba(0,0,0,.5)] ring-1 ring-amber-100/20 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-200">
                    Você foi desafiado
                  </p>
                  <h2 className="mt-1 text-2xl font-black">
                    Responda corretamente!
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-black/30 px-3 py-1 text-xs text-amber-100">
                    {privateChallenge.question.difficulty}
                  </span>
                  <span
                    className={`rounded-xl border-2 px-4 py-2 text-lg font-black tabular-nums shadow-lg ${challengeSecondsLeft <= 10 ? "border-red-300 bg-red-600 text-white animate-pulse" : "border-amber-200 bg-amber-300 text-slate-950"}`}
                  >
                    {challengeSecondsLeft}s
                  </span>
                </div>
              </div>
              <p className="mt-5 text-lg font-bold">
                {privateChallenge.question.question}
              </p>
              {privateChallenge.helpUsed && (
                <p className="mt-2 text-sm text-emerald-300">
                  Ajuda utilizada:{" "}
                  {privateChallenge.hiddenOptions?.length === 2
                    ? "duas alternativas incorretas foram removidas."
                    : "uma alternativa incorreta foi removida."}
                </p>
              )}
              <div className="mt-4 grid gap-3">
                {privateChallenge.question.options.map((option, index) =>
                  privateChallenge.hiddenOptions?.includes(index) ? null : (
                    <button
                      key={index}
                      type="button"
                      disabled={answeringChallenge}
                      onClick={() => setSelectedAnswer(index)}
                      aria-pressed={selectedAnswer === index}
                      className={`answer-option rounded-xl border-2 p-4 text-left font-semibold shadow-[0_5px_0_rgba(0,0,0,.35),0_9px_16px_rgba(0,0,0,.25)] transition duration-150 hover:-translate-y-0.5 active:translate-y-1 active:shadow-none disabled:opacity-50 ${selectedAnswer === index ? "border-violet-300 bg-gradient-to-br from-violet-500/40 to-indigo-950 ring-2 ring-violet-300/50" : "border-white/15 bg-gradient-to-br from-slate-800 to-slate-950 hover:border-violet-300/60"}`}
                    >
                      <span className="mr-3 text-violet-300">
                        {String.fromCharCode(65 + index)}.
                      </span>
                      {option}
                    </button>
                  ),
                )}
              </div>
              {((hand.answerHints ?? 0) > 0 || answerRevealed) && (
                <div className="mt-4 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-amber-100">
                      Saber a resposta · {hand.answerHints} disponível(is)
                    </span>
                    <button
                      type="button"
                      disabled={busy || answeringChallenge || answerRevealed}
                      onClick={() => void useAnswerHint()}
                      className="rounded-xl bg-amber-300 px-4 py-2 text-sm font-black text-slate-950 disabled:opacity-40"
                    >
                      {answerRevealed ? "Explicação exibida" : "Ver explicação"}
                    </button>
                  </div>
                  {answerRevealed && (
                    <div className="mt-3 rounded-xl border border-emerald-300/30 bg-emerald-400/10 p-3 text-left">
                      <p className="text-sm font-black text-emerald-200">
                        Explicação
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-emerald-50">
                        {privateChallenge.question.explanation?.trim() ||
                          "A explicação desta questão ainda não foi cadastrada. Adicione o campo explanation à pergunta correspondente em shared/questions.ts."}
                      </p>
                    </div>
                  )}
                </div>
              )}
              <button
                type="button"
                disabled={selectedAnswer === null || answeringChallenge}
                onClick={() => {
                  if (selectedAnswer !== null)
                    void answerQuestion(selectedAnswer);
                }}
                className="mt-5 w-full rounded-xl bg-amber-400 px-5 py-4 text-base font-black text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {answeringChallenge
                  ? "Enviando resposta..."
                  : "Enviar resposta"}
              </button>
              {selectedAnswer === null && !answeringChallenge && (
                <p className="mt-2 text-center text-sm text-slate-300">
                  Selecione uma alternativa e depois clique em Enviar resposta.
                </p>
              )}
              {answeringChallenge && (
                <p className="mt-3 text-sm font-semibold text-amber-200">
                  Registrando sua resposta...
                </p>
              )}
              {!privateChallenge.helpUsed && hand.help.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-bold text-emerald-200">
                    Cartas de ajuda disponíveis
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hand.help.map((card) => (
                      <button
                        key={card.id}
                        disabled={busy}
                        onClick={() => useHelp(card)}
                        className="min-h-[92px] min-w-[150px] rounded-2xl border-2 border-emerald-200/50 bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 px-4 py-4 text-left text-sm font-black text-emerald-100 shadow-xl shadow-black/30 transition hover:-translate-y-1 hover:border-emerald-100"
                      >
                        ✨ {card.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        ) : null}
        {game.pendingChallenge && !privateChallenge && (
          <section className="mb-6 rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-5 text-amber-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                Aguardando {challengeTargetName} responder ao desafio...
              </span>
              <strong className="rounded-lg bg-amber-300 px-3 py-2 text-slate-950 shadow-lg">
                {challengeSecondsLeft}s restantes
              </strong>
            </div>
          </section>
        )}
        <section className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
          <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-slate-800/80 via-slate-900 to-[#080d1b] p-5 shadow-[0_10px_0_rgba(0,0,0,.3),0_22px_40px_rgba(0,0,0,.25)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-300">
                  Sua mão particular
                </p>
                <h2 className="mt-1 text-xl font-black">
                  Cartas de pergunta ({hand.questions.length})
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Somente você vê estas cartas
              </span>
            </div>
            {hand.questions.length === 0 ? (
              <p className="mt-5 rounded-xl bg-black/20 p-4 text-sm text-slate-400">
                Você está sem cartas de desafio. Use a loja quando chegar sua
                vez.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {hand.questions.map((card) => (
                  <div
                    key={card.id}
                    className={`question-card group relative isolate min-h-[205px] sm:min-h-[270px] overflow-hidden rounded-[1.35rem] border-2 p-4 shadow-xl transition duration-200 hover:-translate-y-1 hover:shadow-2xl ${selectedQuestion === card.id ? "border-amber-300 bg-gradient-to-br from-violet-900 via-indigo-950 to-slate-950 ring-2 ring-amber-300/40 shadow-amber-950/40" : "border-violet-300/40 bg-gradient-to-br from-[#28205a] via-[#151d3b] to-[#090f20] shadow-black/40 hover:border-violet-200/80"}`}
                  >
                    <div className="pointer-events-none absolute inset-[5px] rounded-[1rem] border border-white/10" />
                    <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full border-[12px] border-white/[.04]" />
                    <div className="relative flex items-start justify-between gap-2">
                      <div className="rounded-lg border border-violet-200/30 bg-black/25 px-2.5 py-1.5">
                        <span className="text-[10px] font-black uppercase tracking-[.18em] text-violet-200">
                          NutriGame
                        </span>
                      </div>
                      <span className="rounded-full border border-amber-200/40 bg-amber-300/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-200">
                        {card.difficulty}
                      </span>
                    </div>
                    <div className="relative mt-4 flex items-center gap-2 text-amber-200">
                      <span className="text-2xl drop-shadow">✦</span>
                      <span className="text-[10px] font-black uppercase tracking-[.22em]">
                        Carta de desafio
                      </span>
                    </div>
                    <p className="relative mt-3 min-h-[92px] rounded-xl border border-white/10 bg-black/20 p-3 text-sm font-bold leading-6 text-white shadow-inner">
                      {card.question}
                    </p>
                    <div className="relative mt-4 flex items-center justify-between gap-2">
                      <span className="text-xs font-black tracking-widest text-violet-200/70">
                        ◆ NUTRIGAME ◆
                      </span>
                      <span className="text-2xl text-amber-200 drop-shadow">
                        🃏
                      </span>
                    </div>
                    <button
                      disabled={!isMyTurn || busy || !!privateChallenge}
                      onClick={() =>
                        setSelectedQuestion(
                          selectedQuestion === card.id ? null : card.id,
                        )
                      }
                      className="relative mt-4 w-full rounded-xl border border-amber-200/30 bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2.5 text-sm font-black text-white shadow-lg shadow-black/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      {selectedQuestion === card.id
                        ? "Cancelar seleção"
                        : "Usar para desafiar"}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {selectedQuestion && isMyTurn && (
              <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
                <div className="target-modal w-full max-w-md rounded-3xl border border-violet-300/40 bg-[#111a2d] p-6 shadow-2xl shadow-black/60">
                  <p className="text-xs font-black uppercase tracking-[.2em] text-violet-300">
                    Novo desafio
                  </p>
                  <h2 className="mt-2 text-xl font-black">
                    Escolha quem vai responder:
                  </h2>
                  <div className="mt-4 grid gap-2">
                    {opponents.map((p) => (
                      <button
                        key={p.uid}
                        onClick={() => setSelectedTarget(p.uid)}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-bold ${selectedTarget === p.uid ? "border-violet-300 bg-violet-500/30" : "border-white/10 bg-black/20"}`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                  <button
                    disabled={!selectedTarget || busy}
                    onClick={() => {
                      const card = hand.questions.find(
                        (q) => q.id === selectedQuestion,
                      );
                      if (card) void playQuestion(card);
                    }}
                    className="mt-5 w-full rounded-xl bg-amber-500 px-4 py-3 font-black text-slate-950 disabled:opacity-40"
                  >
                    Lançar desafio
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedQuestion(null);
                      setSelectedTarget("");
                    }}
                    className="mt-2 w-full rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-300"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold">
                  Habilidades ({hand.abilities.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Usadas no seu turno
                </span>
              </div>
              {hand.abilities.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                  Nenhuma habilidade na mão.
                </p>
              ) : (
                <>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {hand.abilities.map((card) => (
                      <button
                        key={card.id}
                        disabled={!isMyTurn || busy}
                        onClick={() => void playAbility(card)}
                        className="min-h-[150px] w-full max-w-[220px] rounded-2xl border-2 border-sky-200/40 bg-gradient-to-br from-sky-900 via-[#10243d] to-slate-950 p-4 text-left text-sm shadow-xl shadow-black/30 transition hover:-translate-y-1 hover:border-sky-100 disabled:opacity-35"
                      >
                        <strong className="block text-sky-200">
                          {card.title}
                        </strong>
                        <span className="text-xs text-slate-400">
                          {card.description}
                        </span>
                      </button>
                    ))}
                  </div>
                  {hand.abilities.some((a) =>
                    [
                      "block",
                      "steal",
                      "swap",
                      "discard",
                      "investigate",
                      "gift",
                    ].includes(a.kind),
                  ) && (
                    <>
                      {hand.abilities.some((a) => a.kind === "gift") && (
                        <select
                          value={selectedGiftCardId}
                          onChange={(e) =>
                            setSelectedGiftCardId(e.target.value)
                          }
                          className="mt-3 w-full rounded-xl border border-emerald-300/30 bg-slate-950 p-3 text-sm text-emerald-100"
                        >
                          <option value="">
                            Escolha a carta que deseja presentear
                          </option>
                          {hand.questions.map((item) => (
                            <option key={item.id} value={item.id}>
                              Pergunta: {item.question.slice(0, 65)}
                            </option>
                          ))}
                          {hand.help.map((item) => (
                            <option key={item.id} value={item.id}>
                              Ajuda: {item.title}
                            </option>
                          ))}
                          {hand.abilities
                            .filter(
                              (item) =>
                                item.id !==
                                hand.abilities.find((a) => a.kind === "gift")
                                  ?.id,
                            )
                            .map((item) => (
                              <option key={item.id} value={item.id}>
                                Habilidade: {item.title}
                              </option>
                            ))}
                        </select>
                      )}
                      <select
                        value={selectedAbilityTarget}
                        onChange={(e) =>
                          setSelectedAbilityTarget(e.target.value)
                        }
                        className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-sm"
                      >
                        <option value="">Escolha o alvo da habilidade</option>
                        {opponents.map((p) => (
                          <option key={p.uid} value={p.uid}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
          <aside className="space-y-5">
            {!shopOpen && (
              <div className="rounded-3xl border-2 border-amber-300/40 bg-gradient-to-br from-amber-400/15 via-violet-500/10 to-white/[.04] p-5 shadow-lg shadow-amber-950/20">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[.2em] text-amber-300">
                      Use suas moedas
                    </p>
                    <h2 className="mt-1 text-xl font-black text-white">
                      🛒 Loja
                    </h2>
                    <p className="mt-1 text-xs text-slate-300">
                      Cartas, habilidades e proteção. Compre mesmo fora do seu
                      turno!
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShopOpen(!shopOpen)}
                    aria-expanded={shopOpen}
                    className="rounded-xl border-2 border-amber-200/70 bg-amber-300 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-950/30 transition hover:scale-[1.03] hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-100"
                  >
                    {shopOpen ? "Fechar loja" : "ABRIR LOJA"}
                  </button>
                </div>
                {shopOpen && (
                  <div className="mt-4 space-y-2">
                    {[
                      {
                        kind: "help" as const,
                        title: "Ajuda",
                        price: HELP_PRICE,
                        desc: "Elimina aleatoriamente 1 ou 2 alternativas incorretas.",
                      },
                      {
                        kind: "answer" as const,
                        title: "Saber a resposta",
                        price: ANSWER_PRICE,
                        desc: "Mostra a explicação da questão durante um desafio.",
                      },
                      {
                        kind: "ability" as const,
                        title: "Habilidade aleatória",
                        price: ABILITY_PRICE,
                        desc: "Receba uma habilidade surpresa para usar no seu turno.",
                      },
                      {
                        kind: "block" as const,
                        title: "Bloquear outro jogador",
                        price: BLOCK_PRICE,
                        desc: "Escolha um adversário para perder o próximo turno.",
                      },
                      {
                        kind: "heart" as const,
                        title: "Comprar 1 coração",
                        price: HEART_PRICE,
                        desc: "Até 3 corações e 2 compras por partida.",
                      },
                      {
                        kind: "shield" as const,
                        title: "Escudo de proteção",
                        price: SHIELD_PRICE,
                        desc: "Protege contra um bloqueio.",
                      },
                    ].map((item) => (
                      <div
                        key={item.kind}
                        className="rounded-xl border border-white/10 bg-slate-950/50 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-sm">{item.title}</strong>
                          <span className="text-sm font-black text-amber-300">
                            {item.price} 🪙
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.desc}
                        </p>
                        <button
                          disabled={
                            game.status !== "playing" ||
                            !!myPlayer?.eliminated ||
                            game.pendingChallenge?.targetUid === user.uid ||
                            busy ||
                            (myPlayer?.coins ?? 0) < item.price
                          }
                          onClick={() => void buyItem(item.kind)}
                          className="mt-2 w-full rounded-lg bg-violet-600/80 py-2 text-xs font-extrabold disabled:opacity-30"
                        >
                          Comprar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4 rounded-xl bg-black/20 p-3 text-sm">
                  <p>
                    Ajuda na mão: <strong>{hand.help.length}</strong>
                  </p>
                  <p>
                    Escudos: <strong>{myPlayer?.shields ?? 0}</strong>
                  </p>
                </div>
              </div>
            )}
            {shopOpen && (
              <div
                className="fixed inset-0 z-[85] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                onClick={() => setShopOpen(false)}
              >
                <div
                  className="shop-modal w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border-2 border-amber-300/50 bg-[#111a2d] p-5 shadow-2xl shadow-black/60"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[.2em] text-amber-300">
                        Use suas moedas
                      </p>
                      <h2 className="mt-1 text-xl font-black text-white">
                        🛒 Loja
                      </h2>
                      <p className="mt-1 text-xs text-slate-300">
                        Cartas, habilidades e proteção. Compre mesmo fora do seu
                        turno!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShopOpen(false)}
                      className="rounded-xl border border-white/15 px-3 py-2 font-bold"
                    >
                      Fechar ✕
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[
                      {
                        kind: "help" as const,
                        title: "Ajuda",
                        price: HELP_PRICE,
                        desc: "Elimina aleatoriamente 1 ou 2 alternativas incorretas.",
                      },
                      {
                        kind: "answer" as const,
                        title: "Saber a resposta",
                        price: ANSWER_PRICE,
                        desc: "Mostra a explicação da questão durante um desafio.",
                      },
                      {
                        kind: "ability" as const,
                        title: "Habilidade aleatória",
                        price: ABILITY_PRICE,
                        desc: "Receba uma habilidade surpresa para usar no seu turno.",
                      },
                      {
                        kind: "block" as const,
                        title: "Bloquear outro jogador",
                        price: BLOCK_PRICE,
                        desc: "Escolha um adversário para perder o próximo turno.",
                      },
                      {
                        kind: "heart" as const,
                        title: "Comprar 1 coração",
                        price: HEART_PRICE,
                        desc: "Até 3 corações e 2 compras por partida.",
                      },
                      {
                        kind: "shield" as const,
                        title: "Escudo de proteção",
                        price: SHIELD_PRICE,
                        desc: "Protege contra um bloqueio.",
                      },
                    ].map((item) => (
                      <div
                        key={item.kind}
                        className="rounded-xl border border-white/10 bg-slate-950/50 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-sm">{item.title}</strong>
                          <span className="text-sm font-black text-amber-300">
                            {item.price} 🪙
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.desc}
                        </p>
                        <button
                          disabled={
                            game.status !== "playing" ||
                            !!myPlayer?.eliminated ||
                            game.pendingChallenge?.targetUid === user.uid ||
                            busy ||
                            (myPlayer?.coins ?? 0) < item.price
                          }
                          onClick={() => void buyItem(item.kind)}
                          className="mt-2 w-full rounded-lg bg-violet-600/80 py-2 text-xs font-extrabold disabled:opacity-30"
                        >
                          Comprar
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl bg-black/20 p-3 text-sm">
                    <p>
                      Ajuda na mão: <strong>{hand.help.length}</strong>
                    </p>
                    <p>
                      Ajuda Saber a resposta:{" "}
                      <strong>{hand.answerHints ?? 0}</strong>
                    </p>
                    <p>
                      Escudos: <strong>{myPlayer?.shields ?? 0}</strong>
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="rounded-3xl border border-white/10 bg-white/[.04] p-5">
              <h2 className="font-black">Sentido dos turnos</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {game.direction === 1 ? "Horário" : "Anti-horário"}
              </p>
            </div>
            <button
              disabled={!isMyTurn || busy}
              onClick={() => void endTurn()}
              className="w-full rounded-2xl border border-emerald-300/20 bg-emerald-500/15 px-4 py-4 font-black text-emerald-200 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Encerrar meu turno
            </button>
          </aside>
        </section>
      </div>
    </main>
  );
}
