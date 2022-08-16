
Feature: Cost Type Table Page Feature

Background:
  Given the user has navigated to the cost type table page

@Smoke
Scenario: Create new cost type
  When the user clicks the +Add button in cost type table
  And types in the cost type name
  And selects a cost category
  Then the snackbar should appear with a "Cost Type successfully added." message on it

@Smoke
Scenario: Duplication of an existing cost type
  When the user clicks the cost type more button
  And selects Duplicate option from the more menu
  Then the cost type should be duplicated

@Smoke
Scenario: Delete a cost type
  Given there is at least two cost types
  When the user clicks the cost type more button
  And selects Delete option from the more menu
  Then the cost type should be deleted
  And the snackbar should appear with a "Cost Type successfully deleted" message on it
