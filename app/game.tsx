"use client";

import { useLayoutEffect, useReducer, useRef } from "react";

import { createMatch, matchReducer } from "../game/match.ts";
import { getRoundStatus, type Player, type RoundStatus } from "../game/rules.ts";
import { PlayerMark } from "./player-mark";

const players = {
  cat: { name: "Cat", team: "Cats" },
  dog: { name: "Dog", team: "Dogs" },
} satisfies Record<Player, { name: string; team: string }>;

function getStatusText(status: RoundStatus): string {
  switch (status.kind) {
    case "playing":
      return `${players[status.nextPlayer].team}' turn`;
    case "won":
      return `${players[status.winner].team} win!`;
    case "draw":
      return "It's a draw.";
  }
}

export function Game() {
  const [{ board, scores }, dispatch] = useReducer(matchReducer, undefined, createMatch);
  const firstSquare = useRef<HTMLButtonElement>(null);
  const focusAfterReset = useRef(false);
  const status = getRoundStatus(board);
  const activePlayer = status.kind === "playing" ? status.nextPlayer : status.kind === "won" ? status.winner : undefined;

  useLayoutEffect(() => {
    if (focusAfterReset.current) {
      focusAfterReset.current = false;
      firstSquare.current?.focus();
    }
  }, [board]);

  function startNewGame() {
    focusAfterReset.current = true;
    dispatch({ type: "new-game" });
  }

  return (
    <div className="game">
      <section className="score-panel" aria-label="Scoreboard">
        <h2>Scoreboard</h2>
        <dl className="scoreboard" aria-live="polite" aria-atomic="true">
          <div data-player="cat">
            <dt><PlayerMark player="cat" />{players.cat.team}</dt>
            <dd>{scores.cat}</dd>
          </div>
          <div data-player="dog">
            <dt><PlayerMark player="dog" />{players.dog.team}</dt>
            <dd>{scores.dog}</dd>
          </div>
          <div>
            <dt><span className="draw-mark" aria-hidden="true" />Draws</dt>
            <dd>{scores.draw}</dd>
          </div>
        </dl>
      </section>
      <p className="round-status" role="status" data-player={activePlayer}>
        {activePlayer && <PlayerMark player={activePlayer} />}
        {getStatusText(status)}
      </p>
      <div className="board" role="group" aria-label="Tic-tac-toe board">
        {board.map((cell, index) => {
          const player = cell === null ? null : players[cell];
          const row = Math.floor(index / 3) + 1;
          const column = (index % 3) + 1;

          return (
            <button
              key={index}
              ref={index === 0 ? firstSquare : undefined}
              className="square"
              type="button"
              aria-label={`Row ${row}, column ${column}, ${player?.name ?? "empty"}`}
              aria-disabled={cell !== null || status.kind !== "playing"}
              data-player={cell ?? undefined}
              onClick={() => dispatch({ type: "move", index })}
            >
              {cell && <PlayerMark player={cell} />}
            </button>
          );
        })}
      </div>
      <div className="game-actions">
        <button className="new-game" type="button" onClick={startNewGame}>
          <span aria-hidden="true">▸</span> New Game
        </button>
        <button className="reset-scores" type="button" onClick={() => dispatch({ type: "reset-scores" })}>
          <span aria-hidden="true">↻</span> Reset Scores
        </button>
      </div>
    </div>
  );
}
