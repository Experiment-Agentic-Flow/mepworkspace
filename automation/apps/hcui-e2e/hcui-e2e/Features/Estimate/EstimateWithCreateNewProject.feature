Feature: EstimateWithCreateNewProject


Scenario: Create Estimate without creating a project first test
Given the user for <regionIndustry> has logged in
When Estimator creates an estimate by selecting a new project
	Then Estimate is created and takeoff options page is shown
  And Estimate details are displayed in estimates overview page grid

  Examples:
    | regionIndustry |
		| USElec         |

Scenario: Cancel Create Estimate without creating a project first test
  Given the user for <regionIndustry> has logged in
	When Estimator click create estimate,enter valid data, Select Project as Create New Project  and click on cancel button
	Then Estimate is not created and remains in Projects page

  Examples:
		| regionIndustry |
		| USElec         |
