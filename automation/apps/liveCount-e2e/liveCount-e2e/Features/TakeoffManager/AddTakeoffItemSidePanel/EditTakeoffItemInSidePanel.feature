Feature: AddTakeoffItemSidePanel

When at least one of the Quantities in a Takeoff Item is linked to an annotation, the estimator shouldn't be able to change the Item Type
Prevent changing Item Type when Quantity is linked to an annotation in Takeoff


Scenario: Estimator cannot change Item Type when Quantity is linked to an annotation
  Given the estimator for LcSelenium has logged in
  And created a new job, uploaded the drawing and the scale has been set
  And the estimator navigated to the Quantity Takeoff page
  And opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and linked the Count quantity to an annotation
  When the estimator attempts to click the Item Type dropdown
  Then the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
