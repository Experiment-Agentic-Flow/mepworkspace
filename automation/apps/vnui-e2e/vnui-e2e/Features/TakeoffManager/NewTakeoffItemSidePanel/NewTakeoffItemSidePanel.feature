Feature: AddNewTakeoffItem

As an estimator, I want to add new Takeoff Items so that I can link the Takeoff Quantities from these items to annotations on my drawing.

@Smoke
@AddNewTakeoffItem
Scenario: The estimator should be able to add new Takeoff Item
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  When the estimator clicks the Add Takeoff button
  And enters the Takeoff Item details
  * clicks the Create Takeoff button
  Then the Takeoff Item should be added to the Takeoff Manager Table

Examples:
  | estimator  |
  | VnQAPoovin |

Scenario: The estimator click the Cancel button, the side panel should close and no changes should be saved
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  * the New Takeoff Item side panel is opened
  * the estimator has entered the Takeoff Item details
  When the estimator clicks the Cancel button
  Then the New Takeoff Item side panel should be close
  And the takeoff should be cancelled

 Examples:
  | estimator  |
  | VnQAVenkat |


 Scenario: The estimator click the Close icon, the side panel should close and no changes should be saved
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  * the New Takeoff Item side panel is opened
  * the estimator has entered the Takeoff Item details
  When the estimator clicks the close icon
  Then the New Takeoff Item side panel should be close
  And the takeoff should be cancelled

 Examples:
  | estimator  |
  | VnQAVenkat |

