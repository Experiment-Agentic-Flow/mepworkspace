@DrawingUpload
Feature: Lcc Drawing Upload

Scenario: Upload Single Page pdf
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing>
  Then the named <drawing> populates the drawings list
  And the uploaded date is defined

    Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | 
    | LcSelenium       | Imperial (feet, inches)      | SinglePage  | 
    | LcSelenium       | Metric (centimeters, meters) | SinglePage  | 

Scenario: Upload Multiple Page pdf
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing>
  Then the named drawings populate the drawings list
  And the uploaded date is defined for each drawing

      Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | 
    | LcSelenium       | Imperial (feet, inches)      | 4Page       | 
    | LcSelenium       | Metric (centimeters, meters) | 4Page       | 
