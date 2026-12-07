import { expect, test } from "@playwright/test";
import { defaultTheme, themes } from "../app/themes.ts";

test("plays a win with the keyboard and starts a fresh round", async ({ page }) => {
  await page.goto("/");

  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const cells = board.getByRole("button");
  const status = page.getByRole("status");
  const newGame = page.getByRole("button", { name: "New Game" });

  await expect(page.getByRole("heading", { name: "Paw-Tac-Toe" })).toBeVisible();
  await expect(cells).toHaveCount(9);
  await expect(status).toHaveText("Cats' turn");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "Theme" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(cells.nth(0)).toBeFocused();
  await expect(cells.nth(0)).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(cells.nth(0)).toHaveAccessibleName("Row 1, column 1, Cat");
  await expect(status).toHaveText("Dogs' turn");
  await page.keyboard.press("Space");
  await expect(cells.nth(0)).toBeFocused();
  await expect(status).toHaveText("Dogs' turn");

  const moveTo = async (key: "Tab" | "Shift+Tab", steps: number) => {
    for (let step = 0; step < steps; step++) {
      await page.keyboard.press(key);
    }
  };

  for (const { key, steps, index } of [
    { key: "Tab", steps: 3, index: 3 },
    { key: "Shift+Tab", steps: 2, index: 1 },
    { key: "Tab", steps: 3, index: 4 },
    { key: "Shift+Tab", steps: 2, index: 2 },
  ] as const) {
    await moveTo(key, steps);
    await expect(cells.nth(index)).toBeFocused();
    await page.keyboard.press("Enter");
  }

  await expect(status).toHaveText("Cats win!");
  await expect(cells.nth(2)).toBeFocused();
  await moveTo("Tab", 3);
  await expect(cells.nth(5)).toBeFocused();
  await expect(cells.nth(5)).toBeDisabled();
  await page.keyboard.press("Space");
  await expect(cells.nth(5)).toHaveAccessibleName("Row 2, column 3, empty");
  await expect(status).toHaveText("Cats win!");

  await moveTo("Tab", 4);
  await expect(newGame).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(cells.nth(0)).toBeFocused();
  await expect(board.getByRole("button", { name: /, empty$/ })).toHaveCount(9);
  await expect(status).toHaveText("Cats' turn");
});

test.describe("phone-sized touch play", () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });

  test("resets mid-round, plays a draw, and resets again", async ({ page }) => {
    await page.goto("/");

    const board = page.getByRole("group", { name: "Tic-tac-toe board" });
    const cells = board.getByRole("button");
    const status = page.getByRole("status");
    const newGame = page.getByRole("button", { name: "New Game" });

    await cells.nth(4).tap();
    await expect(status).toHaveText("Dogs' turn");
    await newGame.tap();
    await expect(board.getByRole("button", { name: /, empty$/ })).toHaveCount(9);
    await expect(status).toHaveText("Cats' turn");

    for (const index of [0, 1, 2, 4, 7, 5, 3, 6, 8]) {
      await cells.nth(index).tap();
    }

    await expect(status).toHaveText("It's a draw!");
    await expect(board.getByRole("button", { name: /, winning tile$/ })).toHaveCount(0);
    await newGame.tap();
    await expect(cells.nth(0)).toBeFocused();
    await expect(board.getByRole("button", { name: /, empty$/ })).toHaveCount(9);
    await expect(status).toHaveText("Cats' turn");
  });

  test("uses the extra height on tall portrait phones for game spacing", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");

    const sections = [
      page.getByRole("region", { name: "Scoreboard" }),
      page.getByRole("status"),
      page.getByRole("group", { name: "Tic-tac-toe board" }),
      page.getByRole("button", { name: "New Game" }),
    ];

    for (const viewport of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      const layout = await Promise.all(sections.map((section) => section.evaluate((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return { top, bottom };
      })));

      for (let index = 1; index < layout.length; index++) {
        expect(layout[index].top - layout[index - 1].bottom).toBeGreaterThanOrEqual(16);
      }

      const spaceBelowControls = viewport.height - layout[layout.length - 1].bottom;
      expect(spaceBelowControls).toBeGreaterThanOrEqual(60);
      expect(spaceBelowControls).toBeLessThanOrEqual(150);
      await expect(page.getByRole("button", { name: "Reset Scores" })).toBeInViewport({ ratio: 1 });
      const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(pageHeight).toBe(viewport.height);
    }
  });
});

