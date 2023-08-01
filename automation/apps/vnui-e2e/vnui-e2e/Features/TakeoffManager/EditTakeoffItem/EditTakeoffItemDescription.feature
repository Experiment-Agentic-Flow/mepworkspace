Feature: EditTakeoffItemDescription

Scenario: Update Description of a Takeoff Item
  Given the estimator is on the graphical takeoff page
  When the estimator modifies the description of a takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager

  Examples:
    | estimator  |
    | VnQAPoovin |
