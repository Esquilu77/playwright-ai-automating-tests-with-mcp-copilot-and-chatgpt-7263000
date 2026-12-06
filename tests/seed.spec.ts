import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/login-page";

test.describe("Seed tests", () => {
  test(
    "login with the first user from users.json",
    { tag: "@seed" },
    async ({ page }) => {
      await new LoginPage(page).loginAsFirstUser();

      await expect(page).toHaveURL(/\/board$/);
    }
  );
});
