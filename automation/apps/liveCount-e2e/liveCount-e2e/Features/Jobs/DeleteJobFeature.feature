@Jobs @Ignore
Feature: Lcc Delete Job

Scenario: Cancel deletion of existing job
  Given the user for <regionIndustry> has logged in
  And the user deletes all existing jobs
  When the user creates a new <unitOfMeasure> job
  Then the user cancels the deletion of the job
  And the job is present in list

      Examples: 
    | regionIndustry     | unitOfMeasure                |
    | LcSelenium         | Imperial (feet, inches)      |
    | LcSelenium         | Metric (centimeters, meters) |

Scenario: Complete deletion of existing job
  Given the user for <regionIndustry> has logged in
  And the user deletes all existing jobs
  When the user creates a new <unitOfMeasure> job
  Then the user completes the deletion of the job
  And the jobs table is not present

      Examples: 
    | regionIndustry     | unitOfMeasure                |
    | LcSelenium         | Imperial (feet, inches)      |
    | LcSelenium         | Metric (centimeters, meters) |
