@ignore @CopypasteLinkedAreaAnnotation
Feature: Copy and Paste Arrow Annotation

@ignore @copyPasteLinkedAreaAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste an unlinked area annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator copy and pastes the linked area annotation on same drawing
  Then the estimator validates the linked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPasteLinkedAreaAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste an unlinked area annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on custom layer with custom style 
  And the estimator copy and pastes the linked area annotation on same drawing
  Then the estimator validates the linked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPasteLinkedAreaAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste an unlinked area annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator copy and pastes the linked area annotation on different drawing
  Then the estimator validates the linked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPasteLinkedAreaCustomLayerStyleDifferentDrawing
Scenario: Copy Paste an unlinked area annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws an linked area annotation on custom layer with custom style 
  And the estimator copy and pastes the linked area annotation on different drawing
  Then the estimator validates the linked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
