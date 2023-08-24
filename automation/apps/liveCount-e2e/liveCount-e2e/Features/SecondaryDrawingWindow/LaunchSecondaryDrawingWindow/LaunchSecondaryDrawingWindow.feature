@SecondaryDrawingWindow
Feature: Launch Secondary Drawing Window

@ignore @launchSecondaryDrawingWindow
Scenario: Launch secondary drawing window from canvas drawing dropdown
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the url of the secondary drawing window
  And the estimator validates the detached drawing name in dropdown

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @launchSecondaryDrawingWindow
Scenario: Launch secondary drawing window from canvas left hand panel drawing list
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas left hand panel drawing list
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the url of the secondary drawing window
  And the estimator validates the detached drawing name in the canvas left hand panel drawing list

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
