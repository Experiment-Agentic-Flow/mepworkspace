@RectangleAnnotation @ignore
Feature: Rectangle Annotation Copy Paste

@copyPasteRectangleSameDrawing
Scenario: Copy paste rectangle annotation on same drawing with default layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator copy and pastes the rectangle annotation on the same drawing
  Then the estimator validates the rectangle drawn on default layer and style on the Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@copyPasteRectangleSameDrawing
Scenario: Copy paste rectangle annotation on same drawing with custom layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style 
  And the estimator copy and pastes the rectangle annotation on the same drawing
  Then the estimator validates the rectangle drawn on custom layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@copyPasteRectangleDifferentDrawing
Scenario: Copy paste rectangle annotation on different drawing with default layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
   And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator copy and pastes the rectangle annotation on a different drawing
  Then the estimator validates the rectangle drawn on default layer and style on the Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@copyPasteRectangleDifferentDrawing
Scenario: Copy paste rectangle annotation on different drawing with custom layer / style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style 
  And the estimator copy and pastes the rectangle annotation on a different drawing
  Then the estimator validates the rectangle drawn on custom layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
