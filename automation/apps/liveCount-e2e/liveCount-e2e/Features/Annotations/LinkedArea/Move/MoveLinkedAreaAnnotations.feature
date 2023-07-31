@MoveLinkedAreaAnnotation
Feature: Move Linked Area Annotation

@moveLinkedArea
Scenario: Move placed linked area annotation with default style and layer by point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator moves the area annotation to a new location by its <point>
  Then the estimator validates the linked area drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure> and <point>

      Examples: 
    | regionIndustry | unitOfMeasure                | point |
    | LcSelenium     | Imperial (feet, inches)      | start |
    | LcSelenium     | Imperial (feet, inches)      | end   |
    | LcSelenium     | Metric (centimeters, meters) | start |
    | LcSelenium     | Metric (centimeters, meters) | end   |

@moveLinkedArea
Scenario: Move placed linked area annotation with custom style and custom layer by point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on custom layer with custom style  
  And the estimator moves the area annotation to a new location by its <point>
  Then the estimator validates the linked area drawn on custom layer and style via Annotation Properties Side Panel for <unitOfMeasure> and <point>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | point |
    | LcSelenium     | Imperial (feet, inches)      | start |
    | LcSelenium     | Imperial (feet, inches)      | end   |
    | LcSelenium     | Metric (centimeters, meters) | start |
    | LcSelenium     | Metric (centimeters, meters) | end   |
