Feature: EditTakeoffItemDescription

Scenario: Update Description of a Takeoff Item
  Given the estimator is on the graphical takeoff page
  And the estimator has added a new Takeoff Item
  When the estimator modifies the description of the recently added takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager

  Examples:
    | estimator  |
    | VnQAPoovin |
