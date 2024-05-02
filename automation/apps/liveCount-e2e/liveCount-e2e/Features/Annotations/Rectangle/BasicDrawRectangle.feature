@BasicDrawRectangleAnnotation
Feature: Basic Draw Rectangle Annotation

@basicRectangleDrawDefaultLayerAndStyle
Scenario: Draw rectangle annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the drawn rectangle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      |
   
@basicRectangleDrawCustomLayerAndStyle
Scenario: Draw rectangle annotation using custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style  
  And the estimator selects the annotation
  Then the estimator validates the drawn rectangle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |

@basicRectangleUpdateLayerAndStyle
Scenario: Update Layer and Style for placed rectangle annotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on custom layer with custom style
  And the estimator selects the annotation
  And the estimator updates layer and style to new value
  Then the estimator validates the drawn rectangle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      |

@annotationLock @ignore
Scenario: Lock rectangular annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the rectangular annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
