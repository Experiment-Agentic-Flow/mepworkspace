Feature: DeleteTakeoffItem

Scenario: Delete a Takeoff Item that does not have annotations linked
  Given the estimator is on the graphical takeoff page
  And the estimator has added a new Takeoff Item
  When the estimator selects an item in the Takeoff Manager Table
  And clicks the delete button
  Then the delete confirmation toast should be displayed
  And the Takeoff Manager Table should not contain the deleted item

  Examples:
    | estimator  |
    | VnQAPoovin |
