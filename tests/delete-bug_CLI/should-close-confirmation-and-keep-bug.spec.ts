import { expect, test } from "../fixtures/page-fixtures";
import {
  cleanupDeleteBug,
  createDeleteBugFixture,
  prepareDeleteBug,
} from "./delete-bug-test-helpers";

const bug = createDeleteBugFixture("close-confirmation");

// spec: specs/testing/delete-bug_CLI.md
// seed: tests/seed.spec.ts
test.describe("Delete bug", () => {
  test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
    await prepareDeleteBug(page, loginPage, bugBoardPage, bug);
  });

  test.afterEach(async ({ bugBoardPage }) => {
    await cleanupDeleteBug(bugBoardPage, bug);
  });

  test("should-close-confirmation-and-keep-bug", async ({
    bugBoardPage,
    editBugDialog,
  }) => {
    const bugRow = bugBoardPage.bugRow(bug.title);

    // 1. Create a fresh bug and open its edit modal.
    await bugBoardPage.openBug(bug.title);

    // 2. Click "Delete", then click Close in the confirmation modal.
    await editBugDialog.requestDelete();
    await editBugDialog.closeDeleteConfirmation();

    await expect(editBugDialog.deleteConfirmationDialog).toBeHidden();
    await expect(editBugDialog.dialog).toBeVisible();
    await expect(bugRow).toBeVisible();
  });
});
