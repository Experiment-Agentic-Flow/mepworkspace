@BasicDrawPolygonAnnotation 
Feature: Basic Draw Polygon Annotation

@basicDrawPolygonAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a Polygon Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon annotation on default layer with default style
  And the estimator updates the polygon style properties
  Then the estimator copy and pastes the polygon on the same drawing
  And the estimator locks the polygon annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @basicDrawPolygonAnnotation @copyPaste @resizeAnnotation 
Scenario: Draw a Polygon Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon annotation on custom layer with custom style 
  And the estimator resizes the polygon annotation
  Then the estimator copy and pastes the polygon on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update Polygon Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a polygon annotation on custom layer with custom style 
And the estimator updates the polygon layer
Then the estimator moves the polygon to a new location
And the estimator deletes the polygon annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw Polygon with polar mode and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a polygon annotation on default layer with default style using polar mode
And the estimator updates the canvas drawing scale
Then estimator calibrates the drawings scale
And the estimator updates the drawing page scale

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