test("highlights the winning line across themes until a new round starts", async ({ page }) => {
  await page.goto("/");

  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const cells = board.getByRole("button");
  const winningCells = board.getByRole("button", { name: /, winning tile$/ });
  const scoreboard = page.getByRole("region", { name: "Scoreboard" }).locator("dl");
  const themePicker = page.getByRole("combobox", { name: "Theme" });

  for (const index of [0, 3, 1, 4, 2]) {
    await cells.nth(index).click();
  }

  for (const { id, label } of themes) {
    await test.step(label, async () => {
      await themePicker.selectOption(id);
      await expect(page.getByRole("status")).toHaveText("Cats win!");
      await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*0\s*Draws\s*0$/);
      await expect(winningCells).toHaveCount(3);
      for (const index of [0, 1, 2]) {
        await expect(cells.nth(index)).toHaveAccessibleName(`Row 1, column ${index + 1}, Cat, winning tile`);
      }

      const styles = await cells.evaluateAll((squares) => squares.map((square) => ({
        shadow: getComputedStyle(square).boxShadow,
        background: getComputedStyle(square).backgroundColor,
        marker: getComputedStyle(square, "::after").content,
      })));
      expect(styles[0].shadow).not.toBe(styles[3].shadow);
      expect(styles[0].background).not.toBe(styles[3].background);
      expect(styles[0].marker).toBe("none");
    });
  }

  await page.getByRole("button", { name: "Reset Scores" }).click();
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*0$/);
  await expect(winningCells).toHaveCount(3);

  await page.getByRole("button", { name: "New Game" }).click();
  await expect(winningCells).toHaveCount(0);
  await expect(board.getByRole("button", { name: /, empty$/ })).toHaveCount(9);
});

test("shows the draw announcement with both players and clears it for a new round", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const cells = board.getByRole("button");
  const announcement = page.locator('.winner-announcement[data-result="draw"]');
  const scoreboard = page.getByRole("region", { name: "Scoreboard" }).locator("dl");

  for (const index of [0, 1, 2, 4, 7, 5, 3, 6, 8]) {
    await cells.nth(index).click();
  }

  await expect(page.getByRole("status")).toHaveText("It's a draw!");
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*1$/);
  await expect(announcement).toBeVisible();
  await expect(announcement).toHaveText("It's a draw!");
  await expect(announcement).toHaveAttribute("aria-hidden", "true");
  await expect(announcement.locator('[data-player="cat"] .player-mark')).toBeVisible();
  await expect(announcement.locator('[data-player="dog"] .player-mark')).toBeVisible();
  await expect(announcement.locator(".winner-confetti, .party-hat")).toHaveCount(0);
  await expect(board.getByRole("button", { name: /, winning tile$/ })).toHaveCount(0);

  const duration = await announcement.evaluate(async (panel) => {
    const animation = panel.getAnimations()[0];
    if (!animation) throw new Error("The draw announcement has no animation");
    animation.pause();
    await animation.ready;
    const endTime = animation.effect?.getComputedTiming().endTime;
    animation.finish();
    return endTime;
  });
  expect(duration).toBeGreaterThanOrEqual(4500);
  expect(duration).toBeLessThanOrEqual(5500);
  await expect(announcement).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("It's a draw!");

  await page.getByRole("button", { name: "New Game" }).click();
  await expect(announcement).toHaveCount(0);
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*1$/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const index of [0, 1, 2, 4, 7, 5, 3, 6, 8]) {
    await cells.nth(index).click();
  }
  await expect(announcement).toBeVisible();
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*2$/);
  const motion = await announcement.locator(".player-mark").evaluateAll((marks) =>
    marks.flatMap((mark) => mark.getAnimations()).length,
  );
  expect(motion).toBe(0);
  await page.getByRole("button", { name: "New Game" }).click();
  await expect(announcement).toHaveCount(0);
});

