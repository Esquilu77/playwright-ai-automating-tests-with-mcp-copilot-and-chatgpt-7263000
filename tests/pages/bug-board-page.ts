import {
  expect,
  type Locator,
  type Page,
  type Response as PlaywrightResponse,
} from "@playwright/test";

export type BugFixture = {
  title: string;
  severity: "HIGH" | "MID" | "LOW";
  owner: string;
  description: string;
};

export class BugBoardPage {
  constructor(private readonly page: Page) {}

  get searchField(): Locator {
    return this.page.getByRole("search", { name: "Search bugs by title" });
  }

  get clearSearchButton(): Locator {
    return this.page.getByRole("button", { name: "Clear search" });
  }

  get noResultsMessage(): Locator {
    return this.page.getByText("No bugs matched.", { exact: true });
  }

  get createDialog(): Locator {
    return this.page.getByRole("dialog", { name: "Create bug" });
  }

  get createDialogOwner(): Locator {
    return this.createDialog.getByRole("textbox", { name: "Owner" });
  }

  get titleHeader(): Locator {
    return this.page.getByRole("columnheader", { name: "Title" });
  }

  get editDialog(): Locator {
    return this.page.getByRole("dialog", { name: /^Edit bug #\d+$/ });
  }

  get deleteConfirmationDialog(): Locator {
    return this.page.getByRole("dialog", { name: "Delete bug?" });
  }

  get openBugRows(): Locator {
    return this.page
      .getByRole("table", { name: "Bugs" })
      .getByRole("rowgroup")
      .nth(1)
      .getByRole("button");
  }

  async createBug(fixture: BugFixture): Promise<PlaywrightResponse> {
    await this.openCreateBugDialog();
    return this.submitNewBug(fixture);
  }

  async openCreateBugDialog(): Promise<void> {
    await this.page.getByRole("button", { name: "New Bug" }).click();
  }

  async submitNewBug(fixture: BugFixture): Promise<PlaywrightResponse> {
    const dialog = this.createDialog;
    await dialog.getByRole("textbox", { name: "Title" }).fill(fixture.title);
    await dialog
      .getByRole("combobox", { name: "Severity" })
      .selectOption(fixture.severity.toLowerCase());
    await dialog.getByRole("textbox", { name: "Owner" }).fill(fixture.owner);
    await dialog
      .getByRole("textbox", { name: "Description" })
      .fill(fixture.description);
    const createResponsePromise = this.page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/bugs") &&
        response.request().method() === "POST"
    );
    await dialog.getByRole("button", { name: "Save", exact: true }).click();

    const createResponse = await createResponsePromise;
    await expect(this.bugRow(fixture.title)).toBeVisible();
    return createResponse;
  }

  bugRow(title: string): Locator {
    return this.openBugRows.filter({
      has: this.page.getByRole("cell", { name: title, exact: true }),
    });
  }

  bugRowById(id: number | string): Locator {
    return this.openBugRows.filter({
      has: this.page.getByRole("cell", { name: String(id), exact: true }),
    });
  }

  async readBugRow(title: string): Promise<{
    id: string;
    severity: string;
    title: string;
    owner: string;
  }> {
    const cells = this.bugRow(title).getByRole("cell");

    return {
      id: (await cells.nth(0).innerText()).trim(),
      severity: (await cells.nth(1).innerText()).trim(),
      title: (await cells.nth(2).innerText()).trim(),
      owner: (await cells.nth(3).innerText()).trim(),
    };
  }

  async readSeverityBadgeColor(title: string): Promise<string> {
    return this.bugRow(title)
      .locator(".severity-badge")
      .evaluate((element) => getComputedStyle(element).color);
  }

  async openBug(title: string): Promise<void> {
    await this.bugRow(title).click();
  }

  async openBugById(id: number | string): Promise<void> {
    await this.bugRowById(id).click();
  }

  async searchFor(query: string): Promise<void> {
    await this.searchField.fill(query);
  }

  async typeSearch(query: string): Promise<void> {
    await this.searchField.pressSequentially(query);
  }

  async clickClearSearch(): Promise<void> {
    await this.clearSearchButton.click();
  }

  async dismissOpenDialogs(): Promise<void> {
    const createDialog = this.page.getByRole("dialog", { name: "Create bug" });
    if (await createDialog.isVisible()) {
      await createDialog.getByRole("button", { name: "Cancel" }).click();
    }

    if (await this.editDialog.isVisible()) {
      await this.editDialog.getByRole("button", { name: "Cancel" }).click();
    }
  }

  async resetSearch(): Promise<void> {
    if (await this.searchField.count()) {
      await this.searchField.fill("");
    }
  }

  async sortByTitle(): Promise<void> {
    await this.page.getByRole("button", { name: "Title", exact: true }).click();
  }

  async visibleBugIds(): Promise<string[]> {
    return this.readVisibleCellValues(0);
  }

  async visibleBugTitles(): Promise<string[]> {
    return this.readVisibleCellValues(2);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async deleteBug(title: string, alternateTitle?: string): Promise<void> {
    let targetTitle = title;
    const confirmationOpen = await this.deleteConfirmationDialog.isVisible();
    const editDialogOpen = await this.editDialog.isVisible();

    if (!confirmationOpen && !editDialogOpen) {
      targetTitle =
        (await this.bugRow(title).count()) > 0 ? title : (alternateTitle ?? "");

      if (!targetTitle || (await this.bugRow(targetTitle).count()) === 0) {
        return;
      }

      await this.openBug(targetTitle);
    }

    if (!(await this.deleteConfirmationDialog.isVisible())) {
      await this.editDialog
        .getByRole("button", { name: "Delete", exact: true })
        .click();
    }

    await this.deleteConfirmationDialog
      .getByRole("button", { name: "Delete bug", exact: true })
      .click();
    await expect(this.bugRow(targetTitle)).toHaveCount(0);
  }

  private async readVisibleCellValues(cellIndex: number): Promise<string[]> {
    const rows = this.openBugRows;

    return Promise.all(
      Array.from({ length: await rows.count() }, async (_, index) =>
        (
          await rows.nth(index).getByRole("cell").nth(cellIndex).innerText()
        ).trim()
      )
    );
  }
}
