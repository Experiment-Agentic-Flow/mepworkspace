@DownloadDrawingCanvas
Feature: Download Active Drawing on Canvas

@DownloadActiveCanvasDrawing 
Scenario: Download Active Drawing on Canvas
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator downloads the active drawing from the canvas
  Then the estimator validates download toaster message 
  And the estimator validates the file is saved at location

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
