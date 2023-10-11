@CopypasteUnlinkedAreaAnnotation
Feature: Copy and Paste Unlinked Area Annotation

@copyPasteUnlinkedAreaAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste an unlinked area annotation with default layer and style on same drawing
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style
  And the estimator copy and pastes the unlinked area annotation on same drawing
  And the estimator selects the area at pasted location
  Then the estimator validates the unlinked area annotation drawn on default layer and style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@copyPasteUnlinkedAreaAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste an unlinked area annotation with custom layer and style on same drawing
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws an unlinked area annotation on custom layer with custom style 
  And the estimator copy and pastes the unlinked area annotation on same drawing
  And the estimator selects the area at pasted location
  Then the estimator validates the unlinked area annotation drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@copyPasteUnlinkedAreaAnnotationDefaultLayerStyleDifferentDrawin
Scenario: Copy Paste an unlinked area annotation on different drawing default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator uploads a multi page drawing and draws an unlinked area annotation on default layer with default style
  And the estimator copy and pastes the unlinked area annotation on different drawing
  Then the estimator validates the unlinked area annotation drawn on default layer and style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@copyPasteUnlinkedAreaCustomLayerStyleDifferentDrawing
Scenario: Copy Paste an unlinked area annotation on different drawing with custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator uploads a multi page drawing and draws an unlinked area annotation on custom layer with custom style 
  And the estimator copy and pastes the unlinked area annotation on different drawing
  Then the estimator validates the unlinked area annotation drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
