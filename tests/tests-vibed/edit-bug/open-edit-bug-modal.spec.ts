import { expect, test } from "@playwright/test";
import { BugBoardPage } from "../../pages/bug-board-page";
import { EditBugDialog } from "../../pages/edit-bug-dialog";
import { LoginPage } from "../../pages/login-page";

test.describe("Edit bug", () => {
  test("opens a bug from the board", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const boardPage = new BugBoardPage(page);
    const editBugDialog = new EditBugDialog(page);
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const fixture = {
      title: `Open bug from board ${uniqueSuffix}`,
      severity: "HIGH" as const,
      owner: `scenario-owner-${uniqueSuffix}`,
      description: `Fixture description ${uniqueSuffix}`,
    };

    await loginPage.loginAsFirstUser();
    await expect(page).toHaveURL(/\/board$/);

    try {
      await boardPage.createBug(fixture);

      const boardValues = await boardPage.readBugRow(fixture.title);
      expect(boardValues).toEqual({
        id: expect.stringMatching(/^\d+$/),
        severity: fixture.severity,
        title: fixture.title,
        owner: fixture.owner,
      });

      await boardPage.openBug(fixture.title);

      await expect(editBugDialog.dialog).toBeVisible();
      await expect(editBugDialog.heading).toHaveText(
        `Edit bug #${boardValues.id}`
      );
      await expect(editBugDialog.field("ID")).toHaveValue(boardValues.id);
      await expect(editBugDialog.field("Title")).toHaveValue(fixture.title);
      await expect(editBugDialog.severity).toHaveValue(
        fixture.severity.toLowerCase()
      );
      await expect(editBugDialog.selectedSeverityOption).toHaveText(
        fixture.severity
      );
      await expect(editBugDialog.field("Owner")).toHaveValue(fixture.owner);
      await expect(editBugDialog.field("Description")).toHaveValue(
        fixture.description
      );
      await expect(editBugDialog.action("Save")).toBeVisible();
      await expect(editBugDialog.action("Cancel")).toBeVisible();
      await expect(editBugDialog.action("Save")).toBeDisabled();
    } finally {
      await boardPage.deleteBug(fixture.title);
    }
  });
});
