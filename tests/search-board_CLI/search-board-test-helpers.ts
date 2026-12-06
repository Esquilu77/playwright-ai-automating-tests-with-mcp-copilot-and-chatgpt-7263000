import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { BugBoardPage, type BugFixture } from "../pages/bug-board-page";
import { LoginPage } from "../pages/login-page";

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as Array<{ username: string; password: string }>;

export function newRunId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createBugFixture(
  title: string,
  description = `Created by a search-board test: ${title}`
): BugFixture {
  return {
    title,
    severity: "MID",
    owner: users[0].username,
    description,
  };
}

export async function loginAndCreateBugs(
  page: Page,
  fixtures: BugFixture[]
): Promise<string[]> {
  await new LoginPage(page).loginAsFirstUser();
  await expect(page).toHaveURL(/\/board$/);

  const board = new BugBoardPage(page);
  const initialBugIds = await board.visibleBugIds();
  for (const fixture of fixtures) {
    await board.createBug(fixture);
  }

  return initialBugIds;
}

export async function cleanupBugs(
  board: BugBoardPage,
  fixtures: BugFixture[]
): Promise<void> {
  await board.dismissOpenDialogs();
  await board.resetSearch();
  for (const fixture of fixtures) {
    await board.deleteBug(fixture.title);
    await expect(board.bugRow(fixture.title)).toHaveCount(0);
  }
}
