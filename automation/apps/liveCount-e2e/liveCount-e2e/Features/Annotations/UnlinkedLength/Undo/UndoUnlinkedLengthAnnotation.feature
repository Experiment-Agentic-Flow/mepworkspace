@UndoUnlinkedLengthAnnotation @ignore
Feature: Undo Unlinked Length Annotation

 @unlinkedLengthUndoContextMenu
Scenario: Undo active unlinked length draw operation by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style and remains in active draw
  And the estimator performs undo of last placed point by context menu
  Then the estimator validates the unlinked length with undo performed by undo via Annotation Properties Side Panel for <unitOfMeasure>  
  
      Examples:
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@unlinkedLengthUndoShortCutKey @ignore
Scenario: Undo active unlinked length draw operation by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style and remains in active draw
  And the estimator performs undo of last placed point by shortcut key
  Then the estimator validates the unlinked length with undo performed by undo via Annotation Properties Side Panel for <unitOfMeasure>  
  
      Examples:
    | regionIndustry | unitOfMeasure                |  
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 
