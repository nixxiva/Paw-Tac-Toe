import type { Player } from "../game/rules.ts";

export function PlayerMark({ player }: { player: Player }) {
  return (
    <svg
      className="player-mark"
      aria-hidden="true"
      focusable="false"
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {player === "cat" ? (
        <>
          <path d="M13 29 16 11l12 11a33 33 0 0 1 8 0l12-11 3 18c4 4 5 8 4 12-2 8-11 13-23 13S11 49 9 41c-1-4 0-8 4-12Z" />
          <path d="M19 35q4-5 8 0m10 0q4-5 8 0M30 39l2 2 2-2h-4m2 2c-1 4-5 5-7 2m7-2c1 4 5 5 7 2M5 37l12 2M6 45l12-3m41-5-12 2m11 6-12-3" />
          <path d="M16 7v8m-4-4h8m28-4v8m-4-4h8m-20 40v6m-3-3h6" strokeWidth="1.1" />
          <path d="M23 17h.01m18 0h.01M18 50h.01m28 0h.01" strokeWidth="2.7" />
        </>
      ) : (
        <>
          <path d="M21 18q11-8 22 0m-27 25c1 8 7 12 16 12s15-4 16-12" />
          <path d="M21 18C16 17 10 22 6 31c-4 9 0 14 5 13 6-1 6-13 10-26Zm22 0c5-1 11 4 15 13 4 9 0 14-5 13-6-1-6-13-10-26Z" />
          <path d="M25 35q-3-4-6 0m20 0q3-4 6 0m-15 4h4l-2 2-2-2Zm2 2v2m0 0c-2 3-4 3-6 1m6-1c2 3 4 3 6 1m-10 2v2a4 4 0 0 0 8 0v-2" />
          <path d="M21 14v8m-4-4h8m18-4v8m-4-4h8m-15 30v2" strokeWidth="1.1" />
          <path d="M32 14h.01M7 34h.01m50 0h.01M21 51h.01m22 0h.01" strokeWidth="2.7" />
        </>
      )}
    </svg>
  );
}

export function PawMark() {
  return (
    <svg
      className="paw-mark"
      aria-hidden="true"
      focusable="false"
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="29" rx="5" ry="8" transform="rotate(-27 12 29)" />
      <ellipse cx="24" cy="17" rx="5.8" ry="8.8" transform="rotate(-12 24 17)" />
      <ellipse cx="40" cy="17" rx="5.8" ry="8.8" transform="rotate(12 40 17)" />
      <ellipse cx="52" cy="29" rx="5" ry="8" transform="rotate(27 52 29)" />
      <path d="M32 30c-7 0-9 6-13 11-4 4-8 10-4 14 4 5 11 1 17 1s13 4 17-1c4-4 0-10-4-14-4-5-6-11-13-11Z" />
    </svg>
  );
}
