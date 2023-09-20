@ignore
@DeleteLinkedAreaAnnotation
Feature: Delete Linked Area Annotation

@deleteLinkedAreaViaDeleteKey
Scenario: Delete placed linked area annotation drawn via Delete Key
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster for undeleted linked annotation

      Examples: 
    | regionIndustry      | 
    | LcSeleniumImperial  | 
    | LcSeleniumMetric    |

@deleteLinkedAreaViaShiftDeleteKeys
Scenario: Delete placed linked area annotation drawn via Shift Delete Keys
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster for undeleted linked annotation

      Examples: 
    | regionIndustry      | 
    | LcSeleniumImperial  | 
    | LcSeleniumMetric    |

@deleteLinkedAreaViaContextMenu
Scenario: Delete placed linked area annotation drawn via context menu 
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster for undeleted linked annotation

      Examples: 
    | regionIndustry      | 
    | LcSeleniumImperial  | 
    | LcSeleniumMetric    | 
