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
  await cleanupBugs(page, fixtures);
});

test("should-show-no-bugs-matched-for-unique-query", async ({ page }) => {
  const board = new BugBoardPage(page);
  await searchField(page).fill(noMatchQuery);

  await expect(
    page.getByText("No bugs matched.", { exact: true })
  ).toBeVisible();
  await expect(
    page
      .getByRole("table", { name: "Bugs" })
      .getByRole("rowgroup")
      .nth(1)
      .getByRole("button")
  ).toHaveCount(0);
  for (const fixture of fixtures) {
    await expect(board.bugRow(fixture.title)).toHaveCount(0);
  }
});
