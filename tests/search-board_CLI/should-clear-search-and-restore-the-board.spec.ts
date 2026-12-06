import { expect, test } from "@playwright/test";
import { BugBoardPage, type BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];
let query = "";

test.beforeEach(async ({ page }) => {
  const runId = newRunId();
  query = `SearchClear-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard ${query} Alpha`),
    createBugFixture(`SearchBoard ${query} Beta`),
    createBugFixture(`SearchBoard unrelated ${runId}`),
  ];
  await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(new BugBoardPage(page), fixtures);
});

test("should-clear-search-and-restore-the-board", async ({ page }) => {
  const board = new BugBoardPage(page);

  await board.searchFor(query);
  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[2].title)).toHaveCount(0);
  await expect(board.clearSearchButton).toBeVisible();

  await board.clickClearSearch();

  await expect(board.searchField).toHaveValue("");
  for (const fixture of fixtures) {
    await expect(board.bugRow(fixture.title)).toBeVisible();
  }
  await expect(board.noResultsMessage).toHaveCount(0);
  await expect(board.clearSearchButton).toBeHidden();
});
