// Pure game rules: no DOM here, so everything is easy to unit test.

export type Player = "X" | "O";
export type Cell = Player | null;
export type Board = readonly Cell[]; // 9 cells, row by row

export const WIN_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

export interface Win {
  player: Player;
  line: readonly [number, number, number];
}

export type Outcome = { kind: "win"; win: Win } | { kind: "draw" } | { kind: "playing" };

export function emptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

export function other(player: Player): Player {
  return player === "X" ? "O" : "X";
}

export function findWin(board: Board): Win | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const cell = board[a];
    if (cell && cell === board[b] && cell === board[c]) return { player: cell, line };
  }
  return null;
}

export function availableMoves(board: Board): number[] {
  const moves: number[] = [];
  board.forEach((cell, index) => {
    if (cell === null) moves.push(index);
  });
  return moves;
}

// A win is checked before a draw, so a win on the last square is a win
export function outcome(board: Board): Outcome {
  const win = findWin(board);
  if (win) return { kind: "win", win };
  if (availableMoves(board).length === 0) return { kind: "draw" };
  return { kind: "playing" };
}

// X always moves first, so whose turn it is follows from the number of marks
export function currentPlayer(board: Board): Player {
  const marks = board.filter((cell) => cell !== null).length;
  return marks % 2 === 0 ? "X" : "O";
}

// Returns a new board; throws on illegal moves so bugs surface immediately
export function play(board: Board, index: number): Board {
  if (!Number.isInteger(index) || index < 0 || index > 8) throw new Error(`Invalid square ${index}.`);
  if (board[index] !== null) throw new Error(`Square ${index} is already taken.`);
  if (outcome(board).kind !== "playing") throw new Error("The game is already over.");
  const next = board.slice();
  next[index] = currentPlayer(board);
  return next;
}
