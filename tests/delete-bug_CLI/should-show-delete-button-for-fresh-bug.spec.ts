import { expect, test } from "../fixtures/page-fixtures";
import {
  cleanupDeleteBug,
  createDeleteBugFixture,
  prepareDeleteBug,
} from "./delete-bug-test-helpers";

const bug = createDeleteBugFixture("show-delete-button");

// spec: specs/testing/delete-bug_CLI.md
// seed: tests/seed.spec.ts
test.describe("Delete bug", () => {
  test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
    await prepareDeleteBug(page, loginPage, bugBoardPage, bug);
  });

  test.afterEach(async ({ bugBoardPage }) => {
    await cleanupDeleteBug(bugBoardPage, bug);
  });

  test("should-show-delete-button-for-fresh-bug", async ({
    bugBoardPage,
    editBugDialog,
  }) => {
    // 1. Create a fresh bug and save it.
    await expect(bugBoardPage.bugRow(bug.title)).toBeVisible();

    // 2. Open the board row matching the fresh bug's unique title.
    await bugBoardPage.openBug(bug.title);
    await expect(editBugDialog.dialog).toBeVisible();
    await expect(editBugDialog.deleteButton).toBeVisible();
  });
});
