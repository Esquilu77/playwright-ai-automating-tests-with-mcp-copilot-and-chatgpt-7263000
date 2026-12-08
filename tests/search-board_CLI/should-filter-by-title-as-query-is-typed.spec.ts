import { expect, test } from "../fixtures/page-fixtures";
import type { BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];
let query = "";

test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
  const runId = newRunId();
  query = `SearchFilter-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard ${query} Alpha`),
    createBugFixture(`SearchBoard ${query} Beta`),
    createBugFixture(
      `SearchBoard unrelated ${runId}`,
      `This description contains ${query}, but its title does not.`
    ),
  ];
  await loginAndCreateBugs(page, loginPage, bugBoardPage, fixtures);
});

test.afterEach(async ({ bugBoardPage }) => {
  await cleanupBugs(bugBoardPage, fixtures);
});

test("should-filter-by-title-as-query-is-typed", async ({ bugBoardPage: board }) => {
  await board.typeSearch(query);

  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[2].title)).toHaveCount(0);
  await expect(board.noResultsMessage).toHaveCount(0);
});
