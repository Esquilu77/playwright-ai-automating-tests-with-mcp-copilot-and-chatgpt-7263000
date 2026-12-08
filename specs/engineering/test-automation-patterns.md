# Test automation patterns

This is the canonical context for project-wide Playwright test automation patterns. Follow it whenever adding or refactoring Playwright tests, alongside Playwright's guidance on [best practices](https://playwright.dev/docs/best-practices), [page object models](https://playwright.dev/docs/pom), and [locators](https://playwright.dev/docs/locators).

## Test architecture

The Playwright test suite is organized in three layers:

- **Specs** under `tests/**/*.spec.ts` describe observable behavior and expected outcomes.
- **Page objects** under `tests/pages/` encapsulate page locators and user-facing operations.
- **Fixtures** under `tests/fixtures/` construct and expose page objects to specs through Playwright's dependency-injection system.

```text
tests/
  fixtures/              # Typed page object fixtures
  pages/                 # Page object model classes
  *.spec.ts              # Test scenarios
  */*.spec.ts            # Feature- or area-specific test scenarios
```

- Specs must be behavior-focused; keep setup, navigation, and interactions in fixtures or page objects when they are reusable.
- Page object classes must not own or define Playwright test fixtures.
- Fixture modules must construct only their corresponding page object and may compose dependent fixtures.
- Specs must import the exported `test` and `expect` from a fixture module, or from a shared fixture module that exports all fixtures needed by the suite.
- Raw `Page` instances may appear in page object constructors and fixture setup. They must not be used directly for interactions in test spec files.
- Keep one responsibility per file: a spec verifies behavior, a page object defines page interactions, and a fixture provides a page object instance and optional lifecycle cleanup.
- Files for shared test data or scenario helpers may remain outside `tests/pages/` and `tests/fixtures/`, but must not duplicate page-object construction or fixture setup.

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

## Page object fixtures

Page objects must be supplied to tests through Playwright fixtures. Follow Playwright's official [test fixtures guidance](https://playwright.dev/docs/test-fixtures) when creating fixtures.

- Create exactly one fixture for each page object. The fixture provides the page object's instance and keeps setup and teardown in one reusable place.
- Save fixture files under `tests/fixtures/`. Name the file for the page it serves, for example `login-page-fixture.ts`.
- Use `base.extend<T>()` to declare and type the custom fixtures. Define the fixture value with `async ({ page }, use) =>`, construct the page object with the isolated built-in `page` fixture, pass the constructed value to `await use(...)`, and perform teardown after `use` if cleanup is needed.
- Export the extended `test` and `expect` from the fixture module. Test spec files must import `test` and `expect` from that module instead of importing them directly from `@playwright/test`.
- All tests must call page object fixtures in the test function or hook arguments, for example `async ({ loginPage }) =>`. Do not construct page objects with `new LoginPage(page)` in tests or hooks.
- Keep fixture setup on-demand and limited to setup needed for the fixture. Navigation and data creation belong in the fixture only when they are genuinely common to every test that uses it; otherwise expose a page object method and let the test perform the scenario-specific setup.
- Use fixture dependencies when one fixture needs another fixture. Prefer composing typed fixtures over manually sharing mutable setup state.
- Fixture names must start with a letter or underscore and contain only letters, numbers, and underscores.

For example, `tests/fixtures/login-page-fixture.ts` may provide a `loginPage` fixture:

```ts
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';

type Fixtures = {
  loginPage: LoginPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect };
```

Test spec files import the custom test object and destructure the fixture:

```ts
import { expect, test } from '../fixtures/login-page-fixture';

test('shows an error for invalid credentials', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.signIn('invalid-user', 'invalid-password');

  await expect(loginPage.errorMessage).toBeVisible();
});
```

### Example: page object and test

The page object centralizes accessible locators and actions. Its class belongs in `tests/pages/login-page.ts`; the fixture stays in `tests/fixtures/login-page-fixture.ts`; the test stays in a separate spec file. This illustrative example assumes a configured `baseURL`; use the app's actual route, accessible names, and expected behavior.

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
import { expect, test } from '../fixtures/login-page-fixture';

test('shows an error for invalid credentials', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.signIn('invalid-user', 'invalid-password');

  await expect(loginPage.errorMessage).toBeVisible();
});
```