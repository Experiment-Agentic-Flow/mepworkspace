@DeleteFreehandHighlighterAnnotationDelete  @ignore
Feature: Delete Freehand Highlighter Annotation

@deleteFreehandHighlighterDeleteViaDeleteKey
Scenario: Delete placed freehand highlighter annotation drawn via Delete Key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a freehand highlighter annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via delete key
  Then the estimator validates the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) | 
    | LcSelenium     | Imperial (feet, inches)      |

@ignore @deleteFreehandHighlighterViaShiftDeleteKeys
Scenario: Delete placed freehand highlighter  annotation drawn via Shift Delete Keys
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a freehand highlighter annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) | 
    | LcSelenium     | Imperial (feet, inches)      |
