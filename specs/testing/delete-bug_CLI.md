# Delete Bug Test Plan

## Application Overview

Authenticated users can open a bug's edit modal from the board. Clicking Delete opens a confirmation modal; the bug must remain in place unless the user confirms. Cancel, the confirmation modal's close control, and Escape all dismiss confirmation without deleting the bug. Each scenario starts from the authenticated board seed and creates its own uniquely titled bug through the UI.

## Test Setup and Isolation

- **Seed:** `tests/seed.spec.ts` logs in and opens the board.
- Create a fresh bug for each scenario with a unique title, valid severity, the current user as owner, and a non-empty description.
- Use the existing page-object fixtures for board and edit-modal interactions. Extend the page objects as needed to interact with and assert on the confirmation modal.
- Clean up any scenario bug that remains after the test, confirming deletion through the UI. Do not rely on another scenario's data.

## Test Scenarios

### 1. Delete bug

**Seed:** `tests/seed.spec.ts`

#### 1.1. should-show-delete-button-for-fresh-bug

**File:** `tests/delete-bug_CLI/should-show-delete-button-for-fresh-bug.spec.ts`

**Steps:**
  1. Create a fresh bug and save it.
    - expect: The new bug appears on the board.
  2. Open the board row matching the fresh bug's unique title.
    - expect: The edit modal for that bug is displayed.
    - expect: The edit modal displays the "Delete" button.

#### 1.2. should-open-confirmation-without-deleting-bug

**File:** `tests/delete-bug_CLI/should-open-confirmation-without-deleting-bug.spec.ts`

**Steps:**
  1. Create a fresh bug and open its edit modal.
    - expect: The bug appears on the board.
  2. Click the "Delete" button in the edit modal.
    - expect: A "Delete bug?" confirmation modal is displayed.
    - expect: The confirmation modal provides "Cancel" and "Delete bug" actions.
    - expect: The bug remains on the board until deletion is confirmed.

#### 1.3. should-cancel-delete-and-keep-bug

**File:** `tests/delete-bug_CLI/should-cancel-delete-and-keep-bug.spec.ts`

**Steps:**
  1. Create a fresh bug and open its edit modal.
  2. Click the "Delete" button, then click "Cancel" in the confirmation modal.
    - expect: The confirmation modal closes.
    - expect: The edit modal remains open.
    - expect: The bug remains on the board.

#### 1.4. should-close-confirmation-and-keep-bug

**File:** `tests/delete-bug_CLI/should-close-confirmation-and-keep-bug.spec.ts`

**Steps:**
  1. Create a fresh bug and open its edit modal.
  2. Click the "Delete" button, then click the confirmation modal's "Close" control.
    - expect: The confirmation modal closes.
    - expect: The edit modal remains open.
    - expect: The bug remains on the board.

#### 1.5. should-dismiss-confirmation-with-escape-and-keep-bug

**File:** `tests/delete-bug_CLI/should-dismiss-confirmation-with-escape-and-keep-bug.spec.ts`

**Steps:**
  1. Create a fresh bug and open its edit modal.
  2. Click the "Delete" button, then press Escape.
    - expect: The confirmation modal closes.
    - expect: The edit modal remains open.
    - expect: The bug remains on the board.

#### 1.6. should-confirm-delete-and-keep-bug-absent-after-reload

**File:** `tests/delete-bug_CLI/should-confirm-delete-and-keep-bug-absent-after-reload.spec.ts`

**Steps:**
  1. Create a fresh bug and open its edit modal.
    - expect: The bug appears on the board.
  2. Click the "Delete" button, then click "Delete bug" in the confirmation modal.
    - expect: The confirmation and edit modals close.
    - expect: The bug no longer appears on the board.
  3. Reload the board.
    - expect: The bug remains absent.
