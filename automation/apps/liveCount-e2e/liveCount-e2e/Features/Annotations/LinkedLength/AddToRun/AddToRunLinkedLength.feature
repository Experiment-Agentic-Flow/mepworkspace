@AddToRunLinkedLengthAnnotation
Feature: Add To Run Linked Length Annotation

@addToRunCancel
Scenario: Cancel Add to Run linked length draw by undo
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws three segment linked length annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional segment and remains in draw operation
  And the estimator cancels the add to run by undo and selects the annotation
  Then the estimator validates the linked three segment length Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@addToRunCancel
Scenario: Cancel Add to Run linked length draw by annotation toolbar
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws three segment linked length annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional segment and remains in draw operation
  And the estimator cancels the add to run by annotation toolbar and selects the annotation
  Then the estimator validates the linked three segment length Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                |
    | LcSelenium     | Imperial (feet, inches)      |

@addToRunCancel
Scenario: Cancel Add to Run linked length draw by context menu
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws three segment linked length annotation on default layer with default style   
  And the estimator activates add to run by context menu
  And the estimator draws additional segment and remains in draw operation
  And the estimator cancels the add to run by context menu cancel and selects the annotation
  Then the estimator validates the linked three segment length Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
