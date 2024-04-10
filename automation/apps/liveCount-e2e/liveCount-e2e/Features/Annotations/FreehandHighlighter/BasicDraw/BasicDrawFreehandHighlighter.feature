@BasicDrawFreehandHighlighterAnnotation @ignore
Feature: Basic Draw Freehand Highlighter Annotation

@basicDrawFreehandHighlighterAnnotation
Scenario: Draw a freehand highlighter annotation on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a freehand highlighter annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the freehand highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawFreehandHighlighterAnnotation
Scenario: Draw a line highlighter annotation on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a freehand highlighter annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the freehand highlighter annotation drawn on custom layer and style via the Annotation Properties Side Panel
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@annotationLock
Scenario: Lock freehand highlighter annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the freehand highlighter annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
