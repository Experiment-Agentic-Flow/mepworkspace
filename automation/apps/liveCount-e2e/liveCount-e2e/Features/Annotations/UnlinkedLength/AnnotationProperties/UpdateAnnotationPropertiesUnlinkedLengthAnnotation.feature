@AnnotationPropertiesUnlinkedLengthAnnotation @ignore
Feature: Update Annotation Properties Unlinked Length Annotation

 @UpdateLayerStyle
Scenario: Update Layer and Style for placed length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a one segment unlinked length annotation on custom layer with custom style 
  And the estimator updates layer and style to new value
  Then the estimator validates the rectangle updated to default layer and style on the Annotation Properties Side Panel for '<unitOfMeasure>'

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 
