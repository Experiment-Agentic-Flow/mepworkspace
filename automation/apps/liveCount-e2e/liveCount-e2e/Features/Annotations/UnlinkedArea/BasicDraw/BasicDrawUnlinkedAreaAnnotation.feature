@BasicDrawUnlinkedAreaAnnotation
Feature: Basic Draw Unlinked Area Annotation

@basicDrawUnlinkedAreaAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a Unlinked Area Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a unlinked area annotation on default layer with default style
  And the estimator updates the unlinked area style properties
  Then the estimator copy and pastes the unlinked area on the same drawing
  And the estimator locks the unlinked area annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @basicDrawUnlinkedAreaAnnotation @copyPaste @resizeAnnotation 
Scenario: Draw a Unlinked Area Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a unlinked area annotation on custom layer with custom style 
  And the estimator resizes the unlinked area annotation
  Then the estimator copy and pastes the unlinked area on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update Unlinked Area Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a unlinked area annotation on custom layer with custom style 
And the estimator updates the unlinked area layer
Then the estimator moves the unlinked area to a new location
And the estimator deletes the unlinked area annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw Unlinked Area with polar mode and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a unlinked area annotation on default layer with default style using polar mode
And the estimator updates the canvas drawing scale for the unlinked area annotation
Then estimator calibrates the drawings scale for the unlinked area annotation
And the estimator updates the drawing page scale for the unlinked area annotation

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
