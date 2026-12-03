import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

const users = JSON.parse(
  readFileSync(new URL('../../users.json', import.meta.url), 'utf8'),
) as Array<{ username: string; password: string }>;

export class LoginPage {
  constructor(private readonly page: Page) { }

  async loginAsFirstUser(): Promise<void> {
    const user = users[0];

    await this.page.goto('/login');
    await this.page.getByLabel('Username').fill(user.username);
    await this.page.getByLabel('Password').fill(user.password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}