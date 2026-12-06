# Search Board Test Plan

## Application Overview

BuggyBoard lets authenticated users filter the board by bug title as they type. Search is case-insensitive and normalizes whitespace and punctuation; it must not disturb the current sort order. The board provides a clear control and a no-results message. Every scenario creates its own unique bugs before interacting with search and deletes those bugs afterward, so the plan does not depend on pre-existing database contents.

## Test Data Lifecycle

**Seed:** `tests/seed.spec.ts`

- Start each scenario authenticated on `/board`, using the first user and login flow from the seed.
- In the scenario's setup, create all required bugs through **New Bug** before the scenario's first search action. Use unique titles for each run, the current user as owner, a valid severity, and a non-empty description. Created bugs are OPEN and should appear on the default board.
- Confirm each created bug is visible before performing the scenario's search steps. Use descriptions that include the query only where a scenario specifically checks that search is title-only.
- In `afterEach`, clear any active search, then open and delete every bug successfully created by that scenario using its exact unique title and the edit dialog's **Delete** button. Verify each created row is absent. Cleanup must run even when an assertion fails, and must not delete pre-existing bugs.

## Test Scenarios

### 1. Blank search

**Seed:** `tests/seed.spec.ts`

#### 1.1. should-show-all-bugs-when-search-is-blank

**File:** `tests/search-board_CLI/should-show-all-bugs-when-search-is-blank.spec.ts`

**Setup:** Create at least two fresh bugs with distinct unique titles and confirm both are on the board. Record the board's visible bug IDs before and after creating them so the expected set includes pre-existing rows as well as the new fixtures.

**Steps:**
1. Leave the search field blank.
   - expect: The search field is empty.
   - expect: Every bug ID recorded during setup is represented by a visible board row.
   - expect: The board does not display `No bugs matched.`

### 2. Live title filtering

**Seed:** `tests/seed.spec.ts`

#### 2.1. should-filter-by-title-as-query-is-typed

**File:** `tests/search-board_CLI/should-filter-by-title-as-query-is-typed.spec.ts`

**Setup:** Create two fresh bugs whose titles contain a unique query token and one fresh bug whose title does not contain that token but whose description does. Confirm all three are visible before searching.

**Steps:**
1. Type the unique token into **Search bugs by title**, one character at a time.
   - expect: The two bugs whose titles contain the token remain visible as the query is entered.
   - expect: The bug whose title does not contain the token is not visible, even though its description contains the token.
   - expect: No `No bugs matched.` message is displayed.

### 3. Search normalization

**Seed:** `tests/seed.spec.ts`

#### 3.1. should-match-case-punctuation-and-collapsed-whitespace

**File:** `tests/search-board_CLI/should-match-case-punctuation-and-collapsed-whitespace.spec.ts`

**Setup:** Create fresh bugs with titles that include `Login fails`, `Issue with log-in`, a phrase with repeated internal spaces (for example `Double   spacing`), a phrase with one internal space (for example `Single spacing`), and an unrelated title. Include a unique run marker in each title without interrupting those searchable phrases. Confirm all five bugs are visible before searching.

**Steps:**
1. Search for `LOGIN`.
   - expect: The `Login fails` and `Issue with log-in` fixtures are visible, demonstrating case-insensitive matching and punctuation normalization in titles.
   - expect: The unrelated fixture is not visible.
2. Replace the query with `Double spacing`.
   - expect: The fixture titled with repeated spaces between `Double` and `spacing` is visible.
   - expect: The unrelated fixture is not visible.
3. Replace the query with `single    spacing`.
   - expect: The `Single spacing` fixture is visible despite the query's repeated spaces.
   - expect: The unrelated fixture is not visible.
4. Replace the query with `log-in`.
   - expect: Both login fixtures remain visible, demonstrating punctuation normalization on the query as well as the titles.

### 4. Clear search

**Seed:** `tests/seed.spec.ts`

#### 4.1. should-clear-search-and-restore-the-board

**File:** `tests/search-board_CLI/should-clear-search-and-restore-the-board.spec.ts`

**Setup:** Create two fresh bugs whose titles contain a unique query token and one fresh bug whose title does not. Confirm all three are visible before searching.

**Steps:**
1. Enter the unique token in **Search bugs by title**.
   - expect: Only the two matching fixture bugs are visible.
   - expect: The **Clear search** control is visible.
2. Click **Clear search**.
   - expect: The search field is empty.
   - expect: All three fixture bugs are visible again.
   - expect: The board does not display `No bugs matched.`
   - expect: The **Clear search** control is no longer visible.

### 5. Sort preservation

**Seed:** `tests/seed.spec.ts`

#### 5.1. should-preserve-title-sort-while-filtering

**File:** `tests/search-board_CLI/should-preserve-title-sort-while-filtering.spec.ts`

**Setup:** Create two fresh bugs with titles containing the same unique token, one with an `Alpha` suffix and one with a `Zulu` suffix, plus a third fresh bug whose title does not contain the token. Confirm all three are visible before searching.

**Steps:**
1. Sort the board by **Title** ascending.
   - expect: The `Alpha` fixture appears before the `Zulu` fixture.
   - expect: The Title column shows its ascending sort indicator.
2. Search for the unique token.
   - expect: The matching `Alpha` and `Zulu` fixtures remain visible in the same order.
   - expect: The non-matching fixture is not visible.
   - expect: The Title column retains its ascending sort indicator.

### 6. No matching bugs

**Seed:** `tests/seed.spec.ts`

#### 6.1. should-show-no-bugs-matched-for-unique-query

**File:** `tests/search-board_CLI/should-show-no-bugs-matched-for-unique-query.spec.ts`

**Setup:** Create at least two fresh bugs with unique titles that do not contain a separate, unique no-match query. Confirm the new bugs are visible before searching.

**Steps:**
1. Search for the unique no-match query.
   - expect: The board displays `No bugs matched.`
   - expect: No bug data rows are shown.

**Cleanup:** Clear the active search, delete every fresh fixture created in setup through its edit dialog, and verify those exact titles no longer appear on the board.
