@SecondaryDrawingWindow
Feature: Sync Annotations Drawing on Secondary To Primary Drawing Window

@secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw an Unlinked Area on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws an unlinked area annotation on seconadry window using default layer and style
  And the estimator switches focus to primary drawing window
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator closes the detached drawing window
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
