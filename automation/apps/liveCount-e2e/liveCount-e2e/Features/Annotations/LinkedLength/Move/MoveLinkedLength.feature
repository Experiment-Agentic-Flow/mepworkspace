@ignore @MoveLinkedLength
Feature: Move Linked Length

@ignore @movePoint
Scenario: Multi Select two length annotation groups and move to a new location
  Given the estimator for LcSelenium has logged in
  When the estimator multi selects and moves the two linked points in separate groups to a new location
  Then the estimator validates the updated lengths for both groups
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
