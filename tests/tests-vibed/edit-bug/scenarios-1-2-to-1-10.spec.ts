import { expect, test } from "../../fixtures/page-fixtures";
import type { BugFixture } from "../../pages/bug-board-page";
import type { BugBoardPage } from "../../pages/bug-board-page";
import type { EditBugDialog } from "../../pages/edit-bug-dialog";
import type { LoginPage } from "../../pages/login-page";
import type { Page } from "@playwright/test";

test.use({ video: "on" });

function createFixture(severity: BugFixture["severity"] = "MID"): BugFixture {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    title: `Edit scenario fixture ${uniqueSuffix}`,
    severity,
    owner: `scenario-owner-${uniqueSuffix}`,
    description: `Fixture description ${uniqueSuffix}`,
  };
}

async function arrangeFixture(
  page: Page,
  loginPage: LoginPage,
  board: BugBoardPage,
  fixture: BugFixture
): Promise<void> {
  await loginPage.loginAsFirstUser();
  await expect(page).toHaveURL(/\/board$/);
  await board.createBug(fixture);
}

async function expectDialogValues(
  dialog: EditBugDialog,
  fixture: BugFixture
): Promise<void> {
  await expect(dialog.field("Title")).toHaveValue(fixture.title);
  await expect(dialog.severity).toHaveValue(fixture.severity.toLowerCase());
  await expect(dialog.field("Owner")).toHaveValue(fixture.owner);
  await expect(dialog.field("Description")).toHaveValue(fixture.description);
}

test.describe("Edit bug scenarios 1.2 to 1.10", () => {
  test("1.2 keeps the ID read-only and other bug fields editable", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture();

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
      });

      await test.step("Act", async () => {
        await board.openBug(fixture.title);
      });

      await test.step("Assert", async () => {
        await expect(dialog.dialog).toBeVisible();
        await expect(dialog.field("ID")).toHaveAttribute("readonly", "");
        await expect(dialog.field("ID")).not.toBeEditable();
        await expect(dialog.field("Title")).toBeEditable();
        await expect(dialog.severity).toBeEditable();
        await expect(dialog.field("Owner")).toBeEditable();
        await expect(dialog.field("Description")).toBeEditable();
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.3 applies the HIGH severity color in the edit modal", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("HIGH");

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
      });

      await test.step("Act", async () => {
        await board.openBug(fixture.title);
      });

      await test.step("Assert", async () => {
        await expect(dialog.severity).toBeVisible();
        expect(
          (await dialog.severityOptionLabels()).map((option) => option.trim())
        ).toEqual(["HIGH", "MID", "LOW"]);
        const modalColor = await dialog.severityTextColor();
        const boardColor = await board.readSeverityBadgeColor(fixture.title);
        expect(modalColor).toBe("rgb(184, 74, 46)");
        expect(modalColor).toBe(boardColor);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.4 applies the MID severity color in the edit modal", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("MID");

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
      });

      await test.step("Act", async () => {
        await board.openBug(fixture.title);
      });

      await test.step("Assert", async () => {
        const modalColor = await dialog.severityTextColor();
        const boardColor = await board.readSeverityBadgeColor(fixture.title);
        expect(modalColor).toBe("rgb(166, 124, 71)");
        expect(modalColor).toBe(boardColor);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.5 applies the LOW severity color in the edit modal", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("LOW");

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
      });

      await test.step("Act", async () => {
        await board.openBug(fixture.title);
      });

      await test.step("Assert", async () => {
        const modalColor = await dialog.severityTextColor();
        const boardColor = await board.readSeverityBadgeColor(fixture.title);
        expect(modalColor).toBe("rgb(74, 107, 94)");
        expect(modalColor).toBe(boardColor);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.6 preserves unsaved edits when the backdrop is clicked", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture();
    const changedTitle = `${fixture.title} changed`;

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
        await board.openBug(fixture.title);
        await dialog.fillField("Title", changedTitle);
      });

      await test.step("Act", async () => {
        await dialog.clickBackdrop();
      });

      await test.step("Assert", async () => {
        await expect(dialog.dialog).toBeVisible();
        await expect(dialog.field("Title")).toHaveValue(changedTitle);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.7 saves title and severity changes", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("MID");
    const editedTitle = `${fixture.title} edited`;
    const cleanupTitle = editedTitle;
    const boardValues = { id: "", severity: "", title: "", owner: "" };

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
        boardValues.id = (await board.readBugRow(fixture.title)).id;
        await board.openBug(fixture.title);
        await dialog.fillField("Title", editedTitle);
        await dialog.selectSeverity("HIGH");
        await expect(dialog.action("Save")).toBeEnabled();
      });

      await test.step("Act", async () => {
        await dialog.save();
      });

      await test.step("Assert", async () => {
        await expect(dialog.dialog).toBeHidden();
        const updatedRow = await board.readBugRow(editedTitle);
        expect(updatedRow).toEqual({
          id: boardValues.id,
          severity: "HIGH",
          title: editedTitle,
          owner: fixture.owner,
        });

        await board.openBug(editedTitle);
        await expect(dialog.field("Title")).toHaveValue(editedTitle);
        await expect(dialog.severity).toHaveValue("high");
        await expect(dialog.field("Owner")).toHaveValue(fixture.owner);
        await expect(dialog.field("Description")).toHaveValue(
          fixture.description
        );
      });
    } finally {
      await board.deleteBug(fixture.title, cleanupTitle);
    }
  });

  test("1.8 cancels edits without saving them", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("MID");
    const changedTitle = `${fixture.title} changed`;

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
        await board.openBug(fixture.title);
        await dialog.fillField("Title", changedTitle);
        await dialog.selectSeverity("HIGH");
      });

      await test.step("Act", async () => {
        await dialog.cancel();
      });

      await test.step("Assert", async () => {
        await expect(dialog.dialog).toBeHidden();
        await board.openBug(fixture.title);
        await expectDialogValues(dialog, fixture);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.9 closes with X without saving edits", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("MID");
    const changedTitle = `${fixture.title} changed`;

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
        await board.openBug(fixture.title);
        await dialog.fillField("Title", changedTitle);
        await dialog.selectSeverity("HIGH");
      });

      await test.step("Act", async () => {
        await dialog.close();
      });

      await test.step("Assert", async () => {
        await expect(dialog.dialog).toBeHidden();
        await board.openBug(fixture.title);
        await expectDialogValues(dialog, fixture);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });

  test("1.10 closes with Escape without saving edits", async ({
    page,
    loginPage,
    bugBoardPage: board,
    editBugDialog: dialog,
  }) => {
    const fixture = createFixture("MID");
    const changedTitle = `${fixture.title} changed`;

    try {
      await test.step("Arrange", async () => {
        await arrangeFixture(page, loginPage, board, fixture);
        await board.openBug(fixture.title);
        await dialog.fillField("Title", changedTitle);
        await dialog.selectSeverity("HIGH");
      });

      await test.step("Act", async () => {
        await dialog.pressEscape();
      });

      await test.step("Assert", async () => {
        await expect(dialog.dialog).toBeHidden();
        await board.openBug(fixture.title);
        await expectDialogValues(dialog, fixture);
      });
    } finally {
      await board.deleteBug(fixture.title);
    }
  });
});
