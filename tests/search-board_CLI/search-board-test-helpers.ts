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

export function searchField(page: Page) {
  return page.getByRole("search", { name: "Search bugs by title" });
}

export async function visibleBugIds(page: Page): Promise<string[]> {
  const rows = page
    .getByRole("table", { name: "Bugs" })
    .getByRole("rowgroup")
    .nth(1)
    .getByRole("button");

  return Promise.all(
    Array.from({ length: await rows.count() }, async (_, index) =>
      (await rows.nth(index).getByRole("cell").nth(0).innerText()).trim()
    )
  );
}

export async function visibleBugTitles(page: Page): Promise<string[]> {
  const rows = page
    .getByRole("table", { name: "Bugs" })
    .getByRole("rowgroup")
    .nth(1)
    .getByRole("button");

  return Promise.all(
    Array.from({ length: await rows.count() }, async (_, index) =>
      (await rows.nth(index).getByRole("cell").nth(2).innerText()).trim()
    )
  );
}

export async function loginAndCreateBugs(
  page: Page,
  fixtures: BugFixture[]
): Promise<string[]> {
  await new LoginPage(page).loginAsFirstUser();
  await expect(page).toHaveURL(/\/board$/);

  const initialBugIds = await visibleBugIds(page);
  const board = new BugBoardPage(page);
  for (const fixture of fixtures) {
    await board.createBug(fixture);
  }

  return initialBugIds;
}

export async function cleanupBugs(
  page: Page,
  fixtures: BugFixture[]
): Promise<void> {
  const createDialog = page.getByRole("dialog", { name: "Create bug" });
  if (await createDialog.isVisible()) {
    await createDialog.getByRole("button", { name: "Cancel" }).click();
  }

  const editDialog = page.getByRole("dialog", {
    name: /^Edit bug #\d+$/,
  });
  if (await editDialog.isVisible()) {
    await editDialog.getByRole("button", { name: "Cancel" }).click();
  }

  const search = searchField(page);
  if (await search.count()) {
    await search.fill("");
  }

  const board = new BugBoardPage(page);
  for (const fixture of fixtures) {
    await board.deleteBug(fixture.title);
    await expect(board.bugRow(fixture.title)).toHaveCount(0);
  }
}
