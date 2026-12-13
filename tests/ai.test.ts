import { describe, expect, it } from "vitest";
import { bestMoves, chooseMove } from "../src/ai";
import { availableMoves, currentPlayer, emptyBoard, outcome, play, type Board, type Cell, type Player } from "../src/game";

const board = (cells: string): Board => [...cells].map((c) => (c === "-" ? null : c)) as Cell[];

// A simple repeatable "random" number generator for tests
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// Plays every possible game against Hard (every reply, and every move Hard might pick)
// and counts how many the opponent won
function countLossesForHard(hard: Player): { games: number; losses: number } {
  let games = 0;
  let losses = 0;
  const explore = (b: Board) => {
    const result = outcome(b);
    if (result.kind !== "playing") {
      games++;
      if (result.kind === "win" && result.win.player !== hard) losses++;
      return;
    }
    if (currentPlayer(b) === hard) {
      for (const move of bestMoves(b)) explore(play(b, move)); // Hard picks randomly among these
    } else {
      for (const move of availableMoves(b)) explore(play(b, move)); // try every reply
    }
  };
  explore(emptyBoard());
  return { games, losses };
}

describe("Hard", () => {
  it("never loses when it plays second (O), whatever you do", () => {
    const { games, losses } = countLossesForHard("O");
    expect(games).toBeGreaterThan(50);
    expect(losses).toBe(0);
  });

  it("never loses when it plays first (X), whatever you do", () => {
    const { games, losses } = countLossesForHard("X");
    expect(games).toBeGreaterThan(50);
    expect(losses).toBe(0);
  });

  it("takes a winning move instead of a slower one", () => {
    // O to move; O can win now at square 5
    expect(chooseMove(board("XX-OO---X"), "hard")).toBe(5);
  });
});

describe("Medium", () => {
  it("takes an immediate win", () => {
    expect(chooseMove(board("XX-OO---X"), "medium", seeded(1))).toBe(5);
  });

  it("blocks your winning move", () => {
    // O to move, X threatens the top row at square 2
    expect(chooseMove(board("XX--O----"), "medium", seeded(1))).toBe(2);
  });
});

describe("Easy", () => {
  it("always picks an empty square", () => {
    const b = board("XOX-O----");
    for (let seed = 1; seed < 50; seed++) {
      expect(availableMoves(b)).toContain(chooseMove(b, "easy", seeded(seed)));
    }
  });
});

describe("chooseMove", () => {
  it("refuses to move when the game is over", () => {
    expect(() => chooseMove(board("XXXOO----"), "hard")).toThrow("No moves left");
  });
});
