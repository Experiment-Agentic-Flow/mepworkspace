@Jobs
Feature: Lcc Delete Job

Scenario: Cancel deletion of existing job
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new job
  Then the user cancels the deletion of the job
  And the job is present in list

      Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |


Scenario: Complete deletion of existing job
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new job
  Then the user completes the deletion of the job
  And the jobs table is not present

      Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
