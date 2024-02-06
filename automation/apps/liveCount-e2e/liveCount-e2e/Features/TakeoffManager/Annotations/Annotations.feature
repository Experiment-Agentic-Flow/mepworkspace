Feature: Annotations

Scenario: When the estimator clicks on a Takeoff Quantity cell that is linked to an annotation on the drawing, the linked annotation should become highlighted
  Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with the quantities linked to annotations on the drawing
  And expanded the Window group in the takeoff manager table
  When the estimator clicks the Count quantity cell that is linked to an annotation on the drawing
  Then the linked annotation should become highlighted

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
