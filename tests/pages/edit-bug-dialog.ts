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

  action(name: 'Save' | 'Cancel'): Locator {
    return this.dialog.getByRole('button', { name, exact: true });
  }
}