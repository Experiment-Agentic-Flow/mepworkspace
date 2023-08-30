Feature: AddTakeoffItemWithoutDefiningQuantities

As an estimator, I want to add new Takeoff Items so that I can link the Takeoff Quantities from these items to annotations on my drawing.

@Smoke
Scenario: Add new Takeoff Items without defining the Takeoff Quantities
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  When the estimator clicks the Add Takeoff button
  And enters the takeoff item details
  * clicks the Add Takeoff button
  Then the takeoff item should be added to the Takeoff Manager Table

  Examples:
    | estimator  |
    | VnQAPoovin |

Scenario: Clicking on the Cancel button in the New Takeoff Item side panel should cancel Takeoff
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  * the New Takeoff Item side panel is opened
  * the estimator has entered the takeoff item details
  When the estimator clicks the Cancel button
  Then the New Takeoff Item side panel should be closed
  And the takeoff should be cancelled

  Examples:
    | estimator  |
    | VnQAPoovin |


 Scenario: Clicking on the Close icon in the New Takeoff Item side panel should cancel Takeoff
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  * the New Takeoff Item side panel is opened
  * the estimator has entered the takeoff item details
  When the estimator clicks the close icon
  Then the New Takeoff Item side panel should be closed
  And the takeoff should be cancelled

  Examples:
    | estimator  |
    | VnQAPoovin |
