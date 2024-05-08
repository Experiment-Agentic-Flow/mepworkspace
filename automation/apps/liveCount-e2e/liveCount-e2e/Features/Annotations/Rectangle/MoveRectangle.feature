@RectangleAnnotation @ignore
Feature: Rectangle Annotation Move

@MoveRectangleAnnotationDefaultLayerAndStyle
Scenario: Move placed rectangle annotation with default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator moves the annotation to a new location, leaves and returns to the canvas
  Then the estimator validates the drawn rectangle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      |

@MoveRectangleAnnotationCustomLayerAndStyle
Scenario: Move placed rectangle annotation with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style
  And the estimator moves the annotation to a new location, leaves and returns to the canvas
  Then the estimator validates the drawn rectangle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |
