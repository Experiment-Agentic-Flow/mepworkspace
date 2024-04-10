@DeleteUnlinkedAreaAnnotation @ignore
Feature: Delete Unlinked Area Ann@ignoreotation

@deleteUnlinkedAreaViaDeleteKey
Scenario: Delete placed unlinked area annotation drawn via Delete Key
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via delete key
  Then the estimator validates the toaster

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@ignore @deleteUnlinkedAreaViaShiftDeleteKeys
Scenario: Delete placed unlinked area annotation drawn via Shift Delete Keys
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@deleteUnlinkedAreaViaContextMenu
Scenario: Delete placed unlinked area annotation drawn via context menu 
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via context menu
  Then the estimator validates the toaster

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
