@DrawingCompare @AutoAlignment
Feature: Drawing Compare 

@DrawingCompareLinkedLength @AutoAlignment
Scenario: Perform an Auto Alignment Drawing Compare with Linked Length and verify annotations
  Given the estimator for LcSelenium has logged in
  When the estimator draws a linked length and performs a drawing compare with auto alignment
  Then the estimator validates the linked length annotation is present on resulting compare to drawing
  And the estimator validates the saved overlay is created

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@DrawingCompareLinkedLength @ManualAlignment
Scenario: Perform a Manual Alignment Drawing Compare with Linked Length and verify annotations
  Given the estimator for LcSelenium has logged in
  When the estimator draws a linked length and performs a drawing compare with manual alignment
  Then the estimator validates the linked length annotation is present on resulting compare to drawing
  And the estimator validates the saved overlay is created

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawingCompareRestricted
Scenario: Perform a drawing compare when both drawings contain annotations
  Given the estimator for LcSelenium has logged in
  When the estimator compares two drawings that contain annotations
  Then the estimator validates the compare was not completed
  Then the estimator validates the saved overlay is created

