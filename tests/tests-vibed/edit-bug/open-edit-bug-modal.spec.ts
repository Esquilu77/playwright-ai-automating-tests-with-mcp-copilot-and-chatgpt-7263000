import { expect, test } from "../../fixtures/page-fixtures";

test.describe("Edit bug", () => {
  test("opens a bug from the board", async ({
    page,
    loginPage,
    bugBoardPage,
    editBugDialog,
  }) => {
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
      await bugBoardPage.createBug(fixture);

      const boardValues = await bugBoardPage.readBugRow(fixture.title);
      expect(boardValues).toEqual({
        id: expect.stringMatching(/^\d+$/),
        severity: fixture.severity,
        title: fixture.title,
        owner: fixture.owner,
      });

      await bugBoardPage.openBug(fixture.title);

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
      await bugBoardPage.deleteBug(fixture.title);
    }
  });
});
