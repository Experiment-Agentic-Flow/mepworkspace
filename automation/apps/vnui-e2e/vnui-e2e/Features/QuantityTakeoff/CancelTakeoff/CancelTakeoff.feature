Feature: CancelTakeoff

As an estimator, I would like to cancel Takeoff.
This will allow me to close the side panel  for adding a new Takeoff Item,
and any annotations I've drawn for that new Takeoff Item should be removed from the drawing.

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
