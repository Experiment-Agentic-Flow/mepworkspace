Feature: EditTakeoffItemDescription

@Smoke
Scenario: Edit Takeoff Item Description
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  When the estimator updates the description of a takeoff item
  And presses the tab key

  Examples:
    | estimator  |
    | VnQAPoovin | 
