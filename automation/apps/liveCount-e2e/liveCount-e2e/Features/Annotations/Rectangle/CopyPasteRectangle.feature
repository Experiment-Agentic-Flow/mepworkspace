@RectangleAnnotation @ignore
Feature: Rectangle Annotation Copy Paste

@copyPasteRectangleSameDrawing
Scenario: Copy paste rectangle annotation on same drawing with default layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator copy and pastes the rectangle annotation on the same drawing
  Then the estimator validates the drawn rectangle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      | 

@copyPasteRectangleSameDrawing
Scenario: Copy paste rectangle annotation on same drawing with custom layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style 
  And the estimator copy and pastes the rectangle annotation on the same drawing
  Then the estimator validates the drawn rectangle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |

@copyPasteRectangleDifferentDrawing
Scenario: Copy paste rectangle annotation on different drawing with default layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
   And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator copy and pastes the rectangle annotation on a different drawing
  Then the estimator validates the drawn rectangle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      |

@copyPasteRectangleDifferentDrawing
Scenario: Copy paste rectangle annotation on different drawing with custom layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style 
  And the estimator copy and pastes the rectangle annotation on a different drawing
  Then the estimator validates the drawn rectangle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |
