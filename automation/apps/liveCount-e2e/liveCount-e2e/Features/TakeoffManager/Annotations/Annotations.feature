@ignore
Feature: Annotations

Scenario: When the estimator clicks on a Takeoff Quantity cell that is linked to an annotation on the drawing, the linked annotation should become highlighted
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with the quantities linked to annotations on the drawing
  When the estimator clicks the Count quantity cell that is linked to an annotation on the drawing
  Then the linked annotation should become highlighted

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |
