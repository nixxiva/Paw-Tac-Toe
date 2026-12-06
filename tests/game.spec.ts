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

    await expect(status).toHaveText("It's a draw.");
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