test("pulses only the winning marks while keeping the board steady", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const cells = board.getByRole("button");
  const winningCells = board.getByRole("button", { name: /, winning tile$/ });
  const tileBounds = () => cells.evaluateAll((squares) => squares.map((square) => {
    const { x, y, width, height } = square.getBoundingClientRect();
    return { x, y, width, height };
  }));

  for (const index of [0, 3, 1, 4]) {
    await cells.nth(index).click();
  }
  const originalBounds = await tileBounds();
  await cells.nth(2).click();
  await expect(winningCells).toHaveCount(3);

  const pulseSamples = await cells.evaluateAll((squares) => Promise.all(squares.map(async (square) => {
    const mark = square.querySelector(".player-mark");
    const pulse = mark?.getAnimations()[0];
    if (!mark || !pulse) return null;

    pulse.pause();
    await pulse.ready;
    const duration = pulse.effect?.getComputedTiming().duration;
    if (typeof duration !== "number" || duration <= 0) throw new Error("A pulse needs a measurable duration");

    const widths = [0, 0.5, 1].map((fraction) => {
      pulse.currentTime = duration * fraction;
      return mark.getBoundingClientRect().width;
    });
    pulse.currentTime = duration / 2;
    return widths;
  })));

  expect(pulseSamples.flatMap((sample, index) => sample ? [index] : [])).toEqual([0, 1, 2]);
  for (const sample of pulseSamples) {
    if (!sample) continue;
    const [resting, expanded, returned] = sample;
    expect(expanded).toBeGreaterThan(resting);
    expect(returned).toBeCloseTo(resting);
  }
  expect(await tileBounds()).toEqual(originalBounds);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(winningCells).toHaveCount(3);
  await expect.poll(() => board.locator(".player-mark").evaluateAll((marks) =>
    marks.flatMap((mark) => mark.getAnimations()).length,
  )).toBe(0);
  const firstTileShadow = await cells.nth(0).evaluate((tile) => getComputedStyle(tile).boxShadow);
  const otherTileShadow = await cells.nth(3).evaluate((tile) => getComputedStyle(tile).boxShadow);
  expect(firstTileShadow).not.toBe(otherTileShadow);
});

test("brings the winner from the status to the center and then hides the announcement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const cells = board.getByRole("button");
  const status = page.getByRole("status");
  const announcement = page.locator(".winner-announcement");

  for (const index of [0, 3, 1, 4, 2]) {
    await cells.nth(index).click();
  }

  await expect(status).toHaveText("Cats win!");
  await expect(announcement).toHaveText("Cats win!");
  await expect(announcement).toHaveAttribute("aria-hidden", "true");

  const flight = await announcement.evaluate(async (panel) => {
    const animation = panel.getAnimations()[0];
    if (!animation) throw new Error("The winner announcement has no animation");
    animation.pause();
    await animation.ready;

    const measure = () => {
      const { x, y, width, height } = panel.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2, width };
    };
    animation.currentTime = 0;
    const start = measure();
    animation.currentTime = 950;
    const centered = measure();
    return { start, centered, duration: animation.effect?.getComputedTiming().endTime };
  });

  const statusBox = await status.boundingBox();
  if (!statusBox) throw new Error("The regular winner status is hidden");
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("The browser viewport has no size");
  expect(flight.start.x).toBeCloseTo(statusBox.x + statusBox.width / 2, 0);
  expect(flight.start.y).toBeCloseTo(statusBox.y + statusBox.height / 2, 0);
  expect(flight.centered.x).toBeCloseTo(viewport.width / 2, 0);
  expect(flight.centered.y).toBeCloseTo(viewport.height / 2, 0);
  expect(flight.centered.width).toBeGreaterThan(flight.start.width);
  expect(flight.duration).toBeGreaterThanOrEqual(4500);
  expect(flight.duration).toBeLessThanOrEqual(5500);

  await announcement.evaluate((panel) => panel.getAnimations()[0].finish());
  await expect(announcement).toBeHidden();
  await expect(status).toHaveText("Cats win!");
  await expect(board.getByRole("button", { name: /, winning tile$/ })).toHaveCount(3);
});

