@CanvasDrawingRename @ignore
Feature: Rename Active Drawing on Canvas

@ManualRenameActiveDrawingOnCanvas
Scenario: Manual Rename Active Drawing on Canvas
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

@AutoRenameActiveDrawingsOnCanvas
Scenario: Auto Rename Active Drawing on Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator create job and uploads a multi page drawing 
  And the estimator auto renames the active drawing on canvas
  Then the estimator validates the auto renamed drawings name in dropdown
  And the estimator validates left hand drawing panel auto renamed drawings name
  And the estimator validates auto renamed drawings in drawings page list

      Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) | 
