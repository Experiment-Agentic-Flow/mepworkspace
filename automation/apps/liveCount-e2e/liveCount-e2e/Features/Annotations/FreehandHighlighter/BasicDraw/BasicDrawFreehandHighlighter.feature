@BasicDrawFreehandHighlighterAnnotation 
Feature: Basic Draw Freehand Highlighter Annotation

@basicDrawFreehandHighlighterAnnotation
Scenario: Draw a freehand highlighter annotation on default layer and style
  Given the estimator for LcSelenium has logged in  
  When the estimator draws a freehand highlighter annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the freehand highlighter annotation drawn 


@basicDrawFreehandHighlighterAnnotation
Scenario: Draw a line highlighter annotation on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a freehand highlighter annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the freehand highlighter annotation drawn 
  And the estimator deletes the custom style


@annotationLock @ignore
Scenario: Lock freehand highlighter annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the freehand highlighter annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
