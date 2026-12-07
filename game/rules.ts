export type Player = "cat" | "dog";

type Cell = Player | null;

export type Board = readonly [
  Cell, Cell, Cell,
  Cell, Cell, Cell,
  Cell, Cell, Cell,
];

export type RoundStatus =
  | { kind: "playing"; nextPlayer: Player }
  | { kind: "won"; winner: Player; winningCells: readonly number[] }
  | { kind: "draw" };

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export function createBoard(): Board {
  return [
    null, null, null,
    null, null, null,
    null, null, null,
  ];
}

export function getRoundStatus(board: Board): RoundStatus {
  let win: { winner: Player; cells: Set<number> } | undefined;

  for (const [first, second, third] of winningLines) {
    const player = board[first];

    if (player === null || player !== board[second] || player !== board[third]) {
      continue;
    }

    win ??= { winner: player, cells: new Set<number>() };
    if (win.winner === player) {
      win.cells.add(first).add(second).add(third);
    }
  }

  if (win) {
    return {
      kind: "won",
      winner: win.winner,
      winningCells: [...win.cells].sort((left, right) => left - right),
    };
  }

  const moveCount = board.filter((cell) => cell !== null).length;

  if (moveCount === board.length) {
    return { kind: "draw" };
  }

  return { kind: "playing", nextPlayer: moveCount % 2 === 0 ? "cat" : "dog" };
}

export function playMove(board: Board, index: number): Board {
  if (board[index] !== null) {
    return board;
  }

  const status = getRoundStatus(board);

  if (status.kind !== "playing") {
    return board;
  }

  const nextBoard: [...Board] = [...board];
  nextBoard[index] = status.nextPlayer;
  return nextBoard;
}
