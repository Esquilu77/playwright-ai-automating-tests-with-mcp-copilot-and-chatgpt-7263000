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
  query = `SearchSort-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard ${query} Alpha`),
    createBugFixture(`SearchBoard ${query} Zulu`),
    createBugFixture(`SearchBoard unrelated ${runId}`),
  ];
  await loginAndCreateBugs(page, loginPage, bugBoardPage, fixtures);
});

test.afterEach(async ({ bugBoardPage }) => {
  await cleanupBugs(bugBoardPage, fixtures);
});

test("should-preserve-title-sort-while-filtering", async ({ bugBoardPage: board }) => {
  await board.sortByTitle();
  await expect(board.titleHeader).toContainText("↑");

  const sortedTitles = await board.visibleBugTitles();
  const alphaIndex = sortedTitles.indexOf(fixtures[0].title);
  const zuluIndex = sortedTitles.indexOf(fixtures[1].title);
  expect(alphaIndex).toBeGreaterThanOrEqual(0);
  expect(zuluIndex).toBeGreaterThan(alphaIndex);

  await board.searchFor(query);

  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[2].title)).toHaveCount(0);
  await expect(board.titleHeader).toContainText("↑");

  const filteredTitles = await board.visibleBugTitles();
  expect(filteredTitles.indexOf(fixtures[0].title)).toBeLessThan(
    filteredTitles.indexOf(fixtures[1].title)
  );
});
