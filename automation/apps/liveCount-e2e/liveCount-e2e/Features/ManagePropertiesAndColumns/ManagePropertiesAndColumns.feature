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

@LcProjects
Scenario: Clicking the "Hide column" box under "Manage properties and columns" will hide respective columns in the grid
	Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model file from document manager to current job
  And the estimator navigates to the manage properties and columns modal
  And the estimator clicks the Hide column checkbox for a specific column
  Then the column should no longer be visible in the takeoff grid
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Enable a column to the grid from the inactive list
	Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model file from document manager to current job
  And the estimator navigates to the manage properties and columns modal
  Then the estimator adds a new column from the inactive list to the takeoff grid
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
