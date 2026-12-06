import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { BugBoardPage } from "../pages/bug-board-page";
import { EditBugDialog } from "../pages/edit-bug-dialog";
import { LoginPage } from "../pages/login-page";

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as Array<{ username: string; password: string }>;

test.use({ video: "on" });

test("logs in and closes an existing bug", async ({ page }) => {
  const user = users[0];
  const board = new BugBoardPage(page);
  const editDialog = new EditBugDialog(page);

  const bugsResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/bugs") &&
      response.request().method() === "GET"
  );
  await new LoginPage(page).loginAsFirstUser();
  await expect(page).toHaveURL(/\/board$/);

  const bugsResponse = await bugsResponsePromise;
  const bugs = (await bugsResponse.json()) as Array<{
    id: number;
    title: string;
    state: string;
  }>;
  let targetBug = bugs.find((bug) => bug.state.toUpperCase() === "OPEN");

  if (!targetBug) {
    const createResponse = await page.request.post(
      new URL("/api/bugs", page.url()).toString(),
      {
        data: {
          title: `Bug to close ${Date.now()}`,
          severity: "mid",
          owner: user.username,
          description: "Created as test data for the close-bug workflow.",
        },
      }
    );
    expect(createResponse.status()).toBe(201);
    targetBug = (await createResponse.json()) as {
      id: number;
      title: string;
      state: string;
    };

    const reloadResponsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/bugs") &&
        response.request().method() === "GET"
    );
    await board.reload();
    await reloadResponsePromise;
  }

  const targetBugRow = board.bugRowById(targetBug.id);
  await expect(targetBugRow).toHaveCount(1);
  const openBugCountBefore = await board.openBugRows.count();

  await board.openBugById(targetBug.id);
  await expect(editDialog.dialog).toBeVisible();
  await editDialog.selectState("closed");

  const updateResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/bugs/${targetBug.id}`) &&
      response.request().method() === "PUT"
  );
  const saveButton = editDialog.action("Save");
  await expect(saveButton).toBeEnabled();
  await editDialog.save();

  const updateResponse = await updateResponsePromise;
  expect(updateResponse.status()).toBe(200);
  await expect(await updateResponse.json()).toMatchObject({ state: "CLOSED" });
  await expect(editDialog.dialog).toBeHidden();
  await expect(targetBugRow).toHaveCount(0);
  await expect(board.openBugRows).toHaveCount(openBugCountBefore - 1);

  const reloadResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/bugs") &&
      response.request().method() === "GET"
  );
  await board.reload();
  await reloadResponsePromise;
  await expect(targetBugRow).toHaveCount(0);
  await expect(board.openBugRows).toHaveCount(openBugCountBefore - 1);
});
