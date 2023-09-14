@ignore
@CopypasteDimensionAnnotation
Feature: Copy and Paste Dimension Annotation

@copyPasteDimensionAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste a dimension annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
  And the estimator copy and pastes the dimension annotation on same drawing
  Then the estimator validates the dimension annotation drawn on default layer and style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@copyPasteDimensionAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste a dimension annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on custom layer with custom style  
  And the estimator copy and pastes the dimension annotation on same drawing
  Then the estimator validates the dimension annotation drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       |

@copyPasteDimensionAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a dimension annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  When the estimator uploads a multi page drawing and draws a dimension annotation on default layer with default style
  And the estimator copy and pastes the dimension annotation on different drawing
  Then the estimator validates the dimension annotation drawn on default layer and style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       |

@copyPasteDimensionCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a dimension annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  When the estimator uploads a multiple page drawing and draws a dimension annotation on custom layer with custom style 
  And the estimator copy and pastes the dimension annotation on different drawing
  Then the estimator validates the dimension annotation drawn on custom layer and style
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       |
