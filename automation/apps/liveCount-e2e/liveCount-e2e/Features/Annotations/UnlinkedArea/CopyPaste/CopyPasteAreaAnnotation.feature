@ignore @CopypasteUnlinkedAreaAnnotation
Feature: Copy and Paste Arrow Annotation

@ignore @copyPasteUnlinkedAreaAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste an unlinked area annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on default layer with default style
  And the estimator copy and pastes the unlinked area annotation on same drawing
  Then the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPasteUnlinkedAreaAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste an unlinked area annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on custom layer with custom style 
  And the estimator copy and pastes the unlinked area annotation on same drawing
  Then the estimator validates the unlinked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPasteUnlinkedAreaAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste an unlinked area annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on default layer with default style
  And the estimator copy and pastes the unlinked area annotation on different drawing
  Then the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPasteUnlinkedAreaCustomLayerStyleDifferentDrawing
Scenario: Copy Paste an unlinked area annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on custom layer with custom style 
  And the estimator copy and pastes the unlinked area annotation on different drawing
  Then the estimator validates the unlinked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
