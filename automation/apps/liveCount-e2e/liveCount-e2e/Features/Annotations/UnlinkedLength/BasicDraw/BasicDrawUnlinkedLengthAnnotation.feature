@UnlinkedLengthAnnotation 
Feature: Unlinked Length Annotation

@basicUnlinkedLengthDraw
Scenario: Draw a 3 segment unlinked length, update style properties, add to run and lock via context menu
  Given the estimator for LcSelenium has logged in
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator updates the unlinked length style and point properties
  Then the estimator performs an add to run and verifies unlinked length quantities
  And the estimator locks the unlinked length via the context menu
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

@basicUnlinkedLengthDraw
 Scenario: Draw a 3 segment unlinked length with custom layer and style, update layer, move point and copy paste on same drawing
  Given the estimator for LcSelenium has logged in
  When the estimator draws a three segment unlinked length annotation on custom layer with custom style 
  And the estimator updates the layer
  And the estimator moves a point in the unlinked length run to a new location
  Then the estimator copy and pastes the unlinked run on the same drawing
  And the estimator deletes the unlinked length run
  And the estimator deletes the custom style
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Merge unlinked length runs, delete a point in the run, paste on different scaled drawing, uncount points and segments 
  Given the estimator for LcSelenium has logged in
  When the estimator merges two separate three segment unlinked length runs
  And the estimator deletes a point in the unlinked run
  Then the estimator pastes the unlinked run on a different scaled drawing
  And the estimator sets one point to uncounted
  And the estimator sets one segment to uncounted
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

# Draw with uncounted and then change to count
@basicUnlinkedLengthDraw


@basicUnlinkedLengthDraw
Scenario: Draw run with unique adder values, update adder value on side panel, split run on adder point
  Given the estimator for LcSelenium has logged in
  When the estimator draws a three segment unlinked length annotation with unique adder values
  And the estimator updates the adder value on the side panel
  Then the estimator splits the unlinked run on the adder point
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |
