@CanvasStyle 
Feature: Create style from the canvas

@CanvasStyle
Scenario: Create New Style from the Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new style from the canvas
  Then the estimator validates the created job style
  And the estimator deletes the created job style
  
