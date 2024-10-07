@CanvasDrawingsList
Feature: Canvas Drawings List Left Hand Panel

@canvasSidePanelDrawingsList
  Scenario: Set Drawing Status and verify on canvas side panel drawing list
  Given the estimator for LcSelenium has logged in
  When the estimator sets the drawing status to In Progress on the canvas and verifies the drawings page
  Then the estimator sets the drawing status to Completed on the drawings page and verifies the canvas side panel drawing List

 @canvasSidePanelDrawingsList
  Scenario: Draw Annotation then update scale canvas scale and verify on canvas side panel drawing list
  Given the estimator for LcSelenium has logged in
  When the estimator draws a five point unlinked manual count annotation on default layer with default style
  Then estimator updates the scale on the canvas
  And the estimator verifies the canvas side panel drawing list for updated scale and annotation indicator

 @canvasSidePanelDrawingsList
 Scenario: Upload multi page drawing and verify all drawing are present with detached window icon on canvas side panel drawing list
  Given the estimator for LcSelenium has logged in
  When the estimator verifies the active drawing receives focus on the canvas side panel drawing list
  Then estimator verifies all drawings are present on the canvas side panel drawing list
  And the estimator verifies that the detached drawing window icon is present on the canvas side panel drawing list
