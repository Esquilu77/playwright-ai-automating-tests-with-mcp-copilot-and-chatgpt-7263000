import { test, expect } from "./fixtures/page-fixtures";

test.describe("Seed tests", () => {
  test(
    "login with the first user from users.json",
    { tag: "@seed" },
    async ({ page, loginPage }) => {
      await loginPage.loginAsFirstUser();

      await expect(page).toHaveURL(/\/board$/);
    }
  );
});
