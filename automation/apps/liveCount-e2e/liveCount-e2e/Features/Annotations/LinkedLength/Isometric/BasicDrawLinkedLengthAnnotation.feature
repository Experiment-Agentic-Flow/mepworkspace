@BasicDrawIsometricLinkedLengthAnnotation 
Feature: Basic Draw Isometric linked Length Annotation

@basicLinkedLengthDraw
Scenario: Draw a 3 segment linked iso length, update style properties, add to run and verify quantities
  Given the estimator for LcSelenium has logged in
  When the estimator draws isometric three segment length annotation on default layer with default style 
  And the estimator updates the style properties
  Then the estimator performs an add to run and verifies quantities
  And the estimator locks the isomeric length via the context menu
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |


@basicLinkedLengthDraw
Scenario: Draw a 3 segment iso linked length with custom layer and style, update layer, move point and copy paste on same drawing
  Given the estimator for LcSelenium has logged in
  When the estimator draws isometric three segment length annotation on custom layer with custom style
  And the estimator updates the layer
  And the estimator moves a point in the run to a new location
  Then the estimator copy and pastes the run on the same drawing
  And the estimator deletes the custom style
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |
