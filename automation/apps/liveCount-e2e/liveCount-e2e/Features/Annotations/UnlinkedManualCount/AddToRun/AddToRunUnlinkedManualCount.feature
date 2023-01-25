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

@addToRunCancel
Scenario: Cancel Add to Run unlinked manual count draw by undo
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional count and remains in draw operation
  And the estimator cancels the add to run by undo and selects the annotation
  Then the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run unlinked manual count draw by annotation toolbar
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional count and remains in draw operation
  And the estimator cancels the add to run by annotation toolbar count button and selets the annotation
  Then the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                |
    | LcSelenium     | Imperial (feet, inches)      |
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run unlinked manual count draw by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style     
  And the estimator activates add to run by context menu
  And the estimator draws additional count and remains in draw operation
  And the estimator cancels the add to run by context menu cancel and selects the annotation
  Then the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
