@BasicDrawUnlinkedAreaAnnotation
Feature: Basic Draw Unlinked Area Annotation

@basicUnlinkedAreaAnnotation
Scenario: Draw an unlinked area Annotation with default name and scale on default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the unlinked area annotation drawn on default layer and style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) | 

@basicUnlinkedAreaAnnotation
Scenario: Draw an unlinked area Annotation with default name and scale on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked area annotation drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) | 
