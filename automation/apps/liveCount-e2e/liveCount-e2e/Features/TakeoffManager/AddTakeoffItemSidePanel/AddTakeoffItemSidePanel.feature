Feature: AddTakeoffItemSidePanel

Scenario: When at least one of the Quantities in a Takeoff Item is linked to an annotation, the estimator shouldn't be able to change the Item Type
  Given the estimator for LcSelenium has logged in
  And created a new job, uploaded the drawing, and set the scale
  And navigated to the Quantity Takeoff page
  When the estimator opens the Add Takeoff Item side panel, enters the Item Description, selects Window from the Item Type dropdown, and links the Count quantity to an annotation
  Then the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
