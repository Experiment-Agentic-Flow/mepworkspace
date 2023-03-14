@CanvasDrawingRename
Feature: Rename Active Drawing on Canvas

@RenameActiveDrawingOnCanvas
Scenario: Rename Active Drawing on Canvas
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator renames the active drawing on canvas
  Then the estimator validates the drawing name in dropdown
  And the estimator validates left hand drawing panel drawing name
  And the estimator validates renamed drawing in drawings page list

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
