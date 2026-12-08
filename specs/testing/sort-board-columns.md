# Sort Board Columns Test Plan

## Coverage Gap

The current suite verifies Title ascending while filtering in `tests/search-board_CLI/should-preserve-title-sort-while-filtering.spec.ts`. It does not independently verify the default sort, descending order, sorting by ID, Severity, or Owner, or that only one column is active.

## Test Data and Isolation

- Create fresh open fixtures with unique title tokens and values chosen to make each requested ordering unambiguous.
- Filter to the unique title token when necessary so pre-existing board records do not affect expected order.
- Delete only records created by the scenario.

## Test Scenarios

### 1. Sort board columns

#### 1.1. Apply the default Severity descending order

**File:** `tests/sort-board-columns/default-severity-sort.spec.ts`

**Steps:**
1. Create one fixture at each severity: HIGH, MID, and LOW.
   - expect: The board orders those fixtures HIGH, MID, LOW by default.
   - expect: Severity shows the descending indicator and the other headers show none.

#### 1.2. Sort ID, Severity, Title, and Owner in both directions

**File:** `tests/sort-board-columns/sort-each-column.spec.ts`

**Steps:**
1. Prepare at least three fixture rows whose IDs, severities, titles, and owners can be distinguished.
2. Click ID, Severity, Title, and Owner separately.
   - expect: The first click on an inactive column sorts its rows ascending and shows an up indicator on that column only.
3. Click each active column a second time.
   - expect: Its rows sort descending and its indicator changes to down.
   - expect: The remaining headers do not show sort indicators.

#### 1.3. Switch the active sort column

**File:** `tests/sort-board-columns/single-active-sort.spec.ts`

**Steps:**
1. Sort by Owner, then click Severity.
   - expect: Severity becomes the only active sort column.
   - expect: Owner's indicator is removed and visible rows follow Severity order.

#### 1.4. Preserve sort direction while changing the state filter

**File:** `tests/sort-board-columns/sort-with-state-filter.spec.ts`

**Steps:**
1. Sort the board by Title, select Closed, and inspect the matching closed fixtures.
   - expect: Only closed fixtures remain visible in the selected Title order.
   - expect: The Title direction indicator remains unchanged.
