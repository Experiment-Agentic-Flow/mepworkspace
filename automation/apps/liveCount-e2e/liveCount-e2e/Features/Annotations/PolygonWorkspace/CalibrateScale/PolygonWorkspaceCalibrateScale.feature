@CalibratePolygonWorkspaceAnnotation @ignore
Feature: Calibrate Polygon Workspace Annotation

@CalibratePolygonWorkspace
Scenario: Draw a Polygon workspace with default name and calibrated scale on default layer and style 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a Polygon workspace with default name and calibrated scale on default layer with default style
  And the estimator selects the Polygon workspace
  Then the estimator validates the Polygon workspace with default name and calibrated drawn on default layer and style via the Annotation Properties Side Panel for '<unitOfMeasure>'

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@CalibratePolygonrWorkspace
Scenario: Draw a Polygon workspace with default name and calibrated scale on custom layer and style 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a Polygon workspace with default name and calibrated scale on custom layer with custom style
  And the estimator selects the Polygon workspace
  Then the estimator validates the Polygon workspace with default name and calibrated drawn on custom layer and style via the Annotation Properties Side Panel for '<unitOfMeasure>'
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
