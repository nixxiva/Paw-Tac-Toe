import type { ReactNode } from "react";
import type { Player } from "../game/rules.ts";
import { themes, type ThemeId } from "./themes";

const markArt = {
  "moonlight-garden": {
    cat: (
      <>
        <path d="M13 29 16 11l12 11a33 33 0 0 1 8 0l12-11 3 18c4 4 5 8 4 12-2 8-11 13-23 13S11 49 9 41c-1-4 0-8 4-12Z" />
        <path d="M19 35q4-5 8 0m10 0q4-5 8 0M30 39l2 2 2-2h-4m2 2c-1 4-5 5-7 2m7-2c1 4 5 5 7 2M5 37l12 2M6 45l12-3m41-5-12 2m11 6-12-3" />
        <path d="M16 7v8m-4-4h8m28-4v8m-4-4h8m-20 40v6m-3-3h6" strokeWidth="1.1" />
        <path d="M23 17h.01m18 0h.01M18 50h.01m28 0h.01" strokeWidth="2.7" />
      </>
    ),
    dog: (
      <>
        <path d="M21 18q11-8 22 0m-27 25c1 8 7 12 16 12s15-4 16-12" />
        <path d="M21 18C16 17 10 22 6 31c-4 9 0 14 5 13 6-1 6-13 10-26Zm22 0c5-1 11 4 15 13 4 9 0 14-5 13-6-1-6-13-10-26Z" />
        <path d="M25 35q-3-4-6 0m20 0q3-4 6 0m-15 4h4l-2 2-2-2Zm2 2v2m0 0c-2 3-4 3-6 1m6-1c2 3 4 3 6 1m-10 2v2a4 4 0 0 0 8 0v-2" />
        <path d="M21 14v8m-4-4h8m18-4v8m-4-4h8m-15 30v2" strokeWidth="1.1" />
        <path d="M32 14h.01M7 34h.01m50 0h.01M21 51h.01m22 0h.01" strokeWidth="2.7" />
      </>
    ),
  },
  "pixel-arcade": {
    cat: (
      <g fill="currentColor" stroke="none" shapeRendering="crispEdges">
        <path d="M11 11h6v4h4v4h4v4h14v-4h4v-4h4v-4h6v22h8v4h-8v4h8v4h-8v3h-4v4h-6v4H21v-4h-6v-4h-4v-3H3v-4h8v-4H3v-4h8Z" />
        <path d="M20 32h5v5h-5zm19 0h5v5h-5zm-10 9h6v4h-6z" fill="var(--mark-detail, #191231)" />
      </g>
    ),
    dog: (
      <g fill="currentColor" stroke="none" shapeRendering="crispEdges">
        <path d="M21 14h22v4h8v4h5v4h3v5h3v15h-4v5h-10V31h-4v13h-3v6H23v-6h-3V31h-4v20H6v-5H2V31h3v-5h3v-4h5v-4h8Z" />
        <path d="M23 37h5v-3h8v3h5v4h6v5h-5v4H22v-4h-5v-5h6Z" fill="var(--mark-muzzle, #ffc4d8)" />
        <path d="M21 27h5v5h-5zm17 0h5v5h-5zm-11 8h10v6H27z" fill="var(--mark-detail, #191231)" />
      </g>
    ),
  },
  "cozy-home": {
    cat: (
      <g fill="currentColor" stroke="none">
        <path d="M11 35 13 12c.2-2 2-3 3.5-1.5L27 21a29 29 0 0 1 10 0l10.5-10.5c1.5-1.5 3.3-.5 3.5 1.5l2 23a17 17 0 0 1 3 9c0 8-9 14-24 14S8 52 8 44a17 17 0 0 1 3-9Z" />
        <path d="M16 18l7 6-8 6Zm32 0-7 6 8 6ZM15 36q6-7 12 0-6 7-12 0Zm22 0q6-7 12 0-6 7-12 0ZM28 44h8l-4 5Z" fill="var(--mark-detail, #fff5e5)" />
        <ellipse cx="21" cy="36" rx="1.6" ry="3.9" />
        <ellipse cx="43" cy="36" rx="1.6" ry="3.9" />
        <path d="m3 39 14 4m-15 2 15 1M3 51l14-3m44-9-14 4m15 2-15 1m14 5-14-3" fill="none" stroke="currentColor" strokeWidth="2.6" />
      </g>
    ),
    dog: (
      <g fill="currentColor" stroke="none">
        <path d="M32 11c12 0 21 10 21 23 0 15-8 23-21 23s-21-8-21-23c0-13 9-23 21-23Z" />
        <path d="M17 16C8 17 3 27 2 38c-.8 7 2 13 6 13 6 0 7-9 7-18 0-5 1-12 2-17Zm30 0c9 1 14 11 15 22 .8 7-2 13-6 13-6 0-7-9-7-18 0-5-1-12-2-17Z" />
        <path d="M28 51h8v4a4 4 0 0 1-8 0Z" />
        <path d="M32 34c7 0 16 5 16 12 0 5-4 8-8 8-3 0-6-1-8-4-2 3-5 4-8 4-4 0-8-3-8-8 0-7 9-12 16-12Z" fill="var(--mark-detail, #fff5e5)" />
        <ellipse cx="23" cy="29" rx="2.5" ry="3.5" fill="var(--mark-detail, #fff5e5)" />
        <ellipse cx="41" cy="29" rx="2.5" ry="3.5" fill="var(--mark-detail, #fff5e5)" />
        <ellipse cx="32" cy="41" rx="6" ry="4" />
      </g>
    ),
  },
} satisfies Record<ThemeId, Record<Player, ReactNode>>;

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
      {themes.map(({ id }) => (
        <g key={id} data-mark-theme={id}>
          {markArt[id][player]}
        </g>
      ))}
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
