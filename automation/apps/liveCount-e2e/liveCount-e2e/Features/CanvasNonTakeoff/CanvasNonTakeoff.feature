@CanvasNonTakeoff @ignore
Feature: Non Takeoff Related Canvas Features

@rotateDrawing
Scenario: Rotate Drawing with and without annotations
  Given the estimator for LcSelenium has logged in
  When the estimator rotates the drawing
  Then the estimator verifies the drawing cannot be rotated when annotations are present
  And the estimator deletes the annotation to verify rotate is enabled
