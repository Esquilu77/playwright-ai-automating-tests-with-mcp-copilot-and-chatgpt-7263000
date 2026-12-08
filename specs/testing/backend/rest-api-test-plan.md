# BuggyBoard REST API Test Plan

## Scope

Plan HTTP-level tests for every route registered in `backend/src/index.ts`. This is a test plan only; it does not add automated tests. Use an HTTP client or API test runner, not browser automation. Assertions are based on the current route and service behavior, with potential contract gaps called out separately below.

### Endpoint inventory

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/health` | `200` with API and database status |
| POST | `/api/login` | `200` with the authenticated username |
| GET | `/api/bugs` | `200` with all bugs, ordered by ID |
| GET | `/api/bugs/:id` | `200` with one bug |
| PUT | `/api/bugs/:id` | `200` with the updated bug |
| DELETE | `/api/bugs/:id` | `204` with no response body |
| POST | `/api/bugs` | `201` with the created bug |

All bug JSON objects contain `id`, `title`, `severity`, `owner`, `description`, and `state`. Severity is returned as `HIGH`, `MID`, or `LOW`; state is returned as `OPEN` or `CLOSED`.

## Test Setup and Isolation

- Start the backend against a disposable, initialized SQLite database. Reset or uniquely identify test records so cases do not depend on execution order or pre-existing data.
- For login, load a valid username/password pair from the repository's `users.json`; do not hard-code credentials in the plan or test logs.
- Use direct database setup only for fixtures that cannot be created through the API. Prefer creating and updating bugs through the API for endpoint integration cases.
- After writes, verify the response and persisted state using `GET /api/bugs/:id` or `GET /api/bugs`; clean up created records.
- Send JSON requests with `Content-Type: application/json`. For malformed JSON/parser cases, send deliberately invalid JSON and assert status without assuming a framework-specific error body.
- Current routes do not implement authentication middleware. Verify the unauthenticated behavior as noted in the cross-endpoint cases; do not assume authorization requirements not present in the API contract.
- `POST /api/bugs` requires title, severity, owner, and description. `PUT /api/bugs/:id` replaces these fields and also requires state; it is not a partial-update route.

## Test Scenarios

### 1. Health — `GET /api/health`

#### 1.1. Reports a healthy API and connected database

1. Send `GET /api/health` while the database is available.
   - expect: `200`.
   - expect: JSON `{ "ok": true, "message": "BuggyBoard API is running", "database": "connected" }`.

#### 1.2. Reports a database probe failure

1. In a controlled test environment, make the database `SELECT 1` probe fail, then request the health route.
   - expect: `200` with `ok: true`, the normal message, and `database: "error"`.
   - Note: This covers the explicit fallback in the current route; it is not a general database outage test for the other routes.

### 2. Login — `POST /api/login`

#### 2.1. Accepts valid credentials

1. Submit a valid credentials pair from `users.json`.
   - expect: `200` and `{ "username": "<trimmed username>" }`.
   - expect: The response does not contain the password.

#### 2.2. Trims whitespace around a valid username

1. Submit a valid username with leading/trailing whitespace and its exact password.
   - expect: `200`; response username is trimmed.

#### 2.3. Rejects an unknown username

1. Submit an unknown nonblank username and a nonblank password.
   - expect: `401` and `{ "error": "invalid_credentials", "message": "Invalid username or password." }`.

#### 2.4. Rejects an incorrect password

1. Submit a valid username with an incorrect nonblank password.
   - expect: The same `401` response as an unknown username; the response does not reveal which credential was incorrect.

#### 2.5. Rejects missing credentials

1. Submit an empty JSON object, or submit empty username and password strings.
   - expect: `400` and `{ "error": "missing_credentials", "message": "Please enter your username and password." }`.

#### 2.6. Rejects a blank username

1. Submit an empty or whitespace-only username and a nonblank password.
   - expect: `400` and `{ "error": "blank_username", "message": "Username cannot be blank." }`.

#### 2.7. Rejects a blank password

1. Submit a valid username and an empty password.
   - expect: `400` and `{ "error": "blank_password", "message": "Password cannot be blank." }`.

#### 2.8. Handles non-string and malformed request bodies

1. Submit `null`, an array, a number, a username/password with non-string values, and malformed JSON as separate requests.
   - expect: Invalid request data is rejected with a client error and does not produce a successful login or expose a stack trace.
   - Record the status/body for each case. The current route does not validate field types before calling `login`; a non-string username may cause an unhandled error and should be tracked as a contract gap if it does.

### 3. List bugs — `GET /api/bugs`

#### 3.1. Returns an empty collection

1. Start with no bug rows and request the collection.
   - expect: `200` and an empty JSON array `[]`.

#### 3.2. Returns every bug in ascending ID order

1. Seed at least three bugs with distinct values and IDs; request the collection.
   - expect: `200` and an array containing each bug exactly once in ascending `id` order.
   - expect: Each object includes all six bug fields, including `description` and `state`.

#### 3.3. Collection query parameters do not change the result

1. Repeat the collection request with an unrecognized query parameter.
   - expect: The route remains successful and returns the same complete collection; current code has no query-based filtering or pagination.

#### 3.4. Handles invalid JSON content on a body-less route

1. Send a `GET /api/bugs` request with a malformed JSON body and JSON content type.
   - expect: If the JSON parser rejects the body, it returns a client error and does not modify data. Capture the actual framework response; no endpoint-specific malformed-body schema is defined.

### 4. Get a bug — `GET /api/bugs/:id`

#### 4.1. Returns an existing bug

1. Create a bug, then request its numeric ID.
   - expect: `200` and the complete bug object with exact values and normalized severity/state.

#### 4.2. Returns not found for an unknown numeric ID

1. Request a numeric ID that is not present.
   - expect: `404` and `{ "error": "not_found", "message": "Bug not found." }`.

#### 4.3. Rejects a nonnumeric ID

1. Request an ID such as `abc`.
   - expect: `400` and `{ "error": "invalid_id", "message": "Bug ID must be a number." }`.

#### 4.4. Handles zero, negative, and very large numeric IDs

1. Request `0`, a negative ID, and a numeric ID outside the existing records.
   - expect: `404` with the not-found response when the path parses as a number but no matching row exists.

#### 4.5. Checks strictness of ID parsing

1. If a bug with ID `N` exists, request paths such as `/api/bugs/Nsuffix` and `/api/bugs/N.5`.
   - expect: Record whether these are rejected as invalid IDs or incorrectly resolve to `N`.
   - Current code uses `parseInt`, so numeric prefixes are accepted; treat rejection as the desired contract and record current acceptance as a defect, rather than baking it in as expected behavior.

### 5. Update a bug — `PUT /api/bugs/:id`

#### 5.1. Replaces all fields and returns the updated bug

1. Create a bug, then submit a complete replacement object with a changed title, severity, owner, description, and state.
   - expect: `200` and the updated bug with the same ID.
   - expect: The subsequent GET returns the same updated values.

#### 5.2. Normalizes severity and state

1. Update using mixed/lowercase valid severity and state values with surrounding whitespace (for example `low` and `closed`).
   - expect: `200`; returned and stored values are `LOW` and `CLOSED`.

#### 5.3. Trims text fields

1. Update title, owner, and description with leading/trailing whitespace and otherwise valid values.
   - expect: `200`; returned and stored text fields are trimmed.

#### 5.4. Rejects an invalid path ID

1. Send a valid update body to a path with a nonnumeric ID such as `abc`.
   - expect: `400` and the `invalid_id` response.

#### 5.5. Returns not found for an unknown ID

1. Submit an update for a numeric ID that does not exist.
   - expect: `404` and the `not_found` response, even if the body is also invalid; current service checks existence before field validation.

#### 5.6. Rejects each missing or blank required field

1. For separate requests, omit or blank each of `title`, `severity`, `owner`, and `description`, keeping other fields valid.
   - expect: `400`; errors are respectively `blank_title`, `blank_severity`, `blank_owner`, or `blank_description`.
2. Omit `state`, or submit it blank.
   - expect: `400` and `{ "error": "invalid_state", "message": "State must be Open or Closed." }`.
3. After each rejected request, GET the bug.
   - expect: No field has changed.

#### 5.7. Rejects invalid severity and state values

1. Submit a severity outside `high`, `mid`, or `low`; then submit a state outside `Open` or `Closed`.
   - expect: Severity returns `400` with `error: "blank_severity"` and message `"Severity is required (high, mid, or low)."`.
   - expect: State returns `400` with `error: "invalid_state"` and message `"State must be Open or Closed."`.
   - expect: The original bug remains unchanged.

#### 5.8. Rejects non-string fields and malformed JSON

1. Submit non-string values for each text field, a non-object JSON body, and malformed JSON as separate cases.
   - expect: Invalid/missing fields are rejected with a client error; no update is persisted.
   - For malformed JSON, assert the client-error status and capture the framework response rather than requiring an endpoint-specific body.

#### 5.9. Checks strictness of update ID parsing

1. Repeat the numeric-prefix and decimal-path checks from scenario 4.5 using a valid update body.
   - expect: Invalid ID syntax should not update a different bug.
   - Current `parseInt` behavior can resolve the prefix to an existing ID; report this as a defect if observed.

### 6. Delete a bug — `DELETE /api/bugs/:id`

#### 6.1. Deletes an existing bug

1. Create a bug and delete it by numeric ID.
   - expect: `204` with an empty response body.
   - expect: A subsequent GET for the ID returns `404`; the collection no longer contains it.

#### 6.2. Returns not found when deleting a nonexistent bug

1. Delete a numeric ID that is not present.
   - expect: `404` and `{ "error": "not_found", "message": "Bug not found." }`.

#### 6.3. Rejects a nonnumeric ID

1. Delete an ID such as `abc`.
   - expect: `400` and the `invalid_id` response; no bug is removed.

#### 6.4. Repeated deletion is not successful

1. Delete an existing bug, then repeat the same request.
   - expect: First request is `204`; second request is `404`.

#### 6.5. Checks strictness of delete ID parsing

1. With bug `N` present, delete using an ID with a numeric prefix or decimal suffix.
   - expect: Invalid ID syntax should not delete bug `N`.
   - Current `parseInt` behavior may delete the prefix-matched bug; report this as a defect if observed.

### 7. Create a bug — `POST /api/bugs`

#### 7.1. Creates a bug with valid fields

1. Submit a unique title, valid severity, owner, and description.
   - expect: `201` and a bug object with a generated integer ID and all six fields.
   - expect: Severity is uppercase and state is `OPEN`.
   - expect: GET by returned ID and the collection confirm persistence.

#### 7.2. Accepts supported severity values and normalizes them

1. Create separate bugs with each severity: `high`, `mid`, `low`, and uppercase equivalents; include surrounding whitespace in one case.
   - expect: Each valid request returns `201` with the corresponding uppercase severity.

#### 7.3. Trims text fields

1. Create a bug with leading/trailing whitespace around title, owner, and description.
   - expect: `201`; the response and stored record contain trimmed values.

#### 7.4. Creates distinct records for duplicate titles

1. Create two otherwise valid bugs with the same title.
   - expect: Both requests return `201` with different IDs; title is not a uniqueness constraint.

#### 7.5. Ignores client-supplied state and uses the default

1. Submit a valid request with an additional `state: "CLOSED"` field.
   - expect: `201` with state `OPEN`; create input does not accept a state field.

#### 7.6. Rejects each missing or blank required field

1. For separate requests, omit or blank each of `title`, `severity`, `owner`, and `description`, keeping other fields valid.
   - expect: `400`; errors are respectively `blank_title`, `blank_severity`, `blank_owner`, or `blank_description`.
   - expect: No record is created.

#### 7.7. Rejects invalid severity

1. Submit an unsupported severity such as `critical`.
   - expect: `400` and `{ "error": "blank_severity", "message": "Severity is required (high, mid, or low)." }`.
   - expect: No record is created.

#### 7.8. Rejects non-string fields, non-object bodies, and malformed JSON

1. Submit non-string values for each required text field, then a non-object body and malformed JSON.
   - expect: Non-string/missing field values are rejected with the relevant `400` field error and create no record.
   - expect: Malformed JSON produces a client-error response and creates no record; capture parser response without assuming a custom JSON error body.

### 8. Cross-endpoint and HTTP contract checks

#### 8.1. Bug routes are currently accessible without login

1. Without calling `/api/login`, issue a bug list request and perform create/get/update/delete using an isolated record.
   - expect: The current routes allow these requests because no authentication middleware is installed.
   - Treat this as a behavior observation, not an authorization requirement; ask for a separate API contract if protection is intended.

#### 8.2. Unsupported methods and unknown paths are not mistaken for API success

1. Send an unsupported method to each resource path and request an unregistered `/api/...` path.
   - expect: A non-success response (normally Express `404`); no data is created, changed, or deleted.
   - Do not require a JSON error schema unless the API defines one.

#### 8.3. CORS preflight

1. Send an `OPTIONS` preflight request for a supported API route with origin `http://localhost:5173` and the expected method/header.
   - expect: The response permits the configured origin, methods, and `Content-Type` header.
   - Note the actual preflight status/headers: the route file sets CORS headers but does not register an explicit OPTIONS handler.

## Contract Gaps to Track

- ID parsing uses `parseInt`, so IDs with a numeric prefix (such as `12abc`) or decimal suffix may resolve to another bug instead of returning `400`.
- Login reads `username` and `password` as if they were strings but does not validate runtime types. Non-string values should be tested for a controlled client error and may currently cause an unhandled server error.
- Bug routes have no authentication middleware. This plan records the current behavior without imposing a new access-control requirement.
- `PUT` is a full replacement: omitted required fields are treated as blank, and `state` is mandatory. Confirm this contract before designing client behavior around partial updates.
- The health route reports `ok: true` even when its database probe fails; assert the current response and consider whether `ok` should instead reflect database availability.
