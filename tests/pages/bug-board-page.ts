import { expect, type Locator, type Page } from '@playwright/test';

export type BugFixture = {
  title: string;
  severity: 'HIGH' | 'MID' | 'LOW';
  owner: string;
  description: string;
};

export class BugBoardPage {
  constructor(private readonly page: Page) { }

  async createBug(fixture: BugFixture): Promise<void> {
    await this.page.getByRole('button', { name: 'New Bug' }).click();

    const dialog = this.page.getByRole('dialog', { name: 'Create bug' });
    await dialog.getByRole('textbox', { name: 'Title' }).fill(fixture.title);
    await dialog
      .getByRole('combobox', { name: 'Severity' })
      .selectOption(fixture.severity.toLowerCase());
    await dialog.getByRole('textbox', { name: 'Owner' }).fill(fixture.owner);
    await dialog
      .getByRole('textbox', { name: 'Description' })
      .fill(fixture.description);
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(this.bugRow(fixture.title)).toBeVisible();
  }

  bugRow(title: string): Locator {
    return this.page
      .getByRole('button')
      .filter({
        has: this.page.getByRole('cell', { name: title, exact: true }),
      });
  }

  async readBugRow(title: string): Promise<{
    id: string;
    severity: string;
    title: string;
    owner: string;
  }> {
    const cells = this.bugRow(title).getByRole('cell');

    return {
      id: (await cells.nth(0).innerText()).trim(),
      severity: (await cells.nth(1).innerText()).trim(),
      title: (await cells.nth(2).innerText()).trim(),
      owner: (await cells.nth(3).innerText()).trim(),
    };
  }

  async readSeverityBadgeColor(title: string): Promise<string> {
    return this.bugRow(title)
      .locator('.severity-badge')
      .evaluate((element) => getComputedStyle(element).color);
  }

  async openBug(title: string): Promise<void> {
    await this.bugRow(title).click();
  }

  async deleteBug(title: string, alternateTitle?: string): Promise<void> {
    const editDialog = this.page.getByRole('dialog', {
      name: /^Edit bug #\d+$/,
    });

    if (!(await editDialog.isVisible())) {
      const rowTitle = (await this.bugRow(title).count()) > 0 ? title : alternateTitle;

      if (!rowTitle || (await this.bugRow(rowTitle).count()) === 0) {
        return;
      }

      await this.openBug(rowTitle);
    }

    await editDialog.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(this.bugRow(title)).toHaveCount(0);
  }
}