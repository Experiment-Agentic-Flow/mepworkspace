@BasicDrawPolygonAnnotation 
Feature: Basic Draw Polygon Annotation

@basicPolygonAnnotation
Scenario: Draw a Polygon Annotation with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the drawn polygon annotation drawn 

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@basicPolygonAnnotation
Scenario: Draw a Polygon Annotation with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the drawn polygon annotation drawn 
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@annotationLock @ignore
Scenario: Lock polygon annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the polygon annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
