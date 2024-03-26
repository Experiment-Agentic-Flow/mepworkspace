@CopypasteLineHighlighterAnnotation  @ignore
Feature: Copy and Paste LineHighlighter Annotation

 @copyPasteLineHighlighterAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste a line highlighter annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a line highlighter annotation on default layer with default style
  And the estimator copy and pastes the line highlighter annotation on same drawing
  Then the estimator validates the line highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

  @copyPasteLineHighlighterAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste a line highlighter annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a line highlighter annotation on custom layer with custom style 
  And the estimator copy and pastes the line highlighter annotation on same drawing
  Then the estimator validates the line highlighter annotation drawn on custom layer and style via the Annotation Properties Side Panel
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@copyPasteLineHighlighterAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a line highlighter annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a line highlighter annotation on default layer with default style
  And the estimator copy and pastes the line highlighter annotation on different drawing
  Then the estimator validates the line highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @copyPasteLineHighlighterCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a line highlighter annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a line highlighter annotation on custom layer with custom style 
  And the estimator copy and pastes the line highlighter annotation on different drawing
  Then the estimator validates the line highlighter annotation drawn on custom layer and style via the Annotation Properties Side Panel
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