test("shows the Dogs winner in the center without travel when motion is reduced", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const cells = page.getByRole("group", { name: "Tic-tac-toe board" }).getByRole("button");
  const announcement = page.locator(".winner-announcement");
  for (const index of [0, 3, 1, 4, 8, 5]) {
    await cells.nth(index).click();
  }

  await expect(announcement).toBeVisible();
  await expect(announcement).toHaveText("Dogs win!");
  const box = await announcement.boundingBox();
  if (!box) throw new Error("The reduced-motion winner announcement is hidden");
  expect(box.x + box.width / 2).toBeCloseTo(195, 0);
  expect(box.y + box.height / 2).toBeCloseTo(422, 0);

  await page.getByRole("button", { name: "New Game" }).click();
  await expect(announcement).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Cats' turn");
});

test("shows a wide winner announcement with confetti that respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const cells = page.getByRole("group", { name: "Tic-tac-toe board" }).getByRole("button");
  for (const index of [0, 3, 1, 4, 2]) {
    await cells.nth(index).click();
  }

  const panel = page.locator(".winner-announcement");
  const confetti = panel.locator(".winner-confetti span");
  await expect(panel).toHaveAttribute("aria-hidden", "true");
  expect(await confetti.count()).toBeGreaterThan(5);

  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    const geometry = await panel.evaluate(async (element) => {
      const animation = element.getAnimations()[0];
      animation.pause();
      await animation.ready;
      animation.currentTime = 950;
      const { width, height, left, right } = element.getBoundingClientRect();
      return { width, height, left, right };
    });
    expect(geometry.width).toBeGreaterThan(geometry.height);
    expect(geometry.left).toBeGreaterThanOrEqual(0);
    expect(geometry.right).toBeLessThanOrEqual(viewport.width);
  }

  const pieces = await confetti.evaluateAll((elements) => elements.map((element) => ({
    left: getComputedStyle(element).left,
    animated: element.getAnimations().length > 0,
  })));
  expect(pieces.every((piece) => piece.animated)).toBe(true);
  expect(new Set(pieces.map((piece) => piece.left)).size).toBeGreaterThan(5);

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await confetti.evaluateAll((elements) => elements.flatMap((element) => element.getAnimations()).length)).toBe(0);
  await expect(page.getByRole("status")).toHaveText("Cats win!");
  await page.getByRole("button", { name: "New Game" }).click();
  await expect(panel).toHaveCount(0);
});

test("serves an SVG browser-tab icon", async ({ page }) => {
  await page.goto("/");

  const href = await page.locator('head link[rel="icon"]').getAttribute("href");
  if (href === null) throw new Error("The tab icon link has no URL");

  expect(href).toMatch(/^\/icon(?:\.svg)?(?:\?|$)/);
  const icon = await page.request.get(href);
  expect(icon.ok()).toBe(true);
  expect(icon.headers()["content-type"]).toMatch(/^image\/svg\+xml\b/);
  expect(await icon.text()).toMatch(/<svg\b/);
});

