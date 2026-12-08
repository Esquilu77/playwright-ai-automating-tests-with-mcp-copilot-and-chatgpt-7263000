# Logout Test Plan

## Coverage Gap

No current test spec verifies logout, session invalidation, or post-logout navigation. The Playwright CLI confirmed that clicking Logout navigates to `/login`.

## Test Data and Isolation

- Sign in with an account from `users.json` for each scenario.
- Do not share browser storage between scenarios.

## Test Scenarios

### 1. Logout

#### 1.1. Log out from the board

**File:** `tests/logout/logout.spec.ts`

**Steps:**
1. Sign in and confirm the board is displayed.
2. Click Logout in the title bar.
   - expect: The app navigates to `/login`.
   - expect: The user is no longer authenticated.

#### 1.2. Block protected content after logout

**File:** `tests/logout/protected-route-after-logout.spec.ts`

**Steps:**
1. Sign in, log out, then navigate directly to `/board`.
   - expect: The app redirects to `/login`.
   - expect: Board content is not displayed.

#### 1.3. Keep the session invalid after browser back

**File:** `tests/logout/browser-back-after-logout.spec.ts`

**Steps:**
1. Sign in, log out, then use the browser Back control.
   - expect: The previous authenticated board is not restored.
   - expect: The user remains unauthenticated; any protected route is redirected to `/login`.

#### 1.4. Keep the session invalid after reload

**File:** `tests/logout/reload-after-logout.spec.ts`

**Steps:**
1. Sign in, log out, then reload the page.
   - expect: The login page remains displayed and the user is unauthenticated.
