
Feature: Cost Type Table Page Feature

Background:
  Given the cost library admin has navigated to the cost type table page

@Smoke
Scenario: Create new cost type
  Given the cost library admin clicked the +Add button on the cost type table
  When the admin gives the cost type a "unique" name
  And selects a cost category
  Then "Cost Type successfully added." notification should appear on the snackbar

@Smoke
Scenario: Duplication of an existing cost type
  Given the cost library admin clicked the cost type more button
  When the admin selects Duplicate option from the more menu
  Then the cost type should be duplicated

@Smoke
Scenario: Delete a cost type
  Given there is at least two cost types
  And the cost library admin clicked the cost type more button
  When the admin selects Delete option from the more menu
  Then the cost type should be deleted
  And "Cost Type successfully deleted" notification should appear on the snackbar
