Feature: CancelTakeoff

As an estimator, I would like to cancel Takeoff.
This will allow me to close the side panel  for adding a new Takeoff Item,
and any annotations I've drawn for that new Takeoff Item should be removed from the drawing.

Scenario: Clicking on the Cancel button in the New Takeoff Item side panel should cancel Takeoff
  Given the estimator for LcSelenium has logged in
  And created a new job, uploaded the drawing and the scale has been set
  And the estimator navigated to the Quantity Takeoff page
  And opened the Add Takeoff Item side panel, and entered the takeoff item details
  When the estimator clicks the Cancel button
  Then the New Takeoff Item side panel should be closed

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |

 Scenario: Clicking on the Close icon in the New Takeoff Item side panel should cancel Takeoff
  Given the estimator for LcSelenium has logged in
  And created a new job, uploaded the drawing and the scale has been set
  And the estimator navigated to the Quantity Takeoff page
  And opened the Add Takeoff Item side panel, and entered the takeoff item details
  When the estimator clicks the close icon
  Then the New Takeoff Item side panel should be closed

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
