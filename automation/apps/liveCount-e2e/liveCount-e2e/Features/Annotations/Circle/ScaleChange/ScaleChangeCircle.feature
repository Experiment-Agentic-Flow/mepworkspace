@ScaleChangeCircleAnnotation
Feature: Scale Change Circle Annotation

#@scaleChangeCircle
#Scenario: Draw a circle and modify canvas drawing scale
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a circle annotation on default layer with default style
#  And the estimator updates drawing scale on the canvas for '<unitOfMeasure>'
#  And the estimator selects the annotation
#  Then the estimator validates the circle updated quantities via scale change 
#
#       Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Imperial (feet, inches)      | 
#    | LcSelenium     | Metric (centimeters, meters) | 
#
#@scaleChangeCircle
# Scenario: Draw a circle and modify drawing page scale
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a circle annotation on default layer with default style
#  And the estimator modifies the drawing scale via the drawings page for '<unitOfMeasure>'
#  And the estimator selects the annotation
#  Then the estimator validates the circle updated quantities via scale change 
#
#       Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Imperial (feet, inches)      | 
#    | LcSelenium     | Metric (centimeters, meters) | 
#
#@scaleChangeCircle
# Scenario: Draw a circle and calibrate drawing page scale
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a circle annotation on default layer with default style
#  And the estimator modifies the drawing scale via canvas scale calibration
#  And the estimator selects the annotation
# Then the estimator validates the circle calibrated scale quantities via Annotation Properties Side Panel for '<unitOfMeasure>'
#
#    #   Examples: 
#    #| regionIndustry | unitOfMeasure                | 
#    #| LcSelenium     | Imperial (feet, inches)      | 
#    #| LcSelenium     | Metric (centimeters, meters) |

@ScaleChangeCanvas
Scenario: Draw a circle and modify canvas drawing scale
  Given the estimator for <regionIndustry> has logged in
  When the estimator updates annotation scale on canvas
  Then the estimator validates the circle quantities updated by scale change 

    Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       |

@ScaleChangeDrawingsPage
Scenario: Draw a circle and modify drawing page scale
  Given the estimator for <regionIndustry> has logged in
  When the estimator updates annotation scale on drawings page
  Then the estimator validates the circle quantities updated by scale change

    Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 

@ScaleChangeCalibrate
Scenario: Draw a circle and calibrate drawing scale
  Given the estimator for <regionIndustry> has logged in
  When the estimator updates annotation scale via calibration
  Then the estimator validates the circle quantities updated by calibration

    Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 
