Feature: EstimateWithCreateNewProject

Scenario: Create Estimate without creating a project first test
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates an estimate by selecting Create New Project
	Then Estimate is created and takeoff options page is shown
	And Estimate details are displayed in estimates overview page grid

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Cancel Create Estimate without creating a project first test
	Given the estimator for <regionIndustry> has logged in
	When the estimator click create estimate,enter valid data, Select Project as Create New Project  and click on cancel button
	Then Estimate is not created and remains in Projects page

	Examples:
		| regionIndustry |
		| USElec         |
