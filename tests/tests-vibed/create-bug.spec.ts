import { readFileSync } from "node:fs";
import { expect, test } from "../fixtures/page-fixtures";
import type { BugFixture } from "../pages/bug-board-page";

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as Array<{ username: string; password: string }>;

test.use({ baseURL: "http://localhost:5173", video: "on" });

test("logs in and creates a bug", async ({ page, loginPage, bugBoardPage }) => {
  const user = users[0];
  const bug: BugFixture = {
    title: `Playwright test bug ${Date.now()}`,
    severity: "HIGH",
    owner: user.username,
    description: "Created by the Playwright end-to-end test.",
  };
  await loginPage.loginAsFirstUser();
  await expect(page).toHaveURL(/\/board$/);

  await bugBoardPage.openCreateBugDialog();
  await expect(bugBoardPage.createDialog).toBeVisible();
  await expect(bugBoardPage.createDialogOwner).toHaveValue(user.username);

  const response = await bugBoardPage.submitNewBug(bug);
  expect(response.status()).toBe(201);
  await expect(await response.json()).toMatchObject({
    title: bug.title,
    severity: "HIGH",
    owner: user.username,
    description: bug.description,
  });
});
