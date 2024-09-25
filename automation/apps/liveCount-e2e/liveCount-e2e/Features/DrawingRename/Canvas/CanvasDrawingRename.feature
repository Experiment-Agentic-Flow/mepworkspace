@CanvasDrawingRename
Feature: Rename Active Drawing on Canvas

@ManualRenameActiveDrawingOnCanvas
Scenario: Manual Rename Active Drawing on Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator manually renames the active drawing on canvas
  Then the estimator validates the drawing name in dropdown
  And the estimator validates left hand drawing panel drawing name
  And the estimator validates renamed drawing in drawings page list


@AutoRenameActiveDrawingsOnCanvas
Scenario: Auto Rename Multiple Drawings from Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator auto renames multiple drawings
  Then the estimator validates the auto renamed drawings name in dropdown
  And the estimator validates left hand drawing panel auto renamed drawings name
  And the estimator validates auto renamed drawings in drawings page list

