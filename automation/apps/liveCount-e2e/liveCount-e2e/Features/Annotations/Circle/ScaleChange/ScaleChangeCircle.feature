@ignore
@ScaleChangeCircleAnnotation
Feature: Scale Change Circle Annotation

@ignore @ScaleChangeCanvas
Scenario: Draw a circle and modify canvas drawing scale
  #Given the estimator for <regionIndustry> has logged in
  #When the estimator updates annotation scale on canvas
  #Then the estimator validates the circle quantities updated by scale change 

    #Examples: 
    #| regionIndustry         |
    #| LcSeleniumImperial     | 
    #| LcSeleniumMetric       |

    Given the estimator for LcSelenium has logged in
    When the estimator updates annotation scale on canvas
    Then the estimator validates the circle quantities updated by scale change

      Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@ignore @ScaleChangeDrawingsPage
Scenario: Draw a circle and modify drawing page scale
  #Given the estimator for <regionIndustry> has logged in
  #When the estimator updates annotation scale on drawings page
  #Then the estimator validates the circle quantities updated by scale change

    #Examples: 
    #| regionIndustry         |
    #| LcSeleniumImperial     | 
    #| LcSeleniumMetric       |
    Given the estimator for LcSelenium has logged in
    When the estimator updates annotation scale on drawings page
    Then the estimator validates the circle quantities updated by scale change

        Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@ignore @ScaleChangeCalibrate
Scenario: Draw a circle and calibrate drawing scale
  #Given the estimator for <regionIndustry> has logged in
  #When the estimator updates annotation scale via calibration
  #Then the estimator validates the circle quantities updated by calibration

      #Examples: 
    #| regionIndustry         |
    #| LcSeleniumImperial     | 
    #| LcSeleniumMetric       | 
  Given the estimator for LcSelenium has logged in
  When the estimator updates annotation scale via calibration
  Then the estimator validates the circle quantities updated by calibration

        Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
