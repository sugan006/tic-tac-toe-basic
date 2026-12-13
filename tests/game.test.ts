import { describe, expect, it } from "vitest";
import { availableMoves, currentPlayer, emptyBoard, findWin, outcome, play, type Board, type Cell } from "../src/game";

// "XO-......" style helper: X, O or - for empty
const board = (cells: string): Board => [...cells].map((c) => (c === "-" ? null : c)) as Cell[];
const playAll = (moves: number[]) => moves.reduce<Board>((b, m) => play(b, m), emptyBoard());

describe("findWin", () => {
  it.each([
    ["XXX------", [0, 1, 2]],
    ["---OOO---", [3, 4, 5]],
    ["X--X--X--", [0, 3, 6]],
    ["--O-O-O--", [2, 4, 6]],
  ])("finds the line in %s", (cells, line) => {
    expect(findWin(board(cells))?.line).toEqual(line);
  });

  it("returns null when nobody has three in a row", () => {
    expect(findWin(board("XOX-O-OX-"))).toBeNull();
  });
});

describe("outcome", () => {
  it("is a win, not a draw, when the last square completes a line", () => {
    const full = board("XOXXOOOXX");          // full board...
    expect(findWin(full)).toBeNull();          // ...that is a draw
    const lastMoveWins = board("XOXOXOOXX");   // full board where X wins on the diagonal
    expect(outcome(lastMoveWins)).toEqual({ kind: "win", win: { player: "X", line: [0, 4, 8] } });
    expect(outcome(full)).toEqual({ kind: "draw" });
  });

  it("is still playing on an empty board", () => {
    expect(outcome(emptyBoard())).toEqual({ kind: "playing" });
  });
});

describe("play", () => {
  it("alternates turns starting with X", () => {
    const b = playAll([4, 0]);
    expect(b[4]).toBe("X");
    expect(b[0]).toBe("O");
    expect(currentPlayer(b)).toBe("X");
  });

  it("does not change the original board", () => {
    const start = emptyBoard();
    play(start, 0);
    expect(start.every((c) => c === null)).toBe(true);
  });

  it("rejects a taken square, an invalid square and moves after the game is over", () => {
    expect(() => play(playAll([0]), 0)).toThrow("already taken");
    expect(() => play(emptyBoard(), 9)).toThrow("Invalid square");
    const won = playAll([0, 3, 1, 4, 2]); // X wins the top row
    expect(() => play(won, 8)).toThrow("already over");
  });

  it("lists the empty squares", () => {
    expect(availableMoves(playAll([0, 4]))).toEqual([1, 2, 3, 5, 6, 7, 8]);
  });
});
