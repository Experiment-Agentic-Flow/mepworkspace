@DownloadDrawingDrawingsPage
Feature: Download Drawing Drawing Page

@DownloadDrawingDrawingsPage 
Scenario: Download Single Drawings Page
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator downloads single drawing from drawings page
  Then the estimator validates the file is saved at location

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
