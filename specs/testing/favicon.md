# Favicon Test Plan

## Coverage Gap

No current Playwright spec verifies that the application references or serves its favicon. Playwright CLI exploration found a `rel="icon"` link resolving to `/favicon.ico`.

## Test Scenarios

### 1. Favicon

#### 1.1. Reference and serve the BuggyBoard favicon

**File:** `tests/favicon/favicon.spec.ts`

**Steps:**
1. Load a BuggyBoard page.
   - expect: The document contains a `rel="icon"` link pointing to `/favicon.ico`.
2. Request the favicon URL.
   - expect: The request succeeds and returns an icon content type.
   - expect: The URL resolves to the BuggyBoard asset specified in `specs/features/01-favicon.md`.
