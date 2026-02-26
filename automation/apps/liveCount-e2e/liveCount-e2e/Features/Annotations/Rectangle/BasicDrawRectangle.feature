@BasicDrawRectangleAnnotation
Feature: Basic Draw Rectangle Annotation

@BasicDrawRectangleAnnotation  @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a Rectangle Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator updates the rectangle style properties
  Then the estimator copy and pastes the rectangle on the same drawing
  And the estimator locks the rectangle annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @BasicDrawRectangleAnnotation  @copyPaste @resizeAnnotation 
Scenario: Draw a Rectangle Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangle annotation on custom layer with custom style 
  And the estimator resizes the rectangle annotation
  Then the estimator copy and pastes the rectangle on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update Rectangle Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a rectangle annotation on custom layer with custom style 
And the estimator updates the rectangle layer
Then the estimator moves the rectangle to a new location
And the estimator deletes the rectangle annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw Rectangle and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a rectangle annotation on default layer with default style
And the estimator updates the canvas drawing scale for rectangle
Then estimator calibrates the drawings scale for rectangle
And the estimator updates the drawing page scale for rectangle

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
