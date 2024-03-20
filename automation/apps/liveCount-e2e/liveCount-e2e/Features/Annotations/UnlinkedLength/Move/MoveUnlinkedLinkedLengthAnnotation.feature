@MoveUnlinkedLengthAnnotation @ignore
Feature: Move Unlinked Length Annotation

@movePoint
Scenario: Move placed unlinked length annotation with default style and layer by point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator moves the annotation to a new location by its <point>
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> and <point>

      Examples: 
    | regionIndustry | unitOfMeasure                | point    |
    | LcSelenium     | Imperial (feet, inches)      | start    |
    | LcSelenium     | Imperial (feet, inches)      | interior |
    | LcSelenium     | Imperial (feet, inches)      | end      |
    | LcSelenium     | Metric (centimeters, meters) | start    |
    | LcSelenium     | Metric (centimeters, meters) | interior |
    | LcSelenium     | Metric (centimeters, meters) | end      |

@movePoint
Scenario: Move placed unlinked length annotation with custom style and custom layer by point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a three segment unlinked length annotation on custom layer with custom style  
  And the estimator moves the annotation to a new location by its <point>
  Then the estimator validates the unlinked length drawn on custom layer and style via Annotation Properties Side Panel for <unitOfMeasure> and <point>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | point    |
    | LcSelenium     | Imperial (feet, inches)      | start    |
    | LcSelenium     | Imperial (feet, inches)      | interior |
    | LcSelenium     | Imperial (feet, inches)      | end      |
    | LcSelenium     | Metric (centimeters, meters) | start    |
    | LcSelenium     | Metric (centimeters, meters) | interior |
    | LcSelenium     | Metric (centimeters, meters) | end      |
