import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { BugBoardPage, type BugFixture } from "../pages/bug-board-page";
import { EditBugDialog } from "../pages/edit-bug-dialog";
import { LoginPage } from "../pages/login-page";

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as Array<{ username: string; password: string }>;

const user = users[0];
const bug: BugFixture = {
  title: `Delete persistence test ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  severity: "MID",
  owner: user.username,
  description: "Created by the delete-bug Playwright test.",
};

// spec: specs/testing/delete-bug_CLI.md
// seed: tests/seed.spec.ts
test.describe("Delete bug", () => {
  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).loginAsFirstUser();
    await expect(page).toHaveURL(/\/board$/);
    await new BugBoardPage(page).createBug(bug);
  });

  test.afterEach(async ({ page }) => {
    await new BugBoardPage(page).deleteBug(bug.title);
  });

  test("should-delete-fresh-bug-and-keep-it-absent-after-reload", async ({
    page,
  }) => {
    const board = new BugBoardPage(page);
    const editDialog = new EditBugDialog(page);
    const bugRow = board.bugRow(bug.title);

    await expect(bugRow).toBeVisible();
    await board.openBug(bug.title);
    await expect(editDialog.dialog).toBeVisible();
    await editDialog.delete();

    await expect(editDialog.dialog).toBeHidden();
    await expect(bugRow).toHaveCount(0);

    await board.reload();
    await expect(bugRow).toHaveCount(0);
  });
});
