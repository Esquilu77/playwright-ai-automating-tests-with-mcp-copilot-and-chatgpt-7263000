import { expect, test } from "@playwright/test";
import { BugBoardPage, type BugFixture } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
  searchField,
} from "./search-board-test-helpers";

let fixtures: BugFixture[] = [];

test.beforeEach(async ({ page }) => {
  const runId = newRunId();
  fixtures = [
    createBugFixture(`SearchBoard Login fails ${runId}`),
    createBugFixture(`SearchBoard Issue with log-in ${runId}`),
    createBugFixture(`SearchBoard Double   spacing ${runId}`),
    createBugFixture(`SearchBoard Single spacing ${runId}`),
    createBugFixture(`SearchBoard unrelated ${runId}`),
  ];
  await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(page, fixtures);
});

test("should-match-case-punctuation-and-collapsed-whitespace", async ({
  page,
}) => {
  const board = new BugBoardPage(page);
  const search = searchField(page);

  await search.fill("LOGIN");
  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[4].title)).toHaveCount(0);

  await search.fill("Double spacing");
  await expect(board.bugRow(fixtures[2].title)).toBeVisible();
  await expect(board.bugRow(fixtures[4].title)).toHaveCount(0);

  await search.fill("single    spacing");
  await expect(board.bugRow(fixtures[3].title)).toBeVisible();
  await expect(board.bugRow(fixtures[4].title)).toHaveCount(0);

  await search.fill("log-in");
  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
});
