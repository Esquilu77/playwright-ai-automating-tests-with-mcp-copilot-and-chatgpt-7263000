import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect } from "../fixtures/page-fixtures";
import type { BugBoardPage, BugFixture } from "../pages/bug-board-page";
import type { LoginPage } from "../pages/login-page";

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as Array<{ username: string; password: string }>;

export function createDeleteBugFixture(scenario: string): BugFixture {
  return {
    title: `Delete ${scenario} ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    severity: "MID",
    owner: users[0].username,
    description: "Created by the delete-bug Playwright test.",
  };
}

export async function prepareDeleteBug(
  page: Page,
  loginPage: LoginPage,
  bugBoardPage: BugBoardPage,
  bug: BugFixture
): Promise<void> {
  await loginPage.loginAsFirstUser();
  await expect(page).toHaveURL(/\/board$/);
  await bugBoardPage.createBug(bug);
}

export async function cleanupDeleteBug(
  bugBoardPage: BugBoardPage,
  bug: BugFixture
): Promise<void> {
  await bugBoardPage.deleteBug(bug.title);
}
