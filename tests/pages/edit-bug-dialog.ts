import type { Locator, Page } from "@playwright/test";

export class EditBugDialog {
  constructor(private readonly page: Page) {}

  get dialog(): Locator {
    return this.page.getByRole("dialog", { name: /^Edit bug #\d+$/ });
  }

  get heading(): Locator {
    return this.dialog.getByRole("heading", { level: 2 });
  }

  field(name: "ID" | "Title" | "Owner" | "Description"): Locator {
    return this.dialog.getByRole("textbox", { name });
  }

  get severity(): Locator {
    return this.dialog.getByRole("combobox", { name: "Severity" });
  }

  get selectedSeverityOption(): Locator {
    return this.severity.locator("option:checked");
  }

  get state(): Locator {
    return this.dialog.getByLabel("State");
  }

  get closeButton(): Locator {
    return this.dialog.getByRole("button", { name: "Close" });
  }

  get deleteButton(): Locator {
    return this.dialog.getByRole("button", { name: "Delete", exact: true });
  }

  get deleteConfirmationDialog(): Locator {
    return this.page.getByRole("dialog", { name: "Delete bug?" });
  }

  get confirmDeleteButton(): Locator {
    return this.deleteConfirmationDialog.getByRole("button", {
      name: "Delete bug",
      exact: true,
    });
  }

  get cancelDeleteButton(): Locator {
    return this.deleteConfirmationDialog.getByRole("button", {
      name: "Cancel",
      exact: true,
    });
  }

  get closeDeleteConfirmationButton(): Locator {
    return this.deleteConfirmationDialog.getByRole("button", {
      name: "Close",
    });
  }

  async fillField(
    name: "Title" | "Owner" | "Description",
    value: string
  ): Promise<void> {
    await this.field(name).fill(value);
  }

  async selectSeverity(severity: "HIGH" | "MID" | "LOW"): Promise<void> {
    await this.severity.selectOption(severity.toLowerCase());
  }

  async selectState(state: "open" | "closed"): Promise<void> {
    await this.state.selectOption(state);
  }

  async severityOptionLabels(): Promise<string[]> {
    return this.severity.locator("option").allTextContents();
  }

  async severityTextColor(): Promise<string> {
    return this.severity.evaluate((element) => getComputedStyle(element).color);
  }

  async clickBackdrop(): Promise<void> {
    await this.dialog.click({ position: { x: 1, y: 1 } });
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press("Escape");
  }

  async save(): Promise<void> {
    await this.action("Save").click();
  }

  async cancel(): Promise<void> {
    await this.action("Cancel").click();
  }

  async requestDelete(): Promise<void> {
    await this.deleteButton.click();
  }

  async confirmDelete(): Promise<void> {
    await this.confirmDeleteButton.click();
  }

  async cancelDelete(): Promise<void> {
    await this.cancelDeleteButton.click();
  }

  async closeDeleteConfirmation(): Promise<void> {
    await this.closeDeleteConfirmationButton.click();
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }

  action(name: "Save" | "Cancel"): Locator {
    return this.dialog.getByRole("button", { name, exact: true });
  }
}
