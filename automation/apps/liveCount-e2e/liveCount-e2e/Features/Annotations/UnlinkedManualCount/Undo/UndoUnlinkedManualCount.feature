@UndoUnlinkedmanualCountAnnotation @ignore
Feature: Undo Unlinked Manual Count Annotation

@unlinkedManualCountUndoContextMenu
Scenario: Undo active unlinked manual count draw operation by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style and remains in active draw
  And the estimator performs undo of last placed point by context menu
  Then the estimator validates the unlinked manual count with undo performed via the Annotation Properties Side Panel  
  
      Examples:
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@unlinkedManualCountUndoShortCutKey @ignore
Scenario: Undo active unlinked manual count draw operation by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style and remains in active draw
  And the estimator performs undo of last placed point by shortcut key
  Then the estimator validates the unlinked manual count with undo performed via the Annotation Properties Side Panel  
  
      Examples:
    | regionIndustry | unitOfMeasure                |  
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 
