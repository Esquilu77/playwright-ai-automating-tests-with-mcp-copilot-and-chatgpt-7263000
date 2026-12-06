import { expect, test } from "@playwright/test";
import { BugBoardPage, type BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
  searchField,
  visibleBugTitles,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];
let query = "";

test.beforeEach(async ({ page }) => {
  const runId = newRunId();
  query = `SearchSort-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard ${query} Alpha`),
    createBugFixture(`SearchBoard ${query} Zulu`),
    createBugFixture(`SearchBoard unrelated ${runId}`),
  ];
  await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(page, fixtures);
});

test("should-preserve-title-sort-while-filtering", async ({ page }) => {
  const board = new BugBoardPage(page);
  const titleHeader = page.getByRole("columnheader", { name: "Title" });

  await page.getByRole("button", { name: "Title", exact: true }).click();
  await expect(titleHeader).toContainText("↑");

  const sortedTitles = await visibleBugTitles(page);
  const alphaIndex = sortedTitles.indexOf(fixtures[0].title);
  const zuluIndex = sortedTitles.indexOf(fixtures[1].title);
  expect(alphaIndex).toBeGreaterThanOrEqual(0);
  expect(zuluIndex).toBeGreaterThan(alphaIndex);

  await searchField(page).fill(query);

  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[2].title)).toHaveCount(0);
  await expect(titleHeader).toContainText("↑");

  const filteredTitles = await visibleBugTitles(page);
  expect(filteredTitles.indexOf(fixtures[0].title)).toBeLessThan(
    filteredTitles.indexOf(fixtures[1].title)
  );
});
