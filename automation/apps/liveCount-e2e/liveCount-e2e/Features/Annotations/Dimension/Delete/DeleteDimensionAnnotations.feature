@DeleteDimensionAnnotation  @ignore
Feature: Delete Dimension Annotation

@deleteDimensionViaDeleteKey
Scenario: Delete placed dimension annotation drawn via Delete Key
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
  And the estimator selects the dimension annotation
  And the estimator deletes the annotation via delete key
  Then the estimator validates the toaster
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@ignore @deleteDimensionViaShiftDeleteKeys
Scenario: Delete placed dimension annotation drawn via Shift Delete Keys
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
  And the estimator selects the dimension annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@deleteDimensionViaContextMenu
Scenario: Delete placed dimension annotation drawn via context menu 
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
  And the estimator selects the dimension annotation
  And the estimator deletes the annotation via context menu
  Then the estimator validates the toaster
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
