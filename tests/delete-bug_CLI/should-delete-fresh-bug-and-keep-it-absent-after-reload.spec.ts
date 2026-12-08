import { readFileSync } from "node:fs";
import { expect, test } from "../fixtures/page-fixtures";
import type { BugFixture } from "../pages/bug-board-page";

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
  test.beforeEach(async ({ page, loginPage, bugBoardPage }) => {
    await loginPage.loginAsFirstUser();
    await expect(page).toHaveURL(/\/board$/);
    await bugBoardPage.createBug(bug);
  });

  test.afterEach(async ({ bugBoardPage }) => {
    await bugBoardPage.deleteBug(bug.title);
  });

  test("should-delete-fresh-bug-and-keep-it-absent-after-reload", async ({
    bugBoardPage,
    editBugDialog,
  }) => {
    const bugRow = bugBoardPage.bugRow(bug.title);

    await expect(bugRow).toBeVisible();
    await bugBoardPage.openBug(bug.title);
    await expect(editBugDialog.dialog).toBeVisible();
    await editBugDialog.delete();

    await expect(editBugDialog.dialog).toBeHidden();
    await expect(bugRow).toHaveCount(0);

    await bugBoardPage.reload();
    await expect(bugRow).toHaveCount(0);
  });
});
