# User Story

As a BuggyBoard user,
I want to delete bugs,
So that I can remove bugs that are incorrect or no longer needed.


# Design

- The "Edit bug" modal should have a "delete" button.
- Clicking the delete button should present a confirmation modal without deleting the bug.
- The confirmation modal should provide explicit confirm and cancel actions and follow the shared modal design rules.
- Canceling the confirmation modal should leave the bug unchanged and return to the "Edit bug" modal.
- Confirming deletion removes the bug from the database and closes the confirmation and edit modals.


# Acceptance Criteria

Scenario: Edit bug modal displays a delete button
  Given the user is authenticated into the app
  And the user is on the board page
  And there are bugs in the database
  When the user opens the edit modal for a bug
  Then the modal displays a delete button

Scenario: Clicking delete asks for confirmation without deleting the bug
  Given the user is authenticated into the app
  And the user is on the board page
  And there are bugs in the database
  When the user opens the edit modal for a bug
  And the user clicks the delete button
  Then a confirmation modal is displayed
  And the bug remains in the database

Scenario: Canceling bug deletion leaves the bug in place
  Given the user is authenticated into the app
  And the user is on the board page
  And there are bugs in the database
  When the user opens the edit modal for a bug
  And the user clicks the delete button
  And the user cancels the confirmation modal
  Then the confirmation modal is closed
  And the edit modal remains open
  And the bug remains in the database
  And the board continues to display that bug

Scenario: Confirming bug deletion removes the bug and closes the modals
  Given the user is authenticated into the app
  And the user is on the board page
  And there are bugs in the database
  When the user opens the edit modal for a bug
  And the user clicks the delete button
  And the user confirms deletion
  Then the bug is removed from the database
  And the confirmation and edit modals are closed
  And the board no longer displays that bug

