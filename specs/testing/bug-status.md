# Bug Status Test Plan

## Coverage Gap

`tests/tests-vibed/close-bug.spec.ts` verifies changing an open bug to Closed and confirms it disappears from the default Open board after reload. No current spec checks the state filter itself, reopening a bug, the default-open behavior for newly created bugs, or interactions between state, search, and sort.

## Test Data and Isolation

- Create uniquely titled bugs through the UI and clean them up after each scenario.
- Verify state changes with user-visible board behavior and, where useful, the update response.
- Avoid relying on the existing database contents; use unique titles to distinguish fixtures.

## Test Scenarios

### 1. Bug status

#### 1.1. Create new bugs as Open

**File:** `tests/bug-status/new-bug-defaults-open.spec.ts`

**Steps:**
1. Create a bug through New Bug.
   - expect: The create form does not expose a State field.
   - expect: The bug is saved as Open and appears with the Open filter selected.

#### 1.2. Default to the Open filter

**File:** `tests/bug-status/default-open-filter.spec.ts`

**Steps:**
1. Prepare one open fixture and one closed fixture, then navigate to the board.
   - expect: Open is selected by default.
   - expect: The open fixture is visible and the closed fixture is absent.

#### 1.3. Show only Closed bugs when selected

**File:** `tests/bug-status/closed-filter.spec.ts`

**Steps:**
1. Prepare one open fixture and one closed fixture, then select Closed.
   - expect: Closed is selected.
   - expect: The closed fixture is visible and the open fixture is absent.
2. Select Open.
   - expect: The open fixture is visible and the closed fixture is absent.

#### 1.4. Reopen a closed bug

**File:** `tests/bug-status/reopen-bug.spec.ts`

**Steps:**
1. Close a fixture using its edit dialog, select Closed, and reopen it by setting State to Open and saving.
   - expect: The bug leaves the Closed view and appears in the Open view.
   - expect: The updated state persists after reloading the board.

#### 1.5. Combine state filtering with search and sorting

**File:** `tests/bug-status/filter-search-sort.spec.ts`

**Steps:**
1. Prepare open and closed fixtures whose titles include a unique token; select Closed and enter the token in Search bugs by title.
   - expect: Only closed fixtures matching the title token are displayed.
2. Sort the matching rows by Title.
   - expect: The rows remain limited to the selected state and query, appear in title order, and retain the sort indicator.

#### 1.6. Show the no-match message for the selected state and query

**File:** `tests/bug-status/no-matching-status-search.spec.ts`

**Steps:**
1. Select Closed and search for a unique title token that matches no closed bug.
   - expect: `No bugs matched.` is displayed.
   - expect: No bug data rows are displayed.
