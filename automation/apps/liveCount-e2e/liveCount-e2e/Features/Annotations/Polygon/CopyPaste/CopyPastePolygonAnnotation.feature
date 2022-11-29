@ignore @CopypastePolygonAnnotation
Feature: Copy and Paste Polygon Annotation

@ignore @copyPastePolygonAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste a Polygon annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon annotation on default layer with default style
  And the estimator copy and pastes the polygon annotation on same drawing
  Then the estimator validates the polygon annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPastePolygonAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste a Polygon annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon annotation on custom layer with custom style 
  And the estimator copy and pastes the polygon annotation on same drawing
  Then the estimator validates the polygon annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPastePolygonAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a Polygon annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a polygon annotation on default layer with default style
  And the estimator copy and pastes the polygon annotation on different drawing
  Then the estimator validates the polygon annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @copyPastePolygonCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a Polygon annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a polygon annotation on custom layer with custom style 
  And the estimator copy and pastes the polygon annotation on different drawing
  Then the estimator validates the polygon annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
