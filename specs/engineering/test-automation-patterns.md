# Test automation patterns

This is the canonical context for project-wide Playwright test automation patterns. Follow it whenever adding or refactoring Playwright tests, alongside Playwright's guidance on [best practices](https://playwright.dev/docs/best-practices), [page object models](https://playwright.dev/docs/pom), and [locators](https://playwright.dev/docs/locators).

## Core testing principles

- Test behavior that users can observe and interact with; avoid depending on implementation details such as CSS classes or internal application structure.
- Keep tests isolated and independently runnable. Each test must set up its own required state rather than relying on another test's execution or shared mutable browser state.
- Prefer Playwright's auto-waiting actions and web-first assertions. Use awaited assertions such as `await expect(locator).toBeVisible()` rather than immediate boolean checks such as `expect(await locator.isVisible()).toBe(true)`.
- Keep tests focused on a behavior and its expected outcome; use clear setup and avoid unnecessary duplication that makes the scenario harder to understand.

## Locators

- Prefer resilient, user-facing locators: use `getByRole()` with an accessible name where possible, and use label, text, placeholder, alt text, or title locators when they best express the target.
- Use `getByTestId()` when a user-facing locator is not suitable and a stable test contract is needed.
- Avoid CSS and XPath selectors tied to DOM structure or styling unless no suitable user-facing or explicit-contract locator exists.
- Use locator chaining and filtering to scope a target to the relevant page region and make it unique. Avoid positional selection when it does not express an intentional order.

For example, keep a locator chain for a repeated item inside the page object's action method:

```ts
async openBug(title: string) {
  const bug = this.page.getByRole('listitem').filter({ hasText: title });
  await bug.getByRole('link', { name: title }).click();
}
```

## Page object models

New and refactored Playwright tests **must** use page objects instead of long chains of raw `page` calls.

- Keep page object classes under `tests/pages/`.
- Create one page object class for each page in the app, with no more than one page object class per file.
- Name each class for its page and keep it responsible for that page's locators and user-facing operations. A page object represents a page in the app and provides a higher-level API for interacting with it.
- Pass Playwright's `Page` into the page object's constructor. Keep its page-specific locators centralized in the class; expose locators when tests need them for assertions.
- Expose meaningful methods for navigation and common page actions. Tests should use those methods rather than repeating raw locator and interaction chains.
- Keep expected behavior assertions clear in the test, using web-first assertions. Page objects may assert conditions required to verify an operation or navigation state.

### Example: page object and test

The page object centralizes accessible locators and actions. Its class belongs in `tests/pages/login-page.ts`; the test stays in a separate spec file. This illustrative example assumes a configured `baseURL`; use the app's actual route, accessible names, and expected behavior.

```ts
import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByLabel('User Name');
    this.passwordInput = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.errorMessage = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async signIn(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
```

```ts
import { expect, test } from '@playwright/test';
import { LoginPage } from './pages/login-page';

test('shows an error for invalid credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.signIn('invalid-user', 'invalid-password');

  await expect(loginPage.errorMessage).toBeVisible();
});
```