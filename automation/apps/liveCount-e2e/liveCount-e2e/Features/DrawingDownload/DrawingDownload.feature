@DownloadDrawing
Feature: Download Active Drawing 

@DownloadActiveCanvasDrawing 
Scenario: Download Active Drawing on Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator downloads the active drawing with annotations from the canvas 
  Then the estimator validates the drawing is downloaded from the canvas

  @DrawingsPageDownloadDrawing
Scenario: Download Drawings from Drawings Page
  Given the estimator for LcSelenium has logged in
  When the estimator downloads multiple drawings from the drawings page
  Then the estimator validates the drawings are downloaded from the drawings page