test("keeps, resets, and clears the three scores at the right time", async ({ page }) => {
  await page.goto("/");

  const scoreboard = page.getByRole("region", { name: "Scoreboard" }).locator("dl");
  const cells = page.getByRole("group", { name: "Tic-tac-toe board" }).getByRole("button");
  const newGame = page.getByRole("button", { name: "New Game" });

  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*0$/);
  await cells.nth(0).click();
  await newGame.click();
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*0$/);

  for (const index of [0, 3, 1, 4, 2]) {
    await cells.nth(index).click();
  }
  await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*0\s*Draws\s*0$/);
  await cells.nth(8).press("Enter");
  await newGame.click();
  await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*0\s*Draws\s*0$/);

  for (const index of [0, 3, 1, 4, 8, 5]) {
    await cells.nth(index).click();
  }
  await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*1\s*Draws\s*0$/);
  await newGame.click();

  for (const index of [0, 1, 2, 4, 7, 5, 3, 6, 8]) {
    await cells.nth(index).click();
  }
  await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*1\s*Draws\s*1$/);
  await newGame.click();
  await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*1\s*Draws\s*1$/);

  await cells.nth(0).click();
  await page.getByRole("button", { name: "Reset Scores" }).click();
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*0$/);
  await expect(cells.nth(0)).toHaveAccessibleName("Row 1, column 1, Cat");
  await expect(page.getByRole("status")).toHaveText("Dogs' turn");

  for (const index of [3, 1, 4, 2]) {
    await cells.nth(index).click();
  }
  await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*0\s*Draws\s*0$/);
  await page.reload();
  await expect(scoreboard).toHaveText(/^Cats\s*0\s*Dogs\s*0\s*Draws\s*0$/);
});

test("switches artwork and marks without interrupting the match", async ({ page }) => {
  await page.goto("/");

  const themePicker = page.getByRole("combobox", { name: "Theme" });
  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const cells = board.getByRole("button");
  const scoreboard = page.getByRole("region", { name: "Scoreboard" }).locator("dl");
  const status = page.getByRole("status");

  await expect(themePicker).toHaveValue(defaultTheme);
  await expect(themePicker.getByRole("option")).toHaveText(themes.map(({ label }) => label));

  for (const index of [0, 3, 1, 4, 2]) {
    await cells.nth(index).click();
  }
  await expect(status).toHaveText("Cats win!");
  await page.getByRole("button", { name: "New Game" }).click();
  await cells.nth(4).click();
  await cells.nth(0).click();

  const colors = new Set<string>();
  await themePicker.focus();
  for (const { id } of [...themes.slice(1), themes[0]]) {
    await themePicker.selectOption(id);
    await expect(themePicker).toHaveValue(id);
    await expect(themePicker).toBeFocused();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);

    const appearance = await page.locator("body").evaluate((body) => ({
      color: getComputedStyle(body).backgroundColor,
      artwork: getComputedStyle(body, "::before").backgroundImage,
    }));
    const artworkPath = `/${id}.webp`;
    expect(appearance.artwork).toContain(artworkPath);
    expect((await page.request.head(artworkPath)).ok()).toBe(true);
    colors.add(appearance.color);

    await expect(cells.nth(0)).toHaveAccessibleName("Row 1, column 1, Dog");
    await expect(cells.nth(4)).toHaveAccessibleName("Row 2, column 2, Cat");
    await expect(board.locator("[data-mark-theme]").filter({ visible: true })).toHaveCount(2);
    await expect(board.locator(`[data-mark-theme="${id}"]`).filter({ visible: true })).toHaveCount(2);
    await expect(status).toHaveText("Cats' turn");
    await expect(scoreboard).toHaveText(/^Cats\s*1\s*Dogs\s*0\s*Draws\s*0$/);
  }
  expect(colors.size).toBe(themes.length);

  await cells.nth(1).click();
  await expect(cells.nth(1)).toHaveAccessibleName("Row 1, column 2, Cat");
  await expect(status).toHaveText("Dogs' turn");
  await themePicker.selectOption(themes[1].id);
  await page.reload();
  await expect(themePicker).toHaveValue(defaultTheme);
  await expect(page.locator("html")).toHaveAttribute("data-theme", defaultTheme);
});

