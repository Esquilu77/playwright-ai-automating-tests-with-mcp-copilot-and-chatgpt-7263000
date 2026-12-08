# Title Bar Test Plan

## Coverage Gap

The current suite uses the title bar's New Bug, search, and Logout controls in other workflows, but does not assert the title bar's app identity or the presence and accessible names of its controls as a group.

## Test Scenarios

### 1. Title bar

#### 1.1. Show BuggyBoard identity and board actions

**File:** `tests/title-bar/title-bar.spec.ts`

**Steps:**
1. Sign in and open `/board`.
   - expect: A banner contains the BuggyBoard logo with accessible name `BuggyBoard` and the `BuggyBoard` heading.
   - expect: The banner exposes the Search bugs by title field, New Bug button, and Logout button.
   - expect: The app identity appears before the actions in the banner's reading order.
