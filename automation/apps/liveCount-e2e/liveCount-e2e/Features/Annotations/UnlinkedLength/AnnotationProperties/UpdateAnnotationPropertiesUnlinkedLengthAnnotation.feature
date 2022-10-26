@AnnotationPropertiesUnlinkedLengthAnnotation
Feature: Update Annotation Properties Unlinked Length Annotation

@ignore @UpdateLayerStyle
Scenario: Update Layer and Style for placed length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style 
  And the estimator updates layerName and styleName
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 
