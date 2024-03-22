@MoveUnlinkedAreaAnnotation @ignore
Feature: Move Unlinked Area Annotation

@moveUnlinkedArea
Scenario: Move placed unlinked area annotation with default style and layer by point
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style 
  And the estimator moves a point from the area annotation to a new location
  Then the estimator validates moved annotation for unlinked area annotation drawn on default layer and style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@moveUnlinkedArea
Scenario: Move placed unlinked area annotation with custom style and custom layer by point
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on custom layer with custom style 
  And the estimator moves a point from the area annotation to a new location
  Then the estimator validates moved annotation for unlinked area annotation drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
