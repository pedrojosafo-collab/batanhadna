export type Difficulty = "easy" | "medium" | "hard";
export type GameMode = "online" | "offline";

export interface Question {
  q: string;
  options: string[];
  correct: number;
  explanation?: string;
}

export interface QuestionSet {
  easy: Question[];
  medium: Question[];
  hard: Question[];
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  position: number;
  isReady: boolean;
  score: number;
  isCurrentTurn: boolean;
  /** Quantidade de turnos que o jogador ainda precisa perder por estar preso. */
  prisonTurnsRemaining?: number;
}

export interface AnswerResult {
  playerId: string;
  playerName: string;
  correct: boolean;
  diceValue: number;
  turnStartedAt?: number;
  resolvedAt: number;
}

export interface PrisonNotice {
  playerId: string;
  playerName: string;
  cell: number;
  createdAt: number;
}

export interface GameRoom {
  roomCode: string;
  hostId: string;
  /** Salas sem este campo são tratadas como online por compatibilidade. */
  mode?: GameMode;
  players: Record<string, Player>;
  gameStarted: boolean;
  currentPlayerIndex: number;
  boardSize: number;
  boardLevels?: Difficulty[];
  prisonCells?: number[];
  currentDiceValue?: number;
  questionResolved?: boolean | string;
  winnerId?: string | null;
  turnStartedAt?: number;
  turnStartPosition?: number;
  createdAt: number;
  currentQuestion?: Question | null;
  currentDifficulty?: Difficulty | null;
  /** Resultado oficial da resposta, sincronizado para todos os jogadores. */
  answerResult?: AnswerResult | null;
  /** Aviso exibido simultaneamente para todos os jogadores enquanto a vez está presa. */
  prisonNotice?: PrisonNotice | null;
  updatedAt?: number;
}

export interface GameState {
  roomCode: string;
  players: Record<string, Player>;
  gameStarted: boolean;
  currentPlayerIndex: number;
  currentQuestion: Question | null;
  currentDifficulty: Difficulty | null;
  gameEnded: boolean;
  winner: string | null;
  lastAction: string;
  updatedAt: number;
}

export interface CellData {
  index: number;
  difficulty: Difficulty;
  special?: "prison" | "boost" | "penalty";
}
