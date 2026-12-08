import { expect, test } from "../fixtures/page-fixtures";
import type { BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];
let noMatchQuery = "";

test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
  const runId = newRunId();
  noMatchQuery = `NoMatch-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard no-results Alpha ${runId}`),
    createBugFixture(`SearchBoard no-results Beta ${runId}`),
  ];
  await loginAndCreateBugs(page, loginPage, bugBoardPage, fixtures);
});

test.afterEach(async ({ bugBoardPage }) => {
  await cleanupBugs(bugBoardPage, fixtures);
});

test("should-show-no-bugs-matched-for-unique-query", async ({ bugBoardPage: board }) => {
  await board.searchFor(noMatchQuery);

  await expect(board.noResultsMessage).toBeVisible();
  await expect(board.openBugRows).toHaveCount(0);
  for (const fixture of fixtures) {
    await expect(board.bugRow(fixture.title)).toHaveCount(0);
  }
});
