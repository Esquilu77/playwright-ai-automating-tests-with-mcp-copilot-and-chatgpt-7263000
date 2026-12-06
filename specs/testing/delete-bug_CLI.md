# Delete Bug Test Plan

## Application Overview

BuggyBoard is a bug-tracking web app. Authenticated users create bugs from the board and open a bug's edit dialog by selecting its board row. This plan verifies the Delete action is available and that deleting a freshly created bug closes the dialog, removes the row, and remains removed after reload. Each scenario starts from the authenticated board seed and creates its own uniquely titled bug through the UI before testing deletion behavior.

## Test Scenarios

### 1. Delete bug

**Seed:** `tests/seed.spec.ts`

#### 1.1. should-show-delete-button-for-fresh-bug

**File:** `tests/delete-bug/should-show-delete-button-for-fresh-bug.spec.ts`

**Purpose:** Verify that a bug's edit dialog provides the Delete action.

**Preconditions:**
- `tests/seed.spec.ts` has authenticated the user and opened the board.
- The test will create its own fresh bug; it does not depend on existing board data.

**Steps (Arrange–Act–Assert):**

- **Arrange:** Create a fresh bug through the "New Bug" dialog with a unique test title, a valid severity, the current user as owner, and a non-empty description. Save it.
- **Act:** Open the board row matching the unique title created in Arrange.
- **Assert:**
  - The fresh bug appears in the board after it is created.
  - Its edit dialog opens.
  - The edit dialog displays the "Delete" button.

#### 1.2. should-delete-fresh-bug-and-keep-it-absent-after-reload

**File:** `tests/delete-bug/should-delete-fresh-bug-and-keep-it-absent-after-reload.spec.ts`

**Purpose:** Verify that deleting a bug created by this test closes the edit dialog, removes the bug from the board, and persists after reload.

**Preconditions:**
- `tests/seed.spec.ts` has authenticated the user and opened the board.
- The test will create its own fresh bug; it does not depend on existing board data.

**Steps (Arrange–Act–Assert):**

- **Arrange:** Create a fresh bug through the "New Bug" dialog with a unique test title, a valid severity, the current user as owner, and a non-empty description. Save it, then open the board row matching its unique title.
- **Act:** Click the exact "Delete" button in the edit dialog.
- **Assert:**
  - The fresh bug appeared in the board after it was created.
  - The edit dialog closes.
  - The uniquely titled bug is no longer displayed on the board.
- **Act (persistence check):** Reload the board page.
- **Assert:** The uniquely titled bug remains absent after reload.
