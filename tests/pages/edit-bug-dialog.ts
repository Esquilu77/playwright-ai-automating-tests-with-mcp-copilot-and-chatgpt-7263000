import type { Locator, Page } from '@playwright/test';

export class EditBugDialog {
  constructor(private readonly page: Page) { }

  get dialog(): Locator {
    return this.page.getByRole('dialog', { name: /^Edit bug #\d+$/ });
  }

  get heading(): Locator {
    return this.dialog.getByRole('heading', { level: 2 });
  }

  field(name: 'ID' | 'Title' | 'Owner' | 'Description'): Locator {
    return this.dialog.getByRole('textbox', { name });
  }

  get severity(): Locator {
    return this.dialog.getByRole('combobox', { name: 'Severity' });
  }

  get closeButton(): Locator {
    return this.dialog.getByRole('button', { name: 'Close' });
  }

  async fillField(
    name: 'Title' | 'Owner' | 'Description',
    value: string,
  ): Promise<void> {
    await this.field(name).fill(value);
  }

  async selectSeverity(severity: 'HIGH' | 'MID' | 'LOW'): Promise<void> {
    await this.severity.selectOption(severity.toLowerCase());
  }

  async severityOptionLabels(): Promise<string[]> {
    return this.severity.locator('option').allTextContents();
  }

  async severityTextColor(): Promise<string> {
    return this.severity.evaluate((element) => getComputedStyle(element).color);
  }

  async clickBackdrop(): Promise<void> {
    await this.dialog.click({ position: { x: 1, y: 1 } });
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  action(name: 'Save' | 'Cancel'): Locator {
    return this.dialog.getByRole('button', { name, exact: true });
  }
}