 @CopyPasteCircleAnnotation @ignore
Feature: Copy and Paste Circle Annotation

 @copyPasteCircleAnnotationDefaultLayerStyleSameDrawing
Scenario: Copy Paste a circle annotation with default layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator copy and pastes the circle annotation on same drawing
  Then the estimator validates the drawn circle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      |

 @copyPasteCircleAnnotationCustomLayerStyleSameDrawing
Scenario: Copy Paste a circle annotation with custom layer and style on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on custom layer with custom style 
  And the estimator copy and pastes the circle annotation on same drawing
  Then the estimator validates the drawn circle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |

 @copyPasteCircleAnnotationDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a circle annotation on different drawing default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator copy and pastes the circle annotation on different drawing
  Then the estimator validates the drawn circle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      |

  @copyPasteCircleCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a circle annotation on different drawing with custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a circle annotation on custom layer with custom style 
  And the estimator copy and pastes the circle annotation on different drawing
  Then the estimator validates the drawn circle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |
