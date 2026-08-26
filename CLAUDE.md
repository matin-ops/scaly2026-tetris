# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`tetris/` is a Tetris clone in vanilla HTML/CSS/JavaScript — no framework, no build step, no dependencies.

## Running

Open `tetris/index.html` directly in a browser (e.g. `open tetris/index.html` on macOS). No server, no `npm install`, no build required.

## Checking changes

There is no test suite or linter configured. After editing a `.js` file, at minimum run a syntax check:

```bash
node --check tetris/js/<file>.js
```

Beyond that, verify by playing the game in a browser — the game logic (collision, rotation, scoring, line clears) can only really be validated by observing actual gameplay.

## Architecture

All scripts are **classic scripts** (no `type="module"`), loaded in a fixed dependency order from `index.html`, sharing state via top-level `const`/`class` declarations (no bundler, no imports/exports). Load order matters and is defined in `index.html`:

```
constants.js → tetrominoes.js → piece.js → board.js → renderer.js → game.js → input.js → main.js
```

When adding a new script, it must be added to `index.html` in the correct dependency position — later files assume earlier ones already ran.

Responsibilities per file:
- **constants.js** — grid dimensions, timing constants (lock delay, drop interval table), scoring tables. Pure data, no logic beyond `getDropInterval(level)`.
- **tetrominoes.js** — the 7 piece shapes as 4 pre-rotated 4×4 matrices each (SRS-style states, not computed via matrix rotation), piece colors, and `WALL_KICK_OFFSETS` — a simplified fallback-chain kick system (try offsets in order, first valid wins), not full SRS kick tables.
- **piece.js** — `Piece` class: holds type/rotation/position, exposes `getCells()` (occupied board cells for the current shape/position).
- **board.js** — `Board` class: the grid, collision (`isValidPosition`), merging a locked piece, and full-row detection/clearing. No knowledge of scoring or timing.
- **renderer.js** — `Renderer` class: all canvas drawing (board, active piece, ghost piece, next-queue preview, hold preview, line-clear flash). No game-state mutation.
- **game.js** — `Game` class: the state machine (`STATES.READY/RUNNING/PAUSED/GAME_OVER`), the `requestAnimationFrame` loop, gravity/soft-drop/hard-drop, lock-delay logic, the 7-bag piece randomizer, hold logic, and scoring/level progression. This is where most gameplay changes happen.
- **input.js** — `setupInput(game)`: keydown/keyup listeners that call methods on the `Game` instance. No game logic itself.
- **main.js** — bootstraps `Renderer` and `Game`, wires up input and the restart button, starts the loop.

### Key mechanics to know before changing gameplay

- **Lock delay**: a piece that can't move down starts a lock timer (`LOCK_DELAY` ms); a successful move/rotate resets it, capped at `MAX_LOCK_RESETS` resets to prevent infinite stalling.
- **Line clear flow**: `lockPiece()` merges the piece, detects full rows, and — if any — enters a `pendingClear` state that holds a white flash for `flashDuration` ms (`renderer.drawBoard` draws the flash) before `finishClear()` actually splices the rows out, updates score/level, and spawns the next piece. No new piece spawns while `pendingClear` is true.
- **Hold**: `canHold` is reset to `true` only inside `lockPiece()`, enforcing "once per piece" hold semantics.
- **Ghost piece**: recomputed every frame in `render()` via `getGhostY()` — not cached on move.
