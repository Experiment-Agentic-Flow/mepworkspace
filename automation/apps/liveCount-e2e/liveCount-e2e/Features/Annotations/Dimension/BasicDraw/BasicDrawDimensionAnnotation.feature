@RectangularWorkspaceAnnotation
Feature: Basic Draw Dimension Annotation

@basicDimensionAnnotation
Scenario: Draw a Dimension Annotation with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the dimension annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDimensionAnnotation
Scenario: Draw a Dimension Annotation with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a dimension annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the dimension annotation drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@lengthAnnotationDrawPolarMode
Scenario: Draw a dimension annotation with active polar mode using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  And the estimator sets polarAngle and activates it on canvas
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator selects the dimension annotation drawn with polar active
  Then the estimator validates the dimension annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  
