# BuggyBoard: Create Bug E2E Test Plan

## Application Overview

Plan browser-based end-to-end coverage for creating a bug from the authenticated BuggyBoard board. The actual board exposes a New Bug action that opens a Create bug dialog with Title, Severity, Owner, and Description controls plus Save, Cancel, and Close controls. Severity defaults to MID; Owner is prefilled with the signed-in user. Valid saves close the dialog and add the created row to the board. Cover required-field feedback and dismissal without persistence. Use the existing login seed (`tests/seed.spec.ts`) to establish an authenticated state; use unique titles and assert only the test-created record so cases remain independent.

## Current Automation Coverage

`tests/tests-vibed/create-bug.spec.ts` covers a valid creation, the default owner, the create response, and visibility of the created row. The remaining dialog, persistence-after-reload, validation, dismissal, backdrop, and severity-choice scenarios below are planned but are not currently automated.

## Test Scenarios

### 1. Create a bug

**Seed:** `tests/seed.spec.ts`

#### 1.1. Open create bug dialog and show expected fields and defaults

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Start from the authenticated board using the seed setup.
    - expect: The board page is visible.
  2. Click the New Bug button in the title bar.
    - expect: A Create bug dialog opens.
  3. Inspect the dialog controls and initial values.
    - expect: Title, Severity, Owner, and Description controls are present, along with Save, Cancel, and Close.
    - expect: Owner is prefilled with the signed-in username.
    - expect: Severity defaults to MID and offers HIGH, MID, and LOW.

#### 1.2. Create a bug with valid details and verify it persists

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog and record the current board rows or use a unique title for isolation.
    - expect: The dialog is open.
  2. Enter a unique title containing ordinary text, select HIGH, retain the prefilled owner, and enter a description containing literal < and > characters.
    - expect: The entered values are visible in their respective controls.
    - expect: The selected severity is HIGH and uses the matching severity styling.
  3. Click Save and wait for the create request to finish.
    - expect: The dialog closes only after the save succeeds.
    - expect: The create request succeeds and returns the entered title, HIGH severity, current owner, and exact description.
    - expect: The board displays the new bug with a generated numeric ID, HIGH severity, title, and owner.
  4. Reload the board and locate the new bug by its unique title.
    - expect: The new bug remains visible after reload, confirming persistence.

#### 1.3. Reject a bug with a blank title

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog, leave Title blank, and provide valid values for the other controls, including a nonblank owner and description.
    - expect: The form is otherwise valid.
  2. Click Save.
    - expect: The dialog remains open.
    - expect: The user is informed that Title is required.
    - expect: No new bug is persisted or added to the board.

#### 1.4. Reject a bug with a blank owner

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog, clear the prefilled Owner, and provide valid title and description values while retaining a valid severity.
    - expect: Owner is empty while all other fields are valid.
  2. Click Save.
    - expect: The dialog remains open.
    - expect: The user is informed that Owner is required.
    - expect: No new bug is persisted or added to the board.

#### 1.5. Reject a bug with a blank description

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog, leave Description blank, and provide valid title and owner values while retaining a valid severity.
    - expect: Description is empty while all other fields are valid.
  2. Click Save.
    - expect: The dialog remains open.
    - expect: The user is informed that Description is required.
    - expect: No new bug is persisted or added to the board.

#### 1.6. Cancel creation without saving

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog and enter a unique title and some other unsaved form data.
    - expect: The dialog contains the unsaved values.
  2. Click Cancel, then search the board for the unique title.
    - expect: The dialog closes.
    - expect: No bug with the unique title appears or persists.

#### 1.7. Close creation with the X without saving

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog and enter a unique title.
    - expect: The dialog contains the unsaved title.
  2. Click the X control in the upper-right of the dialog, then search the board for the unique title.
    - expect: The dialog closes.
    - expect: No bug with the unique title appears or persists.

#### 1.8. Dismiss creation with Escape without saving

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog and enter a unique title.
    - expect: The dialog contains the unsaved title.
  2. Press Escape, then search the board for the unique title.
    - expect: The dialog closes.
    - expect: No bug with the unique title appears or persists.

#### 1.9. Backdrop click does not discard an in-progress bug

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog and enter a unique title and description.
    - expect: The dialog contains the unsaved values.
  2. Click the dimmed backdrop outside the dialog content.
    - expect: The dialog remains open.
    - expect: The values entered before the click are preserved.
    - expect: No bug is persisted.

#### 1.10. Severity choices can be selected when creating a bug

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the Create bug dialog and inspect the Severity options.
    - expect: HIGH, MID, and LOW are available, with MID selected by default.
  2. Select each severity option in turn.
    - expect: The selected option updates to the chosen severity.
    - expect: The selection uses the matching severity color token: HIGH #b84a2e, MID #a67c47, LOW #4a6b5e.
