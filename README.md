# Paw-Tac-Toe

[Play Paw-Tac-Toe on Vercel](https://paw-tac-toe.vercel.app/).

Paw-Tac-Toe is a Cats vs. Dogs tic-tac-toe game built with Next.js, React, and TypeScript. Two players share a screen. Cats move first. When a player wins, the board highlights the winning tiles. **New Game** starts a fresh round at any time.

The scoreboard tracks wins for both teams and draws. **New Game** keeps the scores. Use **Reset Scores** to clear the scores and keep playing the current round. Reloading the page starts a fresh round at zero.

Use **Theme** to switch between Moonlight Garden, Pixel Arcade, and Cozy Home during a round. The board, turn, and scores carry across theme changes. The page opens in Moonlight Garden each time you load it.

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

The rules and scoring tests run in Node.js. Playwright starts the production build on port 3210 and checks keyboard play, touch play, score changes, theme switching, and responsive layout. The theme checks run against every option in the theme registry.

## Code layout

- `game/rules.ts` validates moves and calculates the result from the board.
- `game/match.ts` updates the board and scores together when a round ends.
- `app/game.tsx` renders the scoreboard, round status, and controls.
- `app/themes.ts` defines the available themes and the default.
- `app/themes.css` defines each theme's visual styles and artwork, which the shared layout uses.
- `app/globals.css` defines the mobile-first layout.
