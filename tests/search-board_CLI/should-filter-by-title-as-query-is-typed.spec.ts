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
let query = "";

test.beforeEach(async ({ page }) => {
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
  await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(page, fixtures);
});

test("should-filter-by-title-as-query-is-typed", async ({ page }) => {
  const board = new BugBoardPage(page);
  await searchField(page).pressSequentially(query);

  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[2].title)).toHaveCount(0);
  await expect(page.getByText("No bugs matched.", { exact: true })).toHaveCount(
    0
  );
});
