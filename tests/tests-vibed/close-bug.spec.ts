import { readFileSync } from "node:fs";
import { expect, test } from "../fixtures/page-fixtures";

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as Array<{ username: string; password: string }>;

test.use({ video: "on" });

test("logs in and closes an existing bug", async ({
  page,
  loginPage,
  bugBoardPage,
  editBugDialog,
}) => {
  const user = users[0];

  const bugsResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/bugs") &&
      response.request().method() === "GET"
  );
  await loginPage.loginAsFirstUser();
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
    await bugBoardPage.reload();
    await reloadResponsePromise;
  }

  const targetBugRow = bugBoardPage.bugRowById(targetBug.id);
  await expect(targetBugRow).toHaveCount(1);
  const openBugCountBefore = await bugBoardPage.openBugRows.count();

  await bugBoardPage.openBugById(targetBug.id);
  await expect(editBugDialog.dialog).toBeVisible();
  await editBugDialog.selectState("closed");

  const updateResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/bugs/${targetBug.id}`) &&
      response.request().method() === "PUT"
  );
  const saveButton = editBugDialog.action("Save");
  await expect(saveButton).toBeEnabled();
  await editBugDialog.save();

  const updateResponse = await updateResponsePromise;
  expect(updateResponse.status()).toBe(200);
  await expect(await updateResponse.json()).toMatchObject({ state: "CLOSED" });
  await expect(editBugDialog.dialog).toBeHidden();
  await expect(targetBugRow).toHaveCount(0);
  await expect(bugBoardPage.openBugRows).toHaveCount(openBugCountBefore - 1);

  const reloadResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/bugs") &&
      response.request().method() === "GET"
  );
  await bugBoardPage.reload();
  await reloadResponsePromise;
  await expect(targetBugRow).toHaveCount(0);
  await expect(bugBoardPage.openBugRows).toHaveCount(openBugCountBefore - 1);
});
