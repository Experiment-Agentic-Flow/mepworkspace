@Jobs @Ignore
Feature: Lcc Delete Job

Scenario: Cancel deletion of existing job
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  When the estimator creates a new <unitOfMeasure> job
  Then the user cancels the deletion of the job
  And the job is present in list

      Examples: 
    | regionIndustry     | unitOfMeasure                |
    | LcSelenium         | Imperial (feet, inches)      |
    | LcSelenium         | Metric (centimeters, meters) |

Scenario: Complete deletion of existing job
  Given the estimator for <regionIndustry> has logged in
  And the estimator deletes all existing jobs
  When the estimator creates a new <unitOfMeasure> job
  Then the user completes the deletion of the job
  And the jobs table is not present

      Examples: 
    | regionIndustry     | unitOfMeasure                |
    | LcSelenium         | Imperial (feet, inches)      |
    | LcSelenium         | Metric (centimeters, meters) |
