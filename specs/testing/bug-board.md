# Bug Board Test Plan

## Coverage Gap

Existing create, edit, close, delete, and search specs exercise board rows incidentally. None directly verifies the board table's complete column structure and ordering or its empty-data rendering.

## Test Data and Isolation

- Use fresh unique bug titles and clean up records created by each scenario.
- For the empty-board scenario, fulfill the board's `GET /api/bugs` request with an empty list rather than deleting shared database records.
- The default state filter is Open; assert only the fixture records relevant to the scenario.

## Test Scenarios

### 1. Board

#### 1.1. Display the board table with the required columns

**File:** `tests/bug-board/table-columns.spec.ts`

**Steps:**
1. Sign in and navigate to `/board`.
   - expect: A Bugs table is displayed with columns ordered ID, Severity, Title, Owner.
2. Create a uniquely titled bug with known severity and owner.
   - expect: Its row displays the generated numeric ID, uppercase severity, exact title, and exact owner in the corresponding columns.

#### 1.2. Display all open bugs returned by the board request

**File:** `tests/bug-board/open-bug-rows.spec.ts`

**Steps:**
1. Create two distinct open bugs with known values and load the board with the Open filter selected.
   - expect: Each created bug has one visible row with values matching the created bug.
   - expect: No fixture row is duplicated or omitted.

#### 1.3. Render the table when there are no bugs

**File:** `tests/bug-board/empty-board.spec.ts`

**Steps:**
1. Authenticate and arrange for `GET /api/bugs` to return an empty list.
   - expect: The Bugs table and its column headers remain visible.
   - expect: The table has no data rows.
   - expect: No stale bug row from another scenario is shown.
