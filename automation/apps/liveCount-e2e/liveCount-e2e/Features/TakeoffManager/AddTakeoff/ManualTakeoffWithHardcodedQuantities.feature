@ignore
Feature: ManualTakeoffWithHardcodedQuantities

As an estimator, I'd like to input quantity values manually when adding new Takeoff Items.

@Smoke
Scenario: Add new Takeoff Item with manually entered quantity values
  Given the estimator for LcSelenium has logged in
  When the estimator performs a takeoff for a Window-based Item with manually entered quantity values
  Then the Takeoff Item should be added to the Takeoff Manager Table
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
