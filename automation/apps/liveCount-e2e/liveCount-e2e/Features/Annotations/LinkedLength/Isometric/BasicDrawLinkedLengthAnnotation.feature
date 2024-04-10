@BasicDrawIsometricLinkedLengthAnnotation @ignore
Feature: Basic Draw Isometric linked Length Annotation

@basicIsometricLinkedLengthDraw
Scenario: Draw an isometric 3 segment linked length annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and sets isometric scale
  When the estimator draws isometric three segment linked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the isometric linked three segment length via the Annotation Properties Side Panel for '<unitOfMeasure>'

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicIsometricLinkedLengthDraw
Scenario: Draw an isometric segment linked length annotation using custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and sets isometric scale
  When the estimator draws isometric three segment linked length annotation on custom layer with custom style
  And the estimator selects the annotation
  Then the estimator validates the isometric linked three segment length drawn on custom layer and style via the Annotation Properties Side Panel for '<unitOfMeasure>' 
  And the estimator deletes the custom style 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
