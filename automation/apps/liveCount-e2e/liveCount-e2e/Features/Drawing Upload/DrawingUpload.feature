@DrawingUpload
Feature: Lcc Drawing Upload

Scenario: Upload Single Page pdf
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads single page drawing
  Then the single page drawing populates the drawings list
  And the uploaded date is defined

    Examples: 
    | regionIndustry   | unitOfMeasure                |
    | LcSelenium       | Imperial (feet, inches)      |
    | LcSelenium       | Metric (centimeters, meters) |

Scenario: Upload Multiple Page pdf
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads multiple page drawing
  Then the named drawings populate the drawings list
  And the uploaded date is defined for each drawing

      Examples: 
    | regionIndustry   | unitOfMeasure                |
    | LcSelenium       | Imperial (feet, inches)      |
    | LcSelenium       | Metric (centimeters, meters) |

Scenario: Upload Single Page Drawing from Document Manager
  Given the estimator for LcSelenium has logged in
  When the estimator uploads single page drawing from document manager
  Then the single page drawing populates the drawings list

      Examples: 
    | regionIndustry   | unitOfMeasure                |
    | LcSelenium       | Imperial (feet, inches)      |
    | LcSelenium       | Metric (centimeters, meters) |
