import type { Metadata } from "next";
import type { ReactNode } from "react";

import { defaultTheme } from "./themes";
import "./globals.css";

export const metadata: Metadata = {
  title: "Paw-Tac-Toe",
  description: "A two-player Cats vs. Dogs tic-tac-toe game.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme={defaultTheme}>
      <body>{children}</body>
    </html>
  );
}
