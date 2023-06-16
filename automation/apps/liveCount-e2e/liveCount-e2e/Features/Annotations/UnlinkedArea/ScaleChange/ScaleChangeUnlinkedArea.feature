@ScaleChangeUnlinkedAreaAnnotation
Feature: Scale Change unlinked Area Annotation

@scaleChangeUnlinkedArea
Scenario: Draw a unlinked area and modify canvas drawing scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on default layer with default style
  And the estimator updates drawing scale on the canvas for '<unitOfMeasure>'
  And the estimator selects the annotation
  Then the estimator validates the area updated quantities via canvas scale change for '<unitOfMeasure>' 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@scaleChangeUnlinkedArea
 Scenario: Draw a unlinked area and modify drawing page scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on default layer with default style
  And the estimator modifies the drawing scale via the drawings page for '<unitOfMeasure>'
  And the estimator selects the annotation
  Then the estimator validates the area updated quantities via drawings page scale change for '<unitOfMeasure>'  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@scaleChangeUnlinkedArea
 Scenario: Draw a unlinked area and calibrate drawing page scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on default layer with default style
  And the estimator modifies the drawing scale via canvas scale calibration
  And the estimator selects the annotation
  Then the estimator validates the area calibrated scale quantities via Annotation Properties Side Panel for '<unitOfMeasure>' 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
