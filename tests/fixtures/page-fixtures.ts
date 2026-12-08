import { test as base, expect } from "@playwright/test";
import { BugBoardPage } from "../pages/bug-board-page";
import { EditBugDialog } from "../pages/edit-bug-dialog";
import { LoginPage } from "../pages/login-page";

type Fixtures = {
  loginPage: LoginPage;
  bugBoardPage: BugBoardPage;
  editBugDialog: EditBugDialog;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  bugBoardPage: async ({ page }, use) => {
    await use(new BugBoardPage(page));
  },
  editBugDialog: async ({ page }, use) => {
    await use(new EditBugDialog(page));
  },
});

export { expect };
