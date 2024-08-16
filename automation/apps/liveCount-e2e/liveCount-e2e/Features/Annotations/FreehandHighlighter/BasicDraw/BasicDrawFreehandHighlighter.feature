@BasicDrawFreehandHighlighterAnnotation 
Feature: Basic Draw Freehand Highlighter Annotation

@basicDrawFreehandHighlighterAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a freehand highlighter annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in  
  When the estimator draws a freehand highlighter annotation on default layer with default style
  And the estimator updates the freehand highlighter style properties
  Then the estimator copy and pastes the freehand highlighter on the same drawing
  And the estimator locks the freehand highlighter annotation via the context menu

@basicDrawFreehandHighlighterAnnotation @copyPaste 
Scenario: Draw a freehand highlighter annotation on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a freehand highlighter annotation on custom layer with custom style 
  Then the estimator copy and pastes the freehand highlighter on a different drawing
  And the estimator deletes the custom style

@annotationLock @move @updateLayer
Scenario: Update freehand highlighter Annotation Layer, Move and Delete Annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a freehand highlighter annotation on custom layer with custom style
  And the estimator updates the freehand highlighter layer
  Then the estimator moves the freehand highlighter to a new location
  And the estimator deletes the freehand highlighter annotation
