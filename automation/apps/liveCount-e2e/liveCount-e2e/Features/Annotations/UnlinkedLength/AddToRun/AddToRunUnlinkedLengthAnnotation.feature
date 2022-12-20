@AddToRunUnlinkedLengthAnnotation
Feature: Add To Run Unlinked Length Annotation

@addToRun
Scenario: Draw length annotation by Add to Run using context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator activates add to run by context menu
  And the estimator draws additional segment
  Then the estimator validates the Annotation Properties Side Panel for <unitOfMeasure> unlinked length increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRun
Scenario: Draw length annotation by Add to Run using shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator activates add to run by shortcut key
  And the estimator draws additional segment
  Then the estimator validates the Annotation Properties Side Panel for <unitOfMeasure> unlinked length increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run unlinked length draw by undo
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional segment and remains in draw operation
  And the estimator cancels the add to run by undo and selects the annotation
 Then the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRunCancel
Scenario: Cancel Add to Run unlinked length draw by annotation toolbar
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional segment and remains in draw operation
  And the estimator cancels the add to run by undo and selects the annotation
  Then the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @addToRunCancel
Scenario: Cancel Add to Run unlinked length draw by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style   
  And the estimator activates add to run by context menu
  And the estimator draws additional segment and remains in draw operation
  And the estimator cancels the add to run by context menu cancel and selects the annotation
  Then the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
