@BasicDrawCircleAnnotation
Feature: Basic Draw Circle Annotation

@basicDrawCircleAnnotation
Scenario: Draw a Circle Annotation with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the drawn circle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      | 

@basicDrawCircleAnnotation
Scenario: Draw a Circle Annotation with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the drawn circle annotation
  And the estimator deletes the custom style

     Examples:   
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Metric (centimeters, meters) |

@basicDrawCircleUpdateLayerAndStyle
Scenario: Update Layer and Style for placed circle annotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on custom layer with custom style
  And the estimator selects the annotation
  And the estimator updates layer and style to new value
  Then the estimator validates the drawn circle annotation

     Examples:  
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      | 

@annotationLock @ignore
Scenario: Lock circle annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the circle annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
