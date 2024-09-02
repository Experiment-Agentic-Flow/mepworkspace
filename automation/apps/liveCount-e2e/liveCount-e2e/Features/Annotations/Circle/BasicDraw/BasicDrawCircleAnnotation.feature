@BasicDrawCircleAnnotation
Feature: Basic Draw Circle Annotation

@BasicDrawCircleAnnotation  @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a circle Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a circle annotation on default layer with default style
  And the estimator updates the circle style properties
  Then the estimator copy and pastes the circle on the same drawing
  And the estimator locks the circle annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @BasicDrawCircleAnnotation  @copyPaste @resizeAnnotation 
Scenario: Draw a circle Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a circle annotation on custom layer with custom style 
  And the estimator resizes the circle annotation
  Then the estimator copy and pastes the circle on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update circle Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a circle annotation on custom layer with custom style 
And the estimator updates the circle layer
Then the estimator moves the circle to a new location
And the estimator deletes the circle annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw circle and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a circle annotation on default layer with default style
And the estimator updates the canvas drawing scale for circle
Then estimator calibrates the drawings scale for circle
And the estimator updates the drawing page scale for circle

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

