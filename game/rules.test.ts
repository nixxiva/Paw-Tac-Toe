import assert from "node:assert/strict";
import test from "node:test";

import { createBoard, getRoundStatus, playMove } from "./rules.ts";

function playRound(...moves: number[]) {
  return moves.reduce(playMove, createBoard());
}

test("Cats start, and accepted moves alternate without changing the previous board", () => {
  const emptyBoard = createBoard();
  assert.deepEqual(getRoundStatus(emptyBoard), { kind: "playing", nextPlayer: "cat" });

  const firstMove = playMove(emptyBoard, 0);
  assert.equal(emptyBoard[0], null);
  assert.equal(firstMove[0], "cat");
  assert.deepEqual(getRoundStatus(firstMove), { kind: "playing", nextPlayer: "dog" });

  const secondMove = playMove(firstMove, 4);
  assert.equal(firstMove[4], null);
  assert.equal(secondMove[4], "dog");
  assert.deepEqual(getRoundStatus(secondMove), { kind: "playing", nextPlayer: "cat" });
});

const catWins: [string, number[]][] = [
  ["the top row", [0, 3, 1, 4, 2]],
  ["the middle row", [3, 0, 4, 1, 5]],
  ["the bottom row", [6, 0, 7, 1, 8]],
  ["the left column", [0, 1, 3, 2, 6]],
  ["the middle column", [1, 0, 4, 2, 7]],
  ["the right column", [2, 0, 5, 1, 8]],
  ["the diagonal from the top left", [0, 1, 4, 2, 8]],
  ["the diagonal from the top right", [2, 0, 4, 1, 6]],
];

for (const [line, moves] of catWins) {
  test("Cats can win on " + line, () => {
    assert.deepEqual(getRoundStatus(playRound(...moves)), { kind: "won", winner: "cat" });
  });
}

test("Dogs can win, and no move is accepted after the win", () => {
  const board = playRound(0, 3, 1, 4, 8, 5);

  assert.deepEqual(getRoundStatus(board), { kind: "won", winner: "dog" });
  assert.equal(board[2], null);
  assert.equal(playMove(board, 2), board);
});

test("a winning ninth move takes priority over a draw", () => {
  const beforeLastMove = playRound(0, 1, 2, 3, 4, 5, 7, 6);
  assert.deepEqual(getRoundStatus(beforeLastMove), { kind: "playing", nextPlayer: "cat" });

  const board = playMove(beforeLastMove, 8);
  assert.equal(board.includes(null), false);
  assert.deepEqual(getRoundStatus(board), { kind: "won", winner: "cat" });
});

test("a full board with no winner is a draw", () => {
  const board = playRound(0, 1, 2, 4, 7, 5, 3, 6, 8);

  assert.equal(board.includes(null), false);
  assert.deepEqual(getRoundStatus(board), { kind: "draw" });
  assert.equal(playMove(board, 4), board);
});

test("occupied squares and invalid positions leave the board and turn unchanged", () => {
  const board = playRound(4);

  for (const index of [4, -1, 9, 0.5, Number.NaN]) {
    assert.equal(playMove(board, index), board);
  }

  assert.equal(board[4], "cat");
  assert.deepEqual(getRoundStatus(board), { kind: "playing", nextPlayer: "dog" });
});

test("a fresh round clears all nine squares and returns the turn to Cats", () => {
  const finishedBoard = playRound(0, 3, 1, 4, 2);
  const freshBoard = createBoard();

  assert.deepEqual(freshBoard, [null, null, null, null, null, null, null, null, null]);
  assert.deepEqual(getRoundStatus(freshBoard), { kind: "playing", nextPlayer: "cat" });
  assert.deepEqual(getRoundStatus(finishedBoard), { kind: "won", winner: "cat" });
});
