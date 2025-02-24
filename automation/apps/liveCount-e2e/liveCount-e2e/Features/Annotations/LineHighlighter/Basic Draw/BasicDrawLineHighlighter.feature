@BasicDrawLineHighlighterAnnotation 
Feature: Basic Draw Line Highlighter Annotation

@BasicDrawLineHighlighterAnnotation  @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a line highlighter Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a line highlighter annotation on default layer with default style
  And the estimator updates the line highlighter style properties
  Then the estimator copy and pastes the line highlighter on the same drawing
  And the estimator locks the line highlighter annotation via the context menu

 @BasicDrawLineHighlighterAnnotation  @copyPaste @resizeAnnotation @ignore #ignore due to defect HON-30481
Scenario: Draw a line highlighter Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a line highlighter annotation on custom layer with custom style 
  And the estimator resizes the line highlighter annotation
  Then the estimator copy and pastes the line highlighter on a different drawing
  And the estimator deletes the custom style

@annotationLock @move @updateLayer
Scenario: Update line highlighter Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a line highlighter annotation on custom layer with custom style using polar mode
And the estimator updates the line highlighter layer
Then the estimator moves the line highlighter to a new location
And the estimator deletes the line highlighter annotation

