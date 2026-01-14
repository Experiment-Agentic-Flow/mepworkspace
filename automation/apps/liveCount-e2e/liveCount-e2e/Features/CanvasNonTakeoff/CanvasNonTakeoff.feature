@CanvasNonTakeoff
Feature: Non Takeoff Related Canvas Features

@rotateDrawing @ImageComparison
Scenario: Rotate Drawing with and without annotations
  Given the estimator for LcSelenium has logged in
  When the estimator rotates the drawing
  Then the estimator verifies the drawing cannot be rotated when annotations are present
  And the estimator deletes the annotation to verify rotate is enabled

@manageLayersPanel
Scenario: Create new layer with and without default style
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new layer with default style
  And the estimator edits the layer name and style
  Then the estimator creates a new layer without default style
  And the estimator deletes the existing created layers

@pasteImage @ImageComparison
Scenario: Image is pasted on drawing
  Given the estimator for LcSelenium has logged in
  When the estimator pastes an image on the drawing
  Then the estimator verifies the pasted image on the drawing
