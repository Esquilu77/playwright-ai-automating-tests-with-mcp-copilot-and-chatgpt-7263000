import { expect, test } from "@playwright/test";
import { BugBoardPage } from "../pages/bug-board-page";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
  searchField,
  visibleBugIds,
} from "./search-board-test-helpers";
import type { BugFixture } from "../pages/bug-board-page";

let fixtures: BugFixture[] = [];
let initialBugIds: string[] = [];

test.beforeEach(async ({ page }) => {
  const runId = newRunId();
  fixtures = [
    createBugFixture(`SearchBoard blank Alpha ${runId}`),
    createBugFixture(`SearchBoard blank Beta ${runId}`),
  ];
  initialBugIds = await loginAndCreateBugs(page, fixtures);
});

test.afterEach(async ({ page }) => {
  await cleanupBugs(page, fixtures);
});

test("should-show-all-bugs-when-search-is-blank", async ({ page }) => {
  const board = new BugBoardPage(page);
  const fixtureIds = await Promise.all(
    fixtures.map(async (fixture) => (await board.readBugRow(fixture.title)).id)
  );

  await expect(searchField(page)).toHaveValue("");
  await expect(await visibleBugIds(page)).toEqual(
    expect.arrayContaining([...initialBugIds, ...fixtureIds])
  );
  await expect(page.getByText("No bugs matched.", { exact: true })).toHaveCount(
    0
  );
});
