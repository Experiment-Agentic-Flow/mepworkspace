@CanvasStyle @ignore
Feature: Canvas Style

@CanvasStyle
Scenario: Create New Style from the Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new style from the canvas
  Then the estimator validates the created job style
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
