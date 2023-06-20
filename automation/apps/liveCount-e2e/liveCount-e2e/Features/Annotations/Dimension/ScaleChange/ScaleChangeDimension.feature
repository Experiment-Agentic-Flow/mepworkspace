@ScaleChangeDimensionAnnotation
Feature: Scale Change Unlinked Length Annotation

@scaleChangeDimension
Scenario: Draw a dimension and modify canvas drawing scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator updates drawing scale on the canvas for '<unitOfMeasure>'
  And the estimator selects the annotation
  Then the estimator validates the dimension quantities via canvas scale change for '<unitOfMeasure>' 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@scaleChangeDimension
 Scenario: Draw a dimension and modify drawing page scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator modifies the drawing scale via the drawings page for '<unitOfMeasure>'
  And the estimator selects the annotation
  Then the estimator validates the dimension updated quantities via drawings page scale change for '<unitOfMeasure>'  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @scaleChangeDimension
 Scenario: Draw a dimension and calibrate drawing page scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator modifies the drawing scale via canvas scale calibration
  And the estimator selects the annotation
  Then the estimator validates the dimension calibrated scale quantities via Annotation Properties Side Panel for '<unitOfMeasure>' 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
