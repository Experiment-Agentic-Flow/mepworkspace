@AddToRunUnlinkedmanualCountAnnotation
Feature: Add To Run Unlinked Manual Count Annotation

@addToRun
Scenario: Draw unlinked manual count annotation by Add to Run using context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style 
  And the estimator activates add to run by context menu
  And the estimator draws additional count
  Then the estimator validates the Annotation Properties Side Panel for unlinked manual count increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRun
Scenario: Draw unlinked manual count annotation by Add to Run using shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style 
  And the estimator activates add to run by shortcut key
  And the estimator draws additional count
  Then the estimator validates the Annotation Properties Side Panel for unlinked manual count increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run unlinked manual count draw by undo
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional count
  Then the estimator cancels the add to run by undo
  And the estimator validates the unlinked manual count Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run unlinked manual count draw by annotation toolbar
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional count
  Then the estimator cancels the add to run by annotation toolbar
  And the estimator validates the unlinked manual count Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                |
    | LcSelenium     | Imperial (feet, inches)      |
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run unlinked manual count draw by drawing change
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style     
  And the estimator activates add to run by context menu
  And the estimator draws additional count
  Then the estimator cancels the add to run by drawing change
  And the estimator validates the unlinked manual count Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
