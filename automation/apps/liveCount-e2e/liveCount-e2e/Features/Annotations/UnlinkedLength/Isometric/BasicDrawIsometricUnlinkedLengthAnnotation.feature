@BasicDrawIsometricUnlinkedLengthAnnotation
Feature: Basic Draw Isometric Unlinked Length Annotation

@basicIsometricUnlinkedLengthDraw
Scenario: Draw an isometric 3 segment unlinked length annotation using default layer and style
  Given the estimator for LcSelenium has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator draws isometric three segment unlinked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the isometric unlinked three segment length via the Annotation Properties Side Panel
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@basicIsometricUnlinkedLengthDraw
Scenario: Draw an isometric segment unlinked length annotation using custom layer and style
  Given the estimator for LcSelenium has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator draws isometric three segment unlinked length annotation on custom layer with custom style
  And the estimator selects the annotation
  Then the estimator validates the isometric unlinked three segment length via the Annotation Properties Side Panel
  And the estimator deletes the custom style
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |
