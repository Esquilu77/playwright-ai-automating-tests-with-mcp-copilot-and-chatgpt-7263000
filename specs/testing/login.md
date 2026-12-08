# Login Test Plan

## Coverage Gap

The current specs use successful login as setup, but do not independently verify login-page behavior. `tests/seed.spec.ts` covers a successful login and is excluded from `npm test` by the `@seed` grep; other specs invoke the login helper only as a precondition.

## Test Data and Isolation

- Start every scenario in a fresh browser context with no authenticated state.
- Use the first account in `users.json` for valid-credential scenarios.
- Keep each scenario independent; do not rely on the seed spec running first.

## Test Scenarios

### 1. Login

#### 1.1. Display the login form

**File:** `tests/login/display-login-form.spec.ts`

**Steps:**
1. Navigate to `/login` while unauthenticated.
   - expect: The page displays the BuggyBoard login form with Username, Password, and Login controls.
   - expect: The Password control masks its value when text is entered.

#### 1.2. Redirect unauthenticated users from protected pages

**File:** `tests/login/protected-route-redirect.spec.ts`

**Steps:**
1. Navigate directly to `/board` without authenticating.
   - expect: The app redirects to `/login`.
   - expect: Protected board content is not displayed.

#### 1.3. Show a generic error for invalid credentials

**File:** `tests/login/invalid-credentials.spec.ts`

**Steps:**
1. Submit an unknown username with a non-empty password.
   - expect: The user remains on `/login` and sees the generic message `Invalid username or password.`
2. Repeat with a valid username and an incorrect password.
   - expect: The same generic message appears; the app does not reveal which credential was incorrect.

#### 1.4. Validate missing credentials

**File:** `tests/login/blank-credentials.spec.ts`

**Steps:**
1. Submit a blank username with a non-empty password.
   - expect: The user is not authenticated and sees the blank-username validation message.
2. Submit a valid username with a blank password.
   - expect: The user is not authenticated and sees the blank-password validation message.
3. Submit both fields blank.
   - expect: The user is not authenticated and sees the missing-credentials validation message.

#### 1.5. Submit with Enter from either field

**File:** `tests/login/submit-with-enter.spec.ts`

**Steps:**
1. Enter valid credentials and press Enter while focused in Username.
   - expect: Login succeeds and the app navigates to `/board`.
2. Repeat from Password in a fresh unauthenticated context.
   - expect: Login succeeds and the app navigates to `/board`.

#### 1.6. Trim username whitespace

**File:** `tests/login/trim-username.spec.ts`

**Steps:**
1. Enter a valid username with leading and trailing whitespace and its correct password.
   - expect: Login succeeds and the app navigates to `/board`.

#### 1.7. Redirect an authenticated user away from login

**File:** `tests/login/authenticated-login-redirect.spec.ts`

**Steps:**
1. Sign in, then navigate to `/login`.
   - expect: The app redirects to `/board`.

#### 1.8. Preserve authentication across reload

**File:** `tests/login/session-persistence.spec.ts`

**Steps:**
1. Sign in and reload `/board`.
   - expect: The user remains authenticated and the board is displayed.
