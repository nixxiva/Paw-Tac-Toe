# Paw-Tac-Toe

Paw-Tac-Toe is a Cats vs. Dogs tic-tac-toe game built with Next.js, React, and TypeScript. Two players share a screen. Cats move first, and **New Game** starts a fresh round at any time.

The scoreboard tracks wins for both teams and draws. **New Game** keeps the scores. Use **Reset Scores** to clear the scores and keep playing the current round. Reloading the page starts a fresh round at zero.

## Run locally

Open the project folder in your editor. Use Node.js 24 or later and the pnpm version in `package.json`. Run these commands in the editor terminal.

```sh
pnpm install --store-dir .pnpm-store
pnpm dev
```

Open [the local game](http://localhost:3000). Use the address printed in your terminal if port 3000 is busy.

## Run the checks

```sh
pnpm test
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

The rules and scoring tests run in Node.js. Playwright starts the production build on port 3210 and checks keyboard play, phone-sized touch play, scoreboard totals, restart, reload, and responsive layout.

## Code layout

- `game/rules.ts` validates moves and calculates the result from the board.
- `game/match.ts` updates the board and scores together when a round ends.
- `app/game.tsx` renders the scoreboard, round status, and controls.
- `app/globals.css` defines the mobile-first layout.