test.describe("theme layouts", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("keeps the game and theme picker usable across screen sizes", async ({ page }) => {
    const viewports = [
      { width: 390, height: 600 },
      { width: 960, height: 1440 },
      { width: 1280, height: 560 },
    ];
    await page.setViewportSize(viewports[0]);
    await page.goto("/");

    const themePicker = page.getByRole("combobox", { name: "Theme" });
    const board = page.getByRole("group", { name: "Tic-tac-toe board" });
    const cells = board.getByRole("button");
    const newGame = page.getByRole("button", { name: "New Game" });
    const resetScores = page.getByRole("button", { name: "Reset Scores" });
    const controls = cells.or(themePicker).or(newGame).or(resetScores);
    const sections = [
      page.getByRole("heading", { name: "Paw-Tac-Toe" }),
      page.getByRole("region", { name: "Scoreboard" }),
      page.getByRole("status"),
      board,
      themePicker,
      newGame,
      resetScores,
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      for (const { id, label } of themes) {
        await test.step(`${label} at ${viewport.width} × ${viewport.height}`, async () => {
          await themePicker.selectOption(id);
          const size = await board.evaluate((element) => ({
            boardWidth: element.clientWidth,
            boardHeight: element.clientHeight,
            width: document.documentElement.scrollWidth,
            height: document.documentElement.scrollHeight,
          }));
          expect(size.boardHeight).toBe(size.boardWidth);
          expect({ width: size.width, height: size.height }).toEqual(viewport);

          for (const section of sections) {
            await expect(section).toBeInViewport({ ratio: 1 });
          }

          const targetSizes = await controls.evaluateAll((elements) => elements.map((element) => {
            const { width, height } = element.getBoundingClientRect();
            return Math.min(width, height);
          }));
          expect(targetSizes).toHaveLength(12);
          expect(Math.min(...targetSizes)).toBeGreaterThanOrEqual(44);
        });
      }
    }

    await page.setViewportSize(viewports[0]);
    await cells.first().tap();
    await expect(cells.first()).toHaveAccessibleName("Row 1, column 1, Cat");
  });
});

