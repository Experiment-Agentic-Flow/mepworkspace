@CanvasFilters
Feature: Filter Canvas Annotations

@ignore @canvasFilters @ManualE2E  
Scenario: Filter canvas annotations by LC filters
  Given the estimator for LcSelenium has logged in
  When the estimator draws takoff and non takeoff annotations on two separate layers
  Then the estimator filters out of view those annotations
  And the estimator filters into view those annotations

