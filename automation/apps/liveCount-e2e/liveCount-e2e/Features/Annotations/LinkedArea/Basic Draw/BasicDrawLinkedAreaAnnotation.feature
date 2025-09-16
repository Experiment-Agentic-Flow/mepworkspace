@BasicDrawLinkedAreaAnnotation 
Feature: Basic Draw Linked Area Annotation

@basicDrawLinkedAreaAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a Linked Area Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a Linked area annotation on default layer with default style
  And the estimator updates the area style properties
  Then the estimator copy and pastes the area on the same drawing
  And the estimator locks the area annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @basicDrawLinkedAreaAnnotation @copyPaste @resizeAnnotation 
Scenario: Draw a Linked Area Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a Linked area annotation on custom layer with custom style 
  And the estimator resizes the area annotation
  Then the estimator copy and pastes the area on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update Linked Area Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a Linked area annotation on custom layer with custom style 
And the estimator updates the area layer
Then the estimator moves the area to a new location
And the estimator deletes the linked area annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw Linked Area with polar mode and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a Linked area annotation on default layer with default style using polar mode
And the estimator updates the canvas drawing scale for the area annotation
Then estimator calibrates the drawings scale for the area annotation
And the estimator updates the drawing page scale for the area annotation

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
