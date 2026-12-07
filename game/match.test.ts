import assert from "node:assert/strict";
import test from "node:test";

import { createMatch, matchReducer, type Match } from "./match.ts";
import { getRoundStatus } from "./rules.ts";

function playMoves(match: Match, moves: number[]): Match {
  return moves.reduce((current, index) => matchReducer(current, { type: "move", index }), match);
}

test("a Cat win counts once, even if another move is attempted", () => {
  const beforeWin = playMoves(createMatch(), [0, 3, 1, 4]);
  const won = matchReducer(beforeWin, { type: "move", index: 2 });

  assert.deepEqual(beforeWin.scores, { cat: 0, dog: 0, draw: 0 });
  assert.deepEqual(won.scores, { cat: 1, dog: 0, draw: 0 });
  assert.equal(matchReducer(won, { type: "move", index: 2 }), won);
  assert.equal(matchReducer(won, { type: "move", index: 8 }), won);
});

test("a final move that completes two lines counts as one win", () => {
  const won = playMoves(createMatch(), [0, 1, 2, 3, 6, 5, 8, 7, 4]);

  assert.deepEqual(won.scores, { cat: 1, dog: 0, draw: 0 });
});

test("starting a new round keeps earlier scores and a Dog win adds to them", () => {
  const catWin = playMoves(createMatch(), [0, 3, 1, 4, 2]);
  const newRound = matchReducer(catWin, { type: "new-game" });

  assert.ok(newRound.board.every((cell) => cell === null));
  assert.deepEqual(getRoundStatus(newRound.board), { kind: "playing", nextPlayer: "cat" });
  assert.deepEqual(newRound.scores, { cat: 1, dog: 0, draw: 0 });

  const dogWin = playMoves(newRound, [0, 3, 1, 4, 8, 5]);
  assert.deepEqual(dogWin.scores, { cat: 1, dog: 1, draw: 0 });
});

test("only a completed draw adds to the draw tally", () => {
  const draw = playMoves(createMatch(), [0, 1, 2, 4, 7, 5, 3, 6, 8]);
  assert.deepEqual(draw.scores, { cat: 0, dog: 0, draw: 1 });

  const newRound = matchReducer(draw, { type: "new-game" });
  const unfinished = playMoves(newRound, [4, 0]);
  const restarted = matchReducer(unfinished, { type: "new-game" });

  assert.deepEqual(restarted.scores, { cat: 0, dog: 0, draw: 1 });
  assert.ok(restarted.board.every((cell) => cell === null));
});

test("illegal moves keep the board and scores unchanged", () => {
  const match = playMoves(createMatch(), [4]);

  assert.equal(matchReducer(match, { type: "move", index: 4 }), match);
  assert.equal(matchReducer(match, { type: "move", index: -1 }), match);
});

test("resetting scores clears every total and lets the current round continue", () => {
  const catWin = playMoves(createMatch(), [0, 3, 1, 4, 2]);
  const dogWin = playMoves(matchReducer(catWin, { type: "new-game" }), [0, 3, 1, 4, 8, 5]);
  const draw = playMoves(matchReducer(dogWin, { type: "new-game" }), [0, 1, 2, 4, 7, 5, 3, 6, 8]);
  const current = playMoves(matchReducer(draw, { type: "new-game" }), [0, 3, 1]);
  assert.deepEqual(current.scores, { cat: 1, dog: 1, draw: 1 });

  const reset = matchReducer(current, { type: "reset-scores" });
  assert.deepEqual(reset.scores, { cat: 0, dog: 0, draw: 0 });
  assert.deepEqual(reset.board, current.board);
  assert.deepEqual(getRoundStatus(reset.board), { kind: "playing", nextPlayer: "dog" });
  assert.deepEqual(playMoves(reset, [4, 2]).scores, { cat: 1, dog: 0, draw: 0 });
});

test("resetting scores after a win leaves the result in place without recounting it", () => {
  const won = playMoves(createMatch(), [0, 3, 1, 4, 2]);
  const reset = matchReducer(won, { type: "reset-scores" });
  const attemptedMove = playMoves(reset, [8]);

  assert.deepEqual(attemptedMove.board, won.board);
  assert.deepEqual(getRoundStatus(attemptedMove.board), { kind: "won", winner: "cat", winningCells: [0, 1, 2] });
  assert.deepEqual(attemptedMove.scores, { cat: 0, dog: 0, draw: 0 });
});

test("a fresh match starts with an independent board and zero scores", () => {
  const firstMatch = playMoves(createMatch(), [0, 3, 1, 4, 2]);
  const secondMatch = createMatch();

  assert.deepEqual(firstMatch.scores, { cat: 1, dog: 0, draw: 0 });
  assert.deepEqual(secondMatch.scores, { cat: 0, dog: 0, draw: 0 });
  assert.ok(secondMatch.board.every((cell) => cell === null));
});
