Feature: DeleteModel

Delete model

@LcProjects
Scenario: Delete model
   Given the estimator for <regionIndustry> has logged in
   And Created a job within an existing project
   And the estimator opens the recently created Job, and clicks the Add Model button in the Models page
   And added a model into a job
   When the estimator click on the models and click on delete icon and click  Delete Model and Takeoff Items button in the prompt
   Then the selected model is removed from the table and takeoff items are removed from the takeoff manager

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |


@LcProjects
Scenario: Cancel delete Model
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project
  And the estimator opens the recently created Job, and clicks the Add Model button in the Models page
  And added a model into a job
  When the estimator click on the models and click on delete icon and click  Cancel button in the prompt
  Then the selected model is not removed from the table and takeoff items are not removed from the takeoff manager

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |
