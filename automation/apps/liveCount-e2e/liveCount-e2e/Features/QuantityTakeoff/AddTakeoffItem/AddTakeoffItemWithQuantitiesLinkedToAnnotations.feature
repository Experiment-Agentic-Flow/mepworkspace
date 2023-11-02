Feature: AddTakeoffItemWithQuantitiesLinkedToAnnotations

As an estimator, I want to add new Takeoff Items so that I can link the Takeoff Quantities from these items to annotations on my drawing.

@Smoke
Scenario: Add Window based Takeoff Item with the Takeoff Quantities linked to annotations on the drawing
  Given the estimator for LcSelenium has logged in
  When the estimator performs a takeoff for a Window-based Item with the quantities linked to annotations on the drawing
  Then the new Takeoff Item should be added to the Takeoff Manager Table

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

