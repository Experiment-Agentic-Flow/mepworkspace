@DrawingLegend
Feature: Drawing Legend

@DrawingLegend 
Scenario: Launch, Move, Resize and Rotate the Drawing Legend
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked length with item description
  Then the estimator launches the drawing legend
  And the estimator moves, resizes and rotates the drawing legend
  And the estimator validates the drawing legend position, size and orientation


















  @DrawingLegend
  Scenario: Verify imperial length quantities of multiple types
  Given the estimator for LcSelenium has logged in
  When the estimator draws multiple length runs of varying types
  # draw five segment unlinked length
  # And the estimator draws an unlinked length annotation with adders
  # And the estimator draws a disconnected two segment linked length annotation on default layer with default style
  # And the estimator merges two unlinked length annotations
  # And the estimator splits an unlinked length run
  # And the estimator performs and add to run for an existing length
  # And the estimator moves a point in a length run
  # And the estimator copies and pastes a unlinked length run on same drawing
  Then the estimator verifies imperial quantities on the drawing legend
  And the estimator changes the drawing scale
  And the estimator verifies updated imperial quantities on the drawing legend 

