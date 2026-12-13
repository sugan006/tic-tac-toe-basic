// UI: connects the pure game rules and the AI to the page.
import "./style.css";
import { chooseMove, type Difficulty } from "./ai";
import { emptyBoard, outcome, play, other, currentPlayer, type Board, type Player } from "./game";

type Mode = "cpu" | "pvp";

interface Settings {
  mode: Mode;
  difficulty: Difficulty;
  humanMark: Player; // in vs Computer mode
}

interface Scores {
  X: number;
  O: number;
  draw: number;
}

const SETTINGS_KEY = "ttt-settings";
const SCORES_KEY = "ttt-scores";
const COMPUTER_DELAY_MS = 450;

// Browser storage can be unavailable (private mode, blocked): the game still works without it
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

let settings: Settings = load<Settings>(SETTINGS_KEY, { mode: "cpu", difficulty: "medium", humanMark: "X" });
let scores: Scores = load<Scores>(SCORES_KEY, { X: 0, O: 0, draw: 0 });
let board: Board = emptyBoard();
let computerThinking = false;
let pendingMove: number | undefined;

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const boardEl = $("#board");
const statusEl = $("#status");

// ---- Board ----
const cells: HTMLButtonElement[] = Array.from({ length: 9 }, (_, index) => {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "cell";
  cell.setAttribute("role", "gridcell");
  cell.addEventListener("click", () => onCellClick(index));
  boardEl.appendChild(cell);
  return cell;
});

function cellLabel(index: number): string {
  const row = Math.floor(index / 3) + 1;
  const column = (index % 3) + 1;
  return `Row ${row}, column ${column}, ${board[index] ?? "empty"}`;
}

const computerMark = () => other(settings.humanMark);
const isComputerTurn = () => settings.mode === "cpu" && currentPlayer(board) === computerMark() && outcome(board).kind === "playing";

function name(player: Player): string {
  if (settings.mode === "pvp") return `Player ${player}`;
  return player === settings.humanMark ? "You" : "Computer";
}

function render() {
  const result = outcome(board);
  const winLine: readonly number[] = result.kind === "win" ? result.win.line : [];

  cells.forEach((cell, index) => {
    const mark = board[index];
    cell.textContent = mark ?? "";
    cell.dataset.mark = mark ?? "";
    cell.classList.toggle("win", winLine.includes(index));
    // aria-disabled (not disabled) keeps every square focusable for arrow-key navigation
    const blocked = mark !== null || result.kind !== "playing" || computerThinking || isComputerTurn();
    cell.setAttribute("aria-disabled", String(blocked));
    cell.classList.toggle("blocked", blocked);
    cell.setAttribute("aria-label", cellLabel(index));
  });
  boardEl.classList.toggle("finished", result.kind !== "playing");

  if (result.kind === "win") {
    const winner = result.win.player;
    statusEl.textContent = settings.mode === "cpu"
      ? (winner === settings.humanMark ? "You win! 🎉" : "Computer wins. Try again?")
      : `Player ${winner} wins! 🎉`;
  } else if (result.kind === "draw") {
    statusEl.textContent = "It's a draw 🤝";
  } else if (computerThinking || isComputerTurn()) {
    statusEl.textContent = "Computer is thinking…";
  } else {
    const turn = currentPlayer(board);
    statusEl.textContent = settings.mode === "cpu" ? `Your turn (${turn})` : `Player ${turn}'s turn`;
  }

  // Settings and score labels
  document.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((b) => select(b, b.dataset.mode === settings.mode));
  document.querySelectorAll<HTMLButtonElement>("[data-difficulty]").forEach((b) => select(b, b.dataset.difficulty === settings.difficulty));
  document.querySelectorAll<HTMLButtonElement>("[data-mark]").forEach((b) => select(b, b.dataset.mark === settings.humanMark));
  $("#difficulty-group").hidden = settings.mode !== "cpu";
  $("#mark-group").hidden = settings.mode !== "cpu";

  $("#score-x-label").textContent = `${name("X")} (X)`;
  $("#score-o-label").textContent = `${name("O")} (O)`;
  $("#score-x").textContent = String(scores.X);
  $("#score-o").textContent = String(scores.O);
  $("#score-draw").textContent = String(scores.draw);
}

function select(button: HTMLButtonElement, selected: boolean) {
  button.classList.toggle("selected", selected);
  button.setAttribute("aria-checked", String(selected));
}

// ---- Game flow ----
function afterMove() {
  const result = outcome(board);
  if (result.kind === "win") scores[result.win.player]++;
  if (result.kind === "draw") scores.draw++;
  if (result.kind !== "playing") save(SCORES_KEY, scores);

  render();
  if (isComputerTurn()) scheduleComputerMove();
}

function scheduleComputerMove() {
  computerThinking = true;
  render();
  const started = board;
  pendingMove = window.setTimeout(() => {
    computerThinking = false;
    pendingMove = undefined;
    if (board !== started) return; // a new round started meanwhile
    board = play(board, chooseMove(board, settings.difficulty));
    afterMove();
  }, COMPUTER_DELAY_MS);
}

function onCellClick(index: number) {
  if (board[index] !== null || computerThinking || isComputerTurn() || outcome(board).kind !== "playing") return;
  board = play(board, index);
  afterMove();
}

function newRound(focusBoard = false) {
  if (pendingMove !== undefined) window.clearTimeout(pendingMove);
  pendingMove = undefined;
  computerThinking = false;
  board = emptyBoard();
  render();
  if (isComputerTurn()) scheduleComputerMove(); // you chose O: the computer opens
  else if (focusBoard) cells[4].focus({ preventScroll: true });
}

function changeSettings(change: Partial<Settings>) {
  const modeOrMarkChanged = (change.mode && change.mode !== settings.mode)
    || (change.humanMark && change.humanMark !== settings.humanMark);
  settings = { ...settings, ...change };
  save(SETTINGS_KEY, settings);
  if (modeOrMarkChanged) {
    scores = { X: 0, O: 0, draw: 0 }; // scores mean something else now
    save(SCORES_KEY, scores);
  }
  newRound();
}

document.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((b) =>
  b.addEventListener("click", () => changeSettings({ mode: b.dataset.mode as Mode })));
document.querySelectorAll<HTMLButtonElement>("[data-difficulty]").forEach((b) =>
  b.addEventListener("click", () => changeSettings({ difficulty: b.dataset.difficulty as Difficulty })));
document.querySelectorAll<HTMLButtonElement>("[data-mark]").forEach((b) =>
  b.addEventListener("click", () => changeSettings({ humanMark: b.dataset.mark as Player })));

$("#new-round").addEventListener("click", () => newRound(true));
$("#reset-scores").addEventListener("click", () => {
  scores = { X: 0, O: 0, draw: 0 };
  save(SCORES_KEY, scores);
  render();
});

// Arrow keys move between squares
boardEl.addEventListener("keydown", (event) => {
  const index = cells.indexOf(document.activeElement as HTMLButtonElement);
  if (index < 0) return;
  const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
  const step = moves[event.key];
  if (step === undefined) return;
  event.preventDefault();
  const target = index + step;
  if (target < 0 || target > 8) return;
  if (Math.abs(step) === 1 && Math.floor(target / 3) !== Math.floor(index / 3)) return; // stay on the row
  cells[target].focus();
});

newRound();
