 @CopypasteLinkedAreaAnnotation
Feature: Copy and Paste Arrow Annotation

 @copyPasteLinkedAreaAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste a linked area annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator copy and pastes the linked area annotation on same drawing
  And the estimator selects the area at pasted location
  Then the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @copyPasteLinkedAreaAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste a linked area annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an linked area annotation on custom layer with custom style 
  And the estimator copy and pastes the linked area annotation on same drawing
  And the estimator selects the area at pasted location
  Then the estimator validates the unlinked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @copyPasteLinkedAreaAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a linked area annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws an linked area annotation on default layer with default style
  And the estimator copy and pastes the unlinked area annotation on different drawing
  Then the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @copyPasteLinkedAreaCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a linked area annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws an linked area annotation on custom layer with custom style 
  And the estimator copy and pastes the linked area annotation on different drawing
  Then the estimator validates the unlinked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
