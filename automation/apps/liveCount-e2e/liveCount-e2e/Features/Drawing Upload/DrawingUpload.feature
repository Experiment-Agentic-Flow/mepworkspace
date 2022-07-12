@DrawingUpload
Feature: Lcc Drawing Upload

Scenario: Upload Single Page pdf
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing> with <pages>
  Then the named <drawing> populates the drawings list
  And the uploaded date is defined

    Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | pages |
    | LcSelenium       | Imperial (feet, inches)      | SinglePage  | 1     |
    | LcSelenium       | Metric (centimeters, meters) | SinglePage  | 1     |

Scenario: Upload Multiple Page pdf
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing> with <pages>
  Then the named drawings populate the drawings list
  And the uploaded date is defined for each drawing

      Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | pages |
    | LcSelenium       | Imperial (feet, inches)      | 4Page       | 4     |
    | LcSelenium       | Metric (centimeters, meters) | 4Page       | 4     |
