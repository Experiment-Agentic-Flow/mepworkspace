@BasicDrawArrowAnnotation 
Feature: Basic Draw Arrow Annotation

@basicDrawArrowAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw an Arrow Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws an arrow annotation on default layer with default style
  And the estimator updates the arrow style properties
  Then the estimator copy and pastes the arrow on the same drawing
  And the estimator locks the arrow annotation via the context menu

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |

@basicDrawArrowAnnotation @copyPaste @resizeAnnotation
Scenario: Draw an Arrow Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws an arrow annotation on custom layer with custom style
  And the estimator resizes the arrow annotation
  Then the estimator copy and pastes the arrow on a different drawing
  And the estimator deletes the custom style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |

@annotationLock @move @updateLayer
Scenario: Draw an Arrow Annotation with polar mode and update Layer, Move and Delete Annotation 
  Given the estimator for LcSelenium has logged in
  When the estimator draws an arrow annotation on custom layer with custom style using polar mode
  And the estimator updates the arrow layer
  Then the estimator moves the arrow to a new location
  And the estimator deletes the arrow annotation
  And the estimator deletes the custom style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |


