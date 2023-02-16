@AddToRunLinkedmanualCountAnnotation
Feature: Add to Run Linked Manual Count Annotation 

@addToRun
Scenario: Draw linked manual count annotation by Add to Run using context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  And the estimator activates add to run by context menu
  And the estimator draws additional count
  Then the estimator validates the Annotation Properties Side Panel for linked manual count increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRun
Scenario: Draw linked manual count annotation by Add to Run using shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  And the estimator activates add to run by shortcut key
  And the estimator draws additional count
  Then the estimator validates the Annotation Properties Side Panel for linked manual count increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run linked manual count draw by undo
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional count and remains in draw operation
  And the estimator cancels the add to run by undo and selects the annotation
  Then the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run linked manual count draw by annotation toolbar
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional count and remains in draw operation
  And the estimator cancels the add to run by annotation toolbar count button and selets the annotation
  Then the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                |
    | LcSelenium     | Imperial (feet, inches)      |
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run linked manual count draw by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style     
  And the estimator activates add to run by context menu
  And the estimator draws additional count and remains in draw operation
  And the estimator cancels the add to run by context menu cancel and selects the annotation
  Then the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
