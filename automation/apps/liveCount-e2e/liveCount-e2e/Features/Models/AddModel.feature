
Feature: AddModel

As an estimator, I want to add 3D models to my current job so that I can use these models during 3D quantity takeoff

@LcProjects
Scenario: Add the 3D model file from the Document Manager to the current job
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model file from document manager to current job
  Then the toast message is displayed
  And the model is added to the Job

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
  

