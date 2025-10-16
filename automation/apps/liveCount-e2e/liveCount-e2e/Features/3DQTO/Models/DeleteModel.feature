@Ignore
Feature: DeleteModel

Delete model

@LcProjects
Scenario: Delete model
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model file from document manager to current job
  When the estimator click on delete icon and click  Delete Model and Takeoff Items button in the prompt
  Then the model is deleted from the job and not displayed in model overview grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


@LcProjects
Scenario: Cancel delete Model
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model file from document manager to current job
  When the estimator click on delete icon and click Cancel button in the prompt
  Then the model is not deleted and model details are displayed in model overview grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
