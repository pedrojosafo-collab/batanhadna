import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GameRoom, Player } from "types";

const firebaseState = vi.hoisted(() => ({
  rooms: new Map<string, GameRoom | null>(),
}));

vi.mock("./firebase", () => ({
  database: {},
}));

vi.mock("firebase/database", () => ({
  ref: (_database: unknown, path: string) => path,
  set: vi.fn(),
  get: async (path: string) => {
    const val = firebaseState.rooms.get(path) ?? null;
    return {
      exists: () => val !== null,
      val: () => val,
    };
  },
  update: async (pathOrRef: string, values: Record<string, unknown>) => {
    const path = typeof pathOrRef === "string" ? pathOrRef : "rooms/TESTE";
    const current = (firebaseState.rooms.get(path) ?? {}) as Record<string, unknown>;
    
    // Suporte a caminhos aninhados ou atualização direta
    const next = { ...current };
    for (const [key, val] of Object.entries(values)) {
      if (key.includes("/")) {
        const parts = key.split("/");
        let obj: any = next;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!obj[parts[i]]) obj[parts[i]] = {};
          obj = obj[parts[i]];
        }
        obj[parts[parts.length - 1]] = val;
      } else {
        next[key] = val;
      }
    }
    firebaseState.rooms.set(path, next as GameRoom);
  },
  remove: vi.fn(),
  onValue: vi.fn(),
  onDisconnect: vi.fn(() => ({
    remove: vi.fn(),
    cancel: vi.fn(),
  })),
  runTransaction: async (
    path: string,
    updater: (current: GameRoom | null) => GameRoom | null | undefined,
  ) => {
    const current = firebaseState.rooms.get(path) ?? null;
    const next = updater(current);

    if (next === undefined) {
      return {
        committed: false,
        snapshot: { val: () => current },
      };
    }

    firebaseState.rooms.set(path, next);
    return {
      committed: true,
      snapshot: { val: () => next },
    };
  },
}));

import { gameService } from "./gameService";

const makePlayer = (id: string, isReady: boolean): Player => ({
  id,
  name: id,
  avatar: "🐔",
  color: "#fff",
  position: 0,
  isReady,
  score: 0,
  isCurrentTurn: false,
});

const makeRoom = (players: Record<string, Player>, hostId = "A"): GameRoom => ({
  roomCode: "TESTE",
  hostId,
  mode: "online",
  players,
  gameStarted: false,
  currentPlayerIndex: 0,
  boardSize: 50,
  createdAt: 1,
});

const setRoom = (room: GameRoom) => {
  firebaseState.rooms.set("rooms/TESTE", room);
};

const room = () => firebaseState.rooms.get("rooms/TESTE") as GameRoom;

describe("regras do multiplayer online", () => {
  beforeEach(() => {
    firebaseState.rooms.clear();
  });

  it("bloqueia dois jogadores quando nenhum está pronto", async () => {
    setRoom(makeRoom({ A: makePlayer("A", false), B: makePlayer("B", false) }));

    await expect(gameService.startGame("teste", "A")).rejects.toThrow(
      "Todos os jogadores precisam estar prontos.",
    );
    expect(room().gameStarted).toBe(false);
  });

  it("bloqueia o host quando o outro jogador ainda não está pronto", async () => {
    setRoom(makeRoom({ A: makePlayer("A", true), B: makePlayer("B", false) }));

    await expect(gameService.startGame("teste", "A")).rejects.toThrow(
      "Todos os jogadores precisam estar prontos.",
    );
    expect(room().gameStarted).toBe(false);
  });

  it("inicia com dois jogadores reais quando ambos estão prontos", async () => {
    setRoom(makeRoom({ A: makePlayer("A", true), B: makePlayer("B", true) }));

    await gameService.startGame("teste", "A");

    expect(room().gameStarted).toBe(true);
    expect(room().players.A.isCurrentTurn).toBe(true);
    expect(room().players.B.isCurrentTurn).toBe(false);
  });

  it("bloqueia três jogadores até que o último fique pronto", async () => {
    setRoom(
      makeRoom({
        A: makePlayer("A", true),
        B: makePlayer("B", true),
        C: makePlayer("C", false),
      }),
    );

    await expect(gameService.startGame("teste", "A")).rejects.toThrow(
      "Todos os jogadores precisam estar prontos.",
    );

    const roomObj = firebaseState.rooms.get("rooms/TESTE");
    if (roomObj && roomObj.players?.C) {
      roomObj.players.C.isReady = true;
      firebaseState.rooms.set("rooms/TESTE", roomObj);
    }
    await gameService.startGame("teste", "A");

    expect(room().gameStarted).toBe(true);
  });

  it("remove o jogador que sai, recalcula a sala e transfere o host", async () => {
    setRoom(makeRoom({ A: makePlayer("A", true), B: makePlayer("B", true) }));

    await gameService.leaveRoom("teste", "A");

    expect(room().players.A).toBeUndefined();
    expect(room().players.B.isReady).toBe(true);
    expect(room().hostId).toBe("B");
  });
});
