@Jobs
Feature: Lcc Create Job

Scenario: Create new LC job with undefined name
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a new job without name
	Then failed validation message is presented

  Examples: 
    | regionIndustry  |
    | LcSelenium      |

Scenario: Create new LC job
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  When the estimator creates a new <unitOfMeasure> job
  Then the created job is present in jobs list
  And the created date is defined

    Examples: 
    | regionIndustry     | unitOfMeasure                |
    | LcSelenium         | Imperial (feet, inches)      |
    | LcSelenium         | Metric (centimeters, meters) |

