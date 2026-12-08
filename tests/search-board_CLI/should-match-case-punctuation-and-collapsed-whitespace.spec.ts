import { expect, test } from "../fixtures/page-fixtures";
import type { BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];

test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
  const runId = newRunId();
  fixtures = [
    createBugFixture(`SearchBoard Login fails ${runId}`),
    createBugFixture(`SearchBoard Issue with log-in ${runId}`),
    createBugFixture(`SearchBoard Double   spacing ${runId}`),
    createBugFixture(`SearchBoard Single spacing ${runId}`),
    createBugFixture(`SearchBoard unrelated ${runId}`),
  ];
  await loginAndCreateBugs(page, loginPage, bugBoardPage, fixtures);
});

test.afterEach(async ({ bugBoardPage }) => {
  await cleanupBugs(bugBoardPage, fixtures);
});

test("should-match-case-punctuation-and-collapsed-whitespace", async ({
  bugBoardPage: board,
}) => {

  await board.searchFor("LOGIN");
  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[4].title)).toHaveCount(0);

  await board.searchFor("Double spacing");
  await expect(board.bugRow(fixtures[2].title)).toBeVisible();
  await expect(board.bugRow(fixtures[4].title)).toHaveCount(0);

  await board.searchFor("single    spacing");
  await expect(board.bugRow(fixtures[3].title)).toBeVisible();
  await expect(board.bugRow(fixtures[4].title)).toHaveCount(0);

  await board.searchFor("log-in");
  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
});
