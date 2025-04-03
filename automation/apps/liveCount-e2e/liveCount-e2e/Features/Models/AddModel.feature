@ignore
Feature: AddModel

As an estimator, I want to add 3D models to my current job so that I can use these models during 3D quantity takeoff

@LcProjects
Scenario: Add the 3D model file from the Document Manager to the current job
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
  When the estimator clicks the Add Model button on the Models page
  And selects a model file, chooses the Item Types, Properties, Map Quantities, TOI Builder and clicks the Continue button in the Add Model dialog
  Then the toast message is displayed
  And the model is added to the Job

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: In add model the previous selection should preserve on clicking back button
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
  When the estimator clicks the Add Model button on the Models page
  And selects a model file, chooses the Item Types, Properties, and clicks the back button
  And the estimator clicks the Next button
  Then the selected properties should persist

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
