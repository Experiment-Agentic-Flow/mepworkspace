@ScaleChangeCircleAnnotation
Feature: Scale Change Circle Annotation

@scaleChangeLinkedCircle
Scenario: Draw a circle and modify canvas drawing scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator updates drawing scale on the canvas for '<unitOfMeasure>'
  And the estimator selects the annotation
  # Then the estimator validates the circle updated quantities via scale change for '<unitOfMeasure>'
  Then the estimator validates the circle updated quantities via scale change for '<scaleChangeType>' '<unitOfMeasure>'

       Examples: 
    | regionIndustry | unitOfMeasure                | scaleChangeType |
    | LcSelenium     | Imperial (feet, inches)      | updated         |
    | LcSelenium     | Metric (centimeters, meters) | updated         |

@scaleChangeLinkedCircle
 Scenario: Draw a circle and modify drawing page scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator modifies the drawing scale via the drawings page for '<unitOfMeasure>'
  And the estimator selects the annotation
  #Then the estimator validates the circle updated quantities via scale change for '<unitOfMeasure>'
  Then the estimator validates the circle updated quantities via scale change for '<scaleChangeType>' '<unitOfMeasure>'

       Examples: 
    | regionIndustry | unitOfMeasure                | scaleChangeType |
    | LcSelenium     | Imperial (feet, inches)      | updated         |
    | LcSelenium     | Metric (centimeters, meters) | updated         |

@scaleChangeLinkedCircle
 Scenario: Draw a circle and calibrate drawing page scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator modifies the drawing scale via canvas scale calibration
  And the estimator selects the annotation
  # Then the estimator validates the circle calibrated scale quantities via Annotation Properties Side Panel for '<unitOfMeasure>'
  Then the estimator validates the circle updated quantities via scale change for '<scaleChangeType>' '<unitOfMeasure>'

       Examples: 
    | regionIndustry | unitOfMeasure                | scaleChangeType |
    | LcSelenium     | Imperial (feet, inches)      | calibrated      |
    | LcSelenium     | Metric (centimeters, meters) | calibrated      |  
