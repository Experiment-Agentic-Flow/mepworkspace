@ignore
@CopyPasteLinkedAreaAnnotation
Feature: Copy and Paste Linked Area Annotation

@copyPasteLinkedAreaAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste a linked area annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on default layer with default style
  And the estimator copy and pastes the linked area annotation on same drawing
  And the estimator selects the area at pasted location
  Then the estimator validates the linked area annotation copy drawn on default layer and style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 

@copyPasteLinkedAreaAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste a linked area annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on custom layer with custom style 
  And the estimator copy and pastes the linked area annotation on same drawing
  And the estimator selects the area at pasted location
  Then the estimator validates the linked area annotation copy drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 

@copyPasteLinkedAreaAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a linked area annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  When the estimator uploads a multi page drawing and draws a linked area annotation on default layer with default style
  And the estimator copy and pastes the linked area annotation on different drawing
  Then the estimator validates the linked area annotation copy drawn on default layer and style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 

@copyPasteLinkedAreaCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a linked area annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  When the estimator uploads a multi page drawing and draws a linked area annotation on custom layer with custom style 
  And the estimator copy and pastes the linked area annotation on different drawing
  Then the estimator validates the linked area annotation copy drawn on custom layer and style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 