for (const { width, height, fitHeight } of [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 390, height: 600, fitHeight: true },
  { width: 667, height: 375, fitHeight: true },
  { width: 844, height: 390, fitHeight: true },
  { width: 768, height: 540, fitHeight: true },
  { width: 768, height: 640 },
  { width: 879, height: 640 },
  { width: 1280, height: 640 },
]) {
  test(`fits a ${width} × ${height} viewport with square board and touch-sized controls`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");

    const board = page.getByRole("group", { name: "Tic-tac-toe board" });
    const cells = await board.getByRole("button").all();
    const newGame = page.getByRole("button", { name: "New Game" });
    const resetScores = page.getByRole("button", { name: "Reset Scores" });

    const dimensions = await board.evaluate((element) => ({
      boardWidth: element.clientWidth,
      boardHeight: element.clientHeight,
      pageWidth: document.documentElement.scrollWidth,
      pageHeight: document.documentElement.scrollHeight,
    }));

    expect(dimensions.boardHeight).toBe(dimensions.boardWidth);
    expect(dimensions.pageWidth).toBeLessThanOrEqual(width);
    if (fitHeight) expect(dimensions.pageHeight).toBeLessThanOrEqual(height);

    for (const control of [...cells, newGame, resetScores]) {
      const size = await control.evaluate((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { width, height };
      });

      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
    }

    await expect(page.getByRole("heading", { name: "Paw-Tac-Toe" })).toBeInViewport({ ratio: 1 });
    await expect(board).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("region", { name: "Scoreboard" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
    await expect(newGame).toBeInViewport({ ratio: 1 });
    await expect(resetScores).toBeInViewport({ ratio: 1 });
  });
}

test.describe("tablet touch play", () => {
  test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true });

  test("uses portrait space for the board and keeps a round in progress on rotation", async ({ page }) => {
    await page.goto("/");

    const board = page.getByRole("group", { name: "Tic-tac-toe board" });
    const firstCell = board.getByRole("button").first();
    await firstCell.tap();

    for (const [width, height, minBoardWidth] of [[656, 944, 380], [768, 1024, 400], [1024, 768, 380], [1024, 1366, 510]]) {
      await page.setViewportSize({ width, height });
      await expect(firstCell).toHaveAccessibleName("Row 1, column 1, Cat");
      await expect(page.getByRole("status")).toHaveText("Dogs' turn");

      const size = await board.evaluate((element) => ({
        boardWidth: element.clientWidth,
        boardHeight: element.clientHeight,
        documentWidth: document.documentElement.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
      }));
      expect(size.boardWidth).toBeGreaterThanOrEqual(minBoardWidth);
      expect(size.boardHeight).toBe(size.boardWidth);
      expect(size.documentWidth).toBe(width);
      expect(size.documentHeight).toBe(height);

      await expect(board).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("region", { name: "Scoreboard" })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("button", { name: "New Game" })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("button", { name: "Reset Scores" })).toBeInViewport({ ratio: 1 });
    }
  });

  test("keeps the scores and status readable with room between them on large portrait tablets", async ({ page }) => {
    await page.setViewportSize({ width: 960, height: 1440 });
    await page.goto("/");

    const score = page.getByRole("region", { name: "Scoreboard" });
    const status = page.getByRole("status");
    const board = page.getByRole("group", { name: "Tic-tac-toe board" });
    const scoreLabels = await score.locator("dt").evaluateAll((labels) =>
      labels.map((label) => Number.parseFloat(getComputedStyle(label).fontSize)),
    );
    expect(scoreLabels).toHaveLength(3);
    expect(Math.min(...scoreLabels)).toBeGreaterThanOrEqual(16);

    const layout = await Promise.all([score, status, board].map((section) => section.evaluate((element) => {
      const { top, bottom, height } = element.getBoundingClientRect();
      return { top, bottom, height };
    })));
    const [scoreBox, statusBox, boardBox] = layout;
    expect(scoreBox.height).toBeGreaterThanOrEqual(48);
    expect(statusBox.height).toBeGreaterThanOrEqual(52);
    expect(statusBox.top - scoreBox.bottom).toBeGreaterThanOrEqual(26);
    expect(boardBox.top - statusBox.bottom).toBeGreaterThanOrEqual(26);
    await expect(board).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "New Game" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Reset Scores" })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(1440);
  });
});

test("keeps the full game visible without scrolling while resizing a desktop window", async ({ page }) => {
  const reportedSize = { width: 1512, height: 728 };
  await page.setViewportSize(reportedSize);
  await page.goto("/");

  const board = page.getByRole("group", { name: "Tic-tac-toe board" });
  const elements = [
    page.getByRole("heading", { name: "Paw-Tac-Toe" }),
    page.getByRole("region", { name: "Scoreboard" }),
    page.getByRole("status"),
    board,
    page.getByRole("button", { name: "New Game" }),
    page.getByRole("button", { name: "Reset Scores" }),
  ];

  for (const viewport of [reportedSize, { width: 1280, height: 560 }, reportedSize]) {
    await page.setViewportSize(viewport);

    const documentSize = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
    }));
    expect(documentSize, `${viewport.width} × ${viewport.height} document size`).toEqual(viewport);

    for (const element of elements) {
      await expect(element).toBeInViewport({ ratio: 1 });
    }

    for (const cell of await board.getByRole("button").all()) {
      const size = await cell.evaluate((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { width, height };
      });
      expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);
      expect(Math.abs(size.width - size.height)).toBeLessThan(1);
    }
  }
});

test("can scroll to the controls with the keyboard in a very short desktop window", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 300 });
  await page.goto("/");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "Theme" })).toBeFocused();
  const resetScores = page.getByRole("button", { name: "Reset Scores" });
  for (let tab = 0; tab < 11; tab++) {
    await page.keyboard.press("Tab");
  }

  await expect(resetScores).toBeFocused();
  await expect(resetScores).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});
