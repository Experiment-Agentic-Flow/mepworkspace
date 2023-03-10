@DrawingsPageDrawingRename
Feature: Rename Drawing on Drawings Page

@ignore @RenameActiveDrawingOnDrawingsPage
# set to ignore until HON-20624 is resolved - tested and working in STG
Scenario: Rename Drawing on Drawings Page
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator renames the drawing on the drawings page
  Then the estimator validates the drawing name in canvas drawing dropdown
  And the estimator validates left hand drawing panel drawing name
  And the estimator validates renamed drawing in drawings page list

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
