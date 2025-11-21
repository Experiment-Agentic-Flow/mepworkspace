@DrawingLegend @ImageComparison
Feature: Drawing Legend

  @DrawingLegend @ImageComparison
Scenario: Launch, Move, Resize and Rotate the Drawing Legend
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked length with item description
  Then the estimator launches the drawing legend
  And the estimator moves, resizes and rotates the drawing legend
  And the estimator validates the drawing legend position, size and orientation

  @DrawingLegend @ImageComparison
Scenario: Verify Item and Annotation Description in Drawing Legend
  Given the estimator for LcSelenium has logged in
  When the estimator updates the annotation description for drawn unlinked length
  And the estimator draws a linked count with item description
  Then the estimator launches the drawing legend
  And the estimator validates the item and annotation descriptions in the drawing legend 

  @DrawingLegend @ImageComparison
Scenario: Verify imperial length quantities of multiple types
  Given the estimator for LcSelenium has logged in
  When the estimator draws multiple length runs of varying types
  Then the estimator verifies imperial quantities on the drawing legend
  And the estimator update scale then verifies updated imperial quantities on the drawing legend

  @DrawingLegend @ImageComparison
Scenario: Verify metric length quantities of multiple types
  Given the estimator for LcSelenium has logged in
  When the estimator draws multiple length runs of varying types
  Then the estimator verifies metric quantities on the drawing legend
  And the estimator update scale then verifies updated metric quantities on the drawing legend

      Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

  @DrawingLegend @ImageComparison
Scenario: Verify manual count quantities of multiple types
  Given the estimator for LcSelenium has logged in
  When the estimator draws multiple manual count groups of varying types
  Then the estimator verifies manual count quantities on the drawing legend
  And the estimator updates style properties then verifies the drawing legend

  @DrawingLegend @ImageComparison
Scenario: Verify drawing legend with LiveCount filters applied
  Given the estimator for LcSelenium has logged in
  When the estimator draws multiple annotation types on two separate layers
  And the estimator filters out annotations by linked state
  Then the estimator filters out annotations by layer
