@UnlinkedLengthAnnotation 
Feature: Unlinked Length Annotation

@basicUnlinkedLengthDraw @updateStyle @addToRun @lockAnnotation
Scenario: Draw a 3 segment unlinked length, update style properties, add to run and lock via context menu
  Given the estimator for LcSelenium has logged in
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator updates the unlinked length style and point properties
  Then the estimator performs an add to run and verifies unlinked length quantities
  And the estimator locks the unlinked length via the context menu
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

@basicUnlinkedLengthDraw @updateLayer @movePoint @copyPaste @deleteAnnotation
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

@basicUnlinkedLengthDraw @merge @deleteAnnotation @copyPaste @uncount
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

@basicUnlinkedLengthDraw @verticalTakeoff @splitRun
Scenario: Draw run with unique adder values, update adder value on side panel, split run on adder point
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked length annotation with unique adder values
  And the estimator updates the adder value on the side panel
  Then the estimator splits the unlinked run on the adder point
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw @verticalTakeoff @insertPoint @splitRun
Scenario: Draw run with elevation change, update elevation value on side panel, insert point, splt run on segment
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked length run with elevation changes
  And the estimator updates the elevation value on the side panel
  Then the estimator inserts a point in the unlinked run
  And the estimator splits the unlinked run on segment
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

@basicUnlinkedLengthDraw @multiPage @disconnected
Scenario: Draw unlinked multi page run with disconnected segments across two drawings, moves a point and deletes continuation point
  Given the estimator for LcSelenium has logged in
  When the estimator draws a multi page unlinked length run with disconnected segments across two drawings
  And the estimator renames the drawing and verifies the continuation point
  Then the estimator moves a point in the multi page unlinked run
  And the estimator deletes the continuation point
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Draw run with polar mode, perform undo, change drawing sale
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked length run with polar mode
  And the the estimator perform an undo while in run
  Then the estimator updates the canvas drawing scale for the unlinked length
  And estimator calibrates the drawings scale for the unlinked length
  And the estimator changes the scale on the drawings page for the unlinked length
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |


