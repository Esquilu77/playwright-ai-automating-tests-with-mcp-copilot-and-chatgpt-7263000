import { expect, test } from "../fixtures/page-fixtures";
import {
  cleanupDeleteBug,
  createDeleteBugFixture,
  prepareDeleteBug,
} from "./delete-bug-test-helpers";

const bug = createDeleteBugFixture("delete-persistence");

// spec: specs/testing/delete-bug_CLI.md
// seed: tests/seed.spec.ts
test.describe("Delete bug", () => {
  test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
    await prepareDeleteBug(page, loginPage, bugBoardPage, bug);
  });

  test.afterEach(async ({ bugBoardPage }) => {
    await cleanupDeleteBug(bugBoardPage, bug);
  });

  test("should-confirm-delete-and-keep-bug-absent-after-reload", async ({
    bugBoardPage,
    editBugDialog,
  }) => {
    const bugRow = bugBoardPage.bugRow(bug.title);

    // 1. Create a fresh bug and open its edit modal.
    await expect(bugRow).toBeVisible();
    await bugBoardPage.openBug(bug.title);
    await expect(editBugDialog.dialog).toBeVisible();

    // 2. Click "Delete", then confirm deletion.
    await editBugDialog.requestDelete();
    await expect(editBugDialog.deleteConfirmationDialog).toBeVisible();
    await editBugDialog.confirmDelete();

    await expect(editBugDialog.deleteConfirmationDialog).toBeHidden();
    await expect(editBugDialog.dialog).toBeHidden();
    await expect(bugRow).toHaveCount(0);

    // 3. Reload the board.
    await bugBoardPage.reload();
    await expect(bugRow).toHaveCount(0);
  });
});
