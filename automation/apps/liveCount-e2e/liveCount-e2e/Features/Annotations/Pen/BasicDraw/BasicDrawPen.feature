@BasicDrawPenAnnotation 
Feature: Basic Draw Pen Annotation

@basicDrawPenAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a pen annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in  
  When the estimator draws a pen annotation on default layer with default style
  And the estimator updates the pen style properties
  Then the estimator copy and pastes the pen annotation on the same drawing
  And the estimator locks the pen annotation via the context menu

@basicDrawPenAnnotation @copyPaste 
Scenario: Draw a pen annotation on custom layer and style, copy paste on different drawing
  Given the estimator for LcSelenium has logged in
  When the estimator draws a pen annotation on custom layer with custom style 
  Then the estimator copy and pastes the pen annotation on a different drawing
  And the estimator deletes the custom style

@annotationLock @move @updateLayer
Scenario: Update pen annotation Layer, Move and Delete Annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a pen annotation on custom layer with custom style
  And the estimator updates the pen annotation layer
  Then the estimator moves the pen annotation to a new location
  And the estimator deletes the pen annotation annotation
