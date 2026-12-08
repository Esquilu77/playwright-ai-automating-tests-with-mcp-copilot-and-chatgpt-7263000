import { expect, test } from "../fixtures/page-fixtures";
import {
  cleanupDeleteBug,
  createDeleteBugFixture,
  prepareDeleteBug,
} from "./delete-bug-test-helpers";

const bug = createDeleteBugFixture("confirmation");

// spec: specs/testing/delete-bug_CLI.md
// seed: tests/seed.spec.ts
test.describe("Delete bug", () => {
  test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
    await prepareDeleteBug(page, loginPage, bugBoardPage, bug);
  });

  test.afterEach(async ({ bugBoardPage }) => {
    await cleanupDeleteBug(bugBoardPage, bug);
  });

  test("should-open-confirmation-without-deleting-bug", async ({
    bugBoardPage,
    editBugDialog,
  }) => {
    const bugRow = bugBoardPage.bugRow(bug.title);

    // 1. Create a fresh bug and open its edit modal.
    await expect(bugRow).toBeVisible();
    await bugBoardPage.openBug(bug.title);
    await expect(editBugDialog.dialog).toBeVisible();

    // 2. Click the "Delete" button in the edit modal.
    await editBugDialog.requestDelete();

    await expect(editBugDialog.deleteConfirmationDialog).toBeVisible();
    await expect(editBugDialog.cancelDeleteButton).toBeVisible();
    await expect(editBugDialog.confirmDeleteButton).toBeVisible();
    await expect(bugRow).toBeVisible();
  });
});
