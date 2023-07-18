@DeleteLinkedAreaAnnotation
Feature: Delete linked area Annotation

@deleteLinkedAreaViaDeleteKey
Scenario: Delete placed linked area annotation drawn via Delete Key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster for undeleted linked annotation

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) | 
    | LcSelenium     | Imperial (feet, inches)      |

@deleteLinkedAreaViaShiftDeleteKeys
Scenario: Delete placed linked area annotation drawn via Shift Delete Keys
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster for undeleted linked annotation

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) | 
    | LcSelenium     | Imperial (feet, inches)      |

@deleteLinkedAreaViaContextMenu
Scenario: Delete placed linked area annotation drawn via context menu 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster for undeleted linked annotation

      Examples: 
    | regionIndustry | unitOfMeasure                |
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 
