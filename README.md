# Tic Tac Toe

[![CI and deploy](https://github.com/sugan006/tic-tac-toe-basic/actions/workflows/ci.yml/badge.svg)](https://github.com/sugan006/tic-tac-toe-basic/actions/workflows/ci.yml)

**Play it:** [sugan006.github.io/tic-tac-toe-basic](https://sugan006.github.io/tic-tac-toe-basic/)

Tic Tac Toe against the computer (Easy, Medium or Hard) or against a friend on the same device. The Hard level uses the **minimax** algorithm and cannot lose, and the tests prove it by playing every possible game against it.

Built with **TypeScript** and **Vite**, tested with **Vitest**, and deployed to GitHub Pages by **GitHub Actions**.

![Tic Tac Toe: the Hard level wins](docs/screenshot.png)

## Features

- **Three levels:** Easy plays randomly; Medium takes a win and blocks yours, but can be beaten with a fork; Hard plays perfectly.
- **Two players** on one device.
- **Choose X or O:** X always moves first, so picking O lets the computer open.
- **Scores** and settings are remembered in the browser.
- **Winning line** highlighted.
- **Accessible:** keyboard play with arrow keys and Enter, screen-reader labels for every square, and status updates announced; respects "reduce motion".

## How it is built

```
src/
  game.ts    # Rules only: board, turns, wins and draws (no DOM, easy to test)
  ai.ts      # Computer player: random, rule-based and minimax
  main.ts    # UI: renders the board and wires up the buttons
  style.css
tests/
  game.test.ts
  ai.test.ts
```

The rules and the AI are **pure functions** that take a board and return a new one or a move, so they can be tested without a browser. The UI only calls them and draws the result.

**Minimax:** for each possible move, Hard plays out every possible continuation of the game, assuming the opponent also plays perfectly, and scores the result (win, draw or loss, with quicker wins scoring higher). It then picks one of the best-scoring moves at random, so games don't repeat. Results are cached, so a move takes a few milliseconds.

## Tests

```bash
npm test
```

18 tests cover the rules (wins on every line, a win on the last square is not a draw, illegal moves are rejected) and the AI. The key test plays **every possible game** against Hard, trying every reply and every move Hard might choose, both when Hard goes first and when it goes second, and checks that Hard never loses.

## Running locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds to dist/
```

## History

This started in 2024 as a plain HTML/JavaScript game where the computer picked random squares. Version 2 rewrote it in TypeScript, fixed bugs in the original (the computer could move after you had already won, and the win check could run several times), and added the minimax AI, two-player mode, scores, accessibility and tests.

## Author

**Suganjan Senthilkumaran** · [Portfolio](https://portfolio-sugan.netlify.app) · [GitHub](https://github.com/sugan006)
