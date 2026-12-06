import { expect, test } from "@playwright/test";
import { BugBoardPage, type BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];
let noMatchQuery = "";

test.beforeEach(async ({ page }) => {
  const runId = newRunId();
  noMatchQuery = `NoMatch-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard no-results Alpha ${runId}`),
    createBugFixture(`SearchBoard no-results Beta ${runId}`),
  ];
  await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(new BugBoardPage(page), fixtures);
});

test("should-show-no-bugs-matched-for-unique-query", async ({ page }) => {
  const board = new BugBoardPage(page);
  await board.searchFor(noMatchQuery);

  await expect(board.noResultsMessage).toBeVisible();
  await expect(board.openBugRows).toHaveCount(0);
  for (const fixture of fixtures) {
    await expect(board.bugRow(fixture.title)).toHaveCount(0);
  }
});
