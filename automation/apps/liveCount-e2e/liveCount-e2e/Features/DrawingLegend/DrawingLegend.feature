@DrawingLegend
Feature: Drawing Legend

@DrawingLegend 
Scenario: Launch, Move, Resize and Rotate the Drawing Legend
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked length with item description
  Then the estimator launches the drawing legend
  And the estimator moves, resizes and rotates the drawing legend
  And the estimator validates the drawing legend position, size and orientation


