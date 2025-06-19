Feature: ManagePropertiesAndColumns

A short summary of the feature

@LcProjects
Scenario: In manage properties and columns the default active columns should be displayed
	Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model file from document manager to current job
  And the estimator navigates to the manage properties and columns modal
  Then the default active columns should be displayed in the manage properties and columns modal
  And the same default columns excluding Product Name should be visible in the takeoff grid
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
