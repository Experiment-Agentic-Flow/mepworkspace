@ignore
Feature: AddModel @ignore

As an estimator, I want to add 3D models to my current job so that I can use these models during 3D quantity takeoff

@LcProjects
Scenario: Add the 3D model file from the Document Manager to the current job
	Given the estimator for <regionIndustry> has logged in
  And created a Job within a newly created Project and uploaded a model file to the Document Manager
  When the estimator opens the recently created Job, and clicks the Add Models button in the Models page
  And selects the model file from the Document Manager, and clicks the Add Models button in the Add Models dialog
  Then the toast message is displayed
  And the model is added to the Job

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |
