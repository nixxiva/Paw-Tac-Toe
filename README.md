# Paw-Tac-Toe

[Play Paw-Tac-Toe on Vercel](https://paw-tac-toe.vercel.app/).

Paw-Tac-Toe is a two-player tic-tac-toe game for a shared screen. Cats and Dogs take turns on a 3×3 board. Cats move first each round.

## Features

- **Round results.** The board highlights winning tiles and shows a brief celebration. A full board without a winner shows a draw.
- **Scoreboard.** Track each team's wins and the number of draws. **New Game** clears the board and keeps the scores. **Reset Scores** clears the scores and keeps the board.
- **Three themes.** Switch between Moonlight Garden, Pixel Arcade, and Cozy Home during a round. The board, turn, and scores carry over. Reloading restores Moonlight Garden and starts a fresh match at zero.
- **Responsive controls.** Play with a mouse, keyboard, or touch. The board has labeled buttons, turn and result messages update in a live status region, and animations respect reduced-motion settings.

## Tech stack

Next.js App Router, React, TypeScript, and plain CSS. The game runs in the browser. The production site is hosted on Vercel.

## Run locally

Use Node.js 24 or later and pnpm 11.25.0.

```sh
git clone https://github.com/nixxiva/Paw-Tac-Toe.git
cd Paw-Tac-Toe
pnpm install --frozen-lockfile --store-dir .pnpm-store
pnpm dev
```

Open the address printed in your terminal. By default, the game is at [localhost:3000](http://localhost:3000).

## Run the checks

```sh
pnpm test
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

The Node.js tests cover moves, round results, and scoring. Playwright starts the production build on port 3210 and checks keyboard and touch play, round resets, theme changes, and layout at phone, tablet, and desktop sizes.

## Architecture

- The game rules validate moves and derive the next turn or round result from the board. [game/rules.ts](game/rules.ts)
- The match reducer updates the board and scores together. The React `Game` component sends player actions to the reducer and renders the resulting state. [game/match.ts](game/match.ts) · [app/game.tsx](app/game.tsx)
- The theme picker sets `data-theme` on the document root. CSS applies the selected theme while the current round stays in `Game`. [app/theme-picker.tsx](app/theme-picker.tsx) · [app/themes.css](app/themes.css)

## Theme screenshots

The same round is shown in all three themes.

### Moonlight Garden

![Moonlight Garden with glowing gold cat marks and violet dog marks](docs/screenshots/moonlight-garden.png)

### Pixel Arcade

![Pixel Arcade with cyan cat marks, pink dog marks, and a neon arcade background](docs/screenshots/pixel-arcade.png)

### Cozy Home

![Cozy Home with rust-colored cat marks and green dog marks in a sunlit room](docs/screenshots/cozy-home.png)
