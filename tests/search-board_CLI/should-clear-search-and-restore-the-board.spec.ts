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
  query = `SearchClear-${runId}`;
  fixtures = [
    createBugFixture(`SearchBoard ${query} Alpha`),
    createBugFixture(`SearchBoard ${query} Beta`),
    createBugFixture(`SearchBoard unrelated ${runId}`),
  ];
  await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(page, fixtures);
});

test("should-clear-search-and-restore-the-board", async ({ page }) => {
  const board = new BugBoardPage(page);
  const search = searchField(page);
  const clearButton = page.getByRole("button", { name: "Clear search" });

  await search.fill(query);
  await expect(board.bugRow(fixtures[0].title)).toBeVisible();
  await expect(board.bugRow(fixtures[1].title)).toBeVisible();
  await expect(board.bugRow(fixtures[2].title)).toHaveCount(0);
  await expect(clearButton).toBeVisible();

  await clearButton.click();

  await expect(search).toHaveValue("");
  for (const fixture of fixtures) {
    await expect(board.bugRow(fixture.title)).toBeVisible();
  }
  await expect(page.getByText("No bugs matched.", { exact: true })).toHaveCount(
    0
  );
  await expect(clearButton).toBeHidden();
});
