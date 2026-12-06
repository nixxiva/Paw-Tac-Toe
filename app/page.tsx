import { Game } from "./game";
import { PawMark } from "./player-mark";
import { ThemePicker } from "./theme-picker";

export default function Home() {
  return (
    <main className="game-page">
      <header className="page-heading">
        <div className="heading-mark"><PawMark /></div>
        <h1>Paw-Tac-Toe</h1>
        <p className="heading-ribbon">Cats vs. Dogs</p>
        <ThemePicker />
      </header>
      <Game />
    </main>
  );
}
