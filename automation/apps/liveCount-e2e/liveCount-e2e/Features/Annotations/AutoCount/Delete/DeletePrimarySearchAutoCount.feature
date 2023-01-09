@DeletePrimarySearchAutoCount
Feature: Delete Primary Search AutoCount

@ignore 
Scenario: Delete new Primary AutoCount search using original rotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search and draw result
  And the estimator deletes new Primary AutoCount search
  Then the estimator validates the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using 90 degrees rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search and draw result
  And the estimator deletes new Primary AutoCount search
  Then the estimator validates the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using custom rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search and draw result
  And the estimator deletes new Primary AutoCount search
  Then the estimator validates the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
