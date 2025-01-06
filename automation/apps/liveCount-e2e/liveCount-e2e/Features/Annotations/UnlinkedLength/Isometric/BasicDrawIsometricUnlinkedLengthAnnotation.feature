@BasicDrawIsometricUnlinkedLengthAnnotation
Feature: Basic Draw Isometric Unlinked Length Annotation

@basicIsometricUnlinkedLengthDraw
Scenario: Draw a 3 segment iso length, update style properties, add to run and verify quantities
  Given the estimator for LcSelenium has logged in
  When the estimator draws isometric three segment unlinked length annotation on default layer with default style 
  And the estimator updates the style properties
  Then the estimator performs an add to run and verifies quantities
  And the estimator locks the isomeric length via the context menu
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |


@basicIsometricUnlinkedLengthDraw
Scenario: Draw a 3 segment iso length with custom layer and style, update layer, move point and copy paste on same drawing
  Given the estimator for LcSelenium has logged in
  When the estimator draws isometric three segment unlinked length annotation on custom layer with custom style
  And the estimator updates the layer
  And the estimator moves a point in the run to a new location
  Then the estimator copy and pastes the run on the same drawing
  And the estimator deletes the iso run
  And the estimator deletes the custom style
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicIsometricUnlinkedLengthDraw @ignore
# Can be re-enabled once HON-18338 and HON-25056 are resolved
Scenario: Merge isometric runs, delete a point in the run, paste on different iso scaled drawing and paste on scaled drawing
  Given the estimator for LcSelenium has logged in
  When the estimator merges two separate isometric three segment unlinked length runs
  And the estimator deletes a point in the iso run
  Then the estimator pastes the isometric run on different iso scaled drawing
  And the estimator pastes the iso run on a scaled drawing
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

@basicIsometricUnlinkedLengthDraw
Scenario: Draw a disconnected run and move annoation group to a new location
  Given the estimator for LcSelenium has logged in
  When the estimator draws a disconnected isometric run
  Then the estimator moves the annotation group to a new location
          Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

