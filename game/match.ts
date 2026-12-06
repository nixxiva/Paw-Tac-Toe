import { createBoard, getRoundStatus, playMove, type Board, type Player } from "./rules.ts";

export type Match = {
  readonly board: Board;
  readonly scores: Readonly<Record<Player | "draw", number>>;
};

type MatchAction =
  | { type: "move"; index: number }
  | { type: "new-game" }
  | { type: "reset-scores" };

const emptyScores: Match["scores"] = { cat: 0, dog: 0, draw: 0 };

export function createMatch(): Match {
  return { board: createBoard(), scores: { ...emptyScores } };
}

export function matchReducer(match: Match, action: MatchAction): Match {
  if (action.type === "new-game") {
    return { board: createBoard(), scores: match.scores };
  }

  if (action.type === "reset-scores") {
    return { board: match.board, scores: { ...emptyScores } };
  }

  const board = playMove(match.board, action.index);
  if (board === match.board) {
    return match;
  }

  const status = getRoundStatus(board);
  if (status.kind === "playing") {
    return { board, scores: match.scores };
  }

  const outcome = status.kind === "won" ? status.winner : status.kind;
  return { board, scores: { ...match.scores, [outcome]: match.scores[outcome] + 1 } };
}
