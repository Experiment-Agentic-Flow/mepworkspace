Feature: AddTakeoffItemWithoutDefiningQuantities

As an estimator, I'd like to input quantity values manually when adding new Takeoff Items.

@Smoke
Scenario: Add new Takeoff Items with manually entered quantity values
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  When the estimator clicks the Add Takeoff button
  And enters the takeoff item details
  * clicks the Add Takeoff button
  Then the takeoff item should be added to the Takeoff Manager Table

  Examples:
    | estimator  |
    | VnQAPoovin |
