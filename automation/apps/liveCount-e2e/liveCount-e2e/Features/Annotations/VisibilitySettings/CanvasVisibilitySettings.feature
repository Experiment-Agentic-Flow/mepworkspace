@CanvasVisibilitySettings
Feature: Canvas Visibility Settings

@basicDrawUnlinkedManualCount @addToRun
Scenario: Enable Canvas Visibility Tools and verify state is retained
  Given the estimator for LcSelenium has logged in
  When the estimator hides annotations from view
  And the estimator hides point text from view
  And the estimator enables crosshairs
  And the estimator enables polar mode
  Then the estimator verifies visibility tool state is retained
