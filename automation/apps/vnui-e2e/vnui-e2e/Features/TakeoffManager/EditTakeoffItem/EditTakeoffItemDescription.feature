Feature: EditTakeoffItemDescription

Scenario: Edit Takeoff Item Description
  Given the estimator is on the graphical takeoff page
  When the estimator updates the description of a takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager

  Examples:
    | estimator  |
    | VnQAPoovin |
