@DownloadDrawingCanvas
Feature: Download Active Drawing on Canvas

@DownloadActiveCanvasDrawing 
Scenario: Download Active Drawing on Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator downloads the active drawing from the canvas
  Then the estimator validates download toaster message 

