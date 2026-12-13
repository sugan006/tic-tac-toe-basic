// Computer opponent with three levels.
import { availableMoves, currentPlayer, findWin, other, outcome, play, type Board, type Player } from "./game";

export type Difficulty = "easy" | "medium" | "hard";
export type Random = () => number; // injectable, so tests are repeatable

function pick<T>(items: readonly T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}

// A move that completes three in a row for `player`, if there is one
function winningMove(board: Board, player: Player): number | null {
  for (const move of availableMoves(board)) {
    const next = board.slice();
    next[move] = player;
    if (findWin(next)?.player === player) return move;
  }
  return null;
}

// Score from `me`'s point of view: +10 win, -10 loss, 0 draw.
// Faster wins and slower losses score better, so Hard finishes games quickly.
const cache = new Map<string, number>();

function minimax(board: Board, me: Player, depth: number): number {
  const result = outcome(board);
  if (result.kind === "win") return result.win.player === me ? 10 - depth : depth - 10;
  if (result.kind === "draw") return 0;

  const key = `${board.map((c) => c ?? "-").join("")}|${me}|${depth}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const myTurn = currentPlayer(board) === me;
  let best = myTurn ? -Infinity : Infinity;
  for (const move of availableMoves(board)) {
    const score = minimax(play(board, move), me, depth + 1);
    best = myTurn ? Math.max(best, score) : Math.min(best, score);
  }
  cache.set(key, best);
  return best;
}

// All moves that are equally best for the player to move (Hard picks one at random, for variety)
export function bestMoves(board: Board): number[] {
  const me = currentPlayer(board);
  let bestScore = -Infinity;
  let moves: number[] = [];
  for (const move of availableMoves(board)) {
    const score = minimax(play(board, move), me, 1);
    if (score > bestScore) {
      bestScore = score;
      moves = [move];
    } else if (score === bestScore) {
      moves.push(move);
    }
  }
  return moves;
}

export function chooseMove(board: Board, difficulty: Difficulty, random: Random = Math.random): number {
  const moves = availableMoves(board);
  if (moves.length === 0 || outcome(board).kind !== "playing") throw new Error("No moves left.");

  const me = currentPlayer(board);
  switch (difficulty) {
    case "easy":
      return pick(moves, random);
    case "medium": {
      // Takes a win, blocks yours, otherwise plays randomly: beatable with a fork
      const win = winningMove(board, me);
      if (win !== null) return win;
      const block = winningMove(board, other(me));
      if (block !== null) return block;
      return pick(moves, random);
    }
    case "hard":
      return pick(bestMoves(board), random);
  }
}
