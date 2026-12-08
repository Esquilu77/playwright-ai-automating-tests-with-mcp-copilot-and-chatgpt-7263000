import { expect, test } from "../fixtures/page-fixtures";
import {
  cleanupBugs,
  createBugFixture,
  loginAndCreateBugs,
  newRunId,
} from "./search-board-test-helpers";
import type { BugFixture } from "../pages/bug-board-page";

let fixtures: BugFixture[] = [];
let initialBugIds: string[] = [];

test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
  const runId = newRunId();
  fixtures = [
    createBugFixture(`SearchBoard blank Alpha ${runId}`),
    createBugFixture(`SearchBoard blank Beta ${runId}`),
  ];
  initialBugIds = await loginAndCreateBugs(page, loginPage, bugBoardPage, fixtures);
});

test.afterEach(async ({ bugBoardPage }) => {
  await cleanupBugs(bugBoardPage, fixtures);
});

test("should-show-all-bugs-when-search-is-blank", async ({ bugBoardPage: board }) => {
  const fixtureIds = await Promise.all(
    fixtures.map(async (fixture) => (await board.readBugRow(fixture.title)).id)
  );

  await expect(board.searchField).toHaveValue("");
  await expect
    .poll(() => board.visibleBugIds())
    .toEqual(expect.arrayContaining([...initialBugIds, ...fixtureIds]));
  await expect(board.noResultsMessage).toHaveCount(0);
});
